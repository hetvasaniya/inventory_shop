/**
 * Revenue Forecast Engine
 * Implements multiple forecasting algorithms and selects the most suitable one
 * based on available historical data quantity and quality.
 *
 * Methods used:
 *  - Moving Average (< 3 months data)
 *  - Linear Regression / Trend (3-6 months data)
 *  - Weighted Trend with Seasonality (6+ months data)
 */

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns days in a given month (1-based month).
 */
function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

/**
 * Compute simple moving average of an array.
 */
function movingAverage(values, window) {
  if (!values || values.length === 0) return 0;
  const slice = values.slice(-Math.min(window, values.length));
  return slice.reduce((s, v) => s + v, 0) / slice.length;
}

/**
 * Simple linear regression: returns { slope, intercept, r2 }
 */
function linearRegression(xs, ys) {
  const n = xs.length;
  if (n < 2) return { slope: 0, intercept: ys[0] || 0, r2: 0 };
  const meanX = xs.reduce((s, v) => s + v, 0) / n;
  const meanY = ys.reduce((s, v) => s + v, 0) / n;
  let numerator = 0;
  let denominator = 0;
  for (let i = 0; i < n; i++) {
    numerator += (xs[i] - meanX) * (ys[i] - meanY);
    denominator += (xs[i] - meanX) ** 2;
  }
  const slope = denominator === 0 ? 0 : numerator / denominator;
  const intercept = meanY - slope * meanX;

  // R² calculation
  let ssTot = 0;
  let ssRes = 0;
  for (let i = 0; i < n; i++) {
    ssTot += (ys[i] - meanY) ** 2;
    ssRes += (ys[i] - (slope * xs[i] + intercept)) ** 2;
  }
  const r2 = ssTot === 0 ? 0 : Math.max(0, 1 - ssRes / ssTot);
  return { slope, intercept, r2 };
}

/**
 * Calculate growth rate as a fraction (e.g. 0.1 = 10% growth).
 */
function growthRate(oldVal, newVal) {
  if (!oldVal || oldVal === 0) return 0;
  return (newVal - oldVal) / oldVal;
}

/**
 * Weighted average where more recent values get higher weight.
 */
function weightedAverage(values) {
  if (!values || values.length === 0) return 0;
  const total = values.length;
  let weightSum = 0;
  let valSum = 0;
  values.forEach((v, i) => {
    const w = i + 1; // weight = index + 1 (last item has highest weight)
    valSum += v * w;
    weightSum += w;
  });
  return weightSum === 0 ? 0 : valSum / weightSum;
}

// ─────────────────────────────────────────────────────────────────────────────
// Main forecast function
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Build monthly revenue buckets from daily revenue timeline.
 * @param {Array<{date: string, revenue: number, billCount: number}>} dailyTimeline
 * @returns {Array<{key: string, year: number, month: number, revenue: number, bills: number, days: number}>}
 */
function buildMonthlyBuckets(dailyTimeline) {
  const map = {};
  dailyTimeline.forEach(({ date, revenue, billCount }) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = d.getMonth() + 1; // 1-based
    const key = `${year}-${String(month).padStart(2, '0')}`;
    if (!map[key]) {
      map[key] = { key, year, month, revenue: 0, bills: 0, days: 0 };
    }
    map[key].revenue += revenue || 0;
    map[key].bills += billCount || 0;
    map[key].days += 1;
  });
  return Object.values(map).sort((a, b) => a.key.localeCompare(b.key));
}

/**
 * Main forecasting function. Uses actual Bills from database.
 *
 * @param {Array} dailyTimeline  - [{date, revenue, billCount}, ...]
 * @param {Object} products      - product list for inventory analysis
 * @param {Object} inputs        - optional user inputs
 * @param {number} horizonMonths - how many months to forecast (1-3)
 * @returns {Object} forecast result
 */
function generateForecast(dailyTimeline, products, inputs = {}, horizonMonths = 3) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // 1-based
  const currentDay = now.getDate();
  const totalDaysInCurrentMonth = daysInMonth(currentYear, currentMonth);

  // ── 1. Build monthly revenue buckets ──────────────────────────────────────
  const monthlyBuckets = buildMonthlyBuckets(dailyTimeline);

  // ── 2. Data sufficiency checks ────────────────────────────────────────────
  // We need at least 2 complete past months for a meaningful forecast
  const pastMonths = monthlyBuckets.filter(
    (b) => !(b.year === currentYear && b.month === currentMonth)
  );

  const INSUFFICIENT = pastMonths.length < 2;
  const MINIMAL = pastMonths.length >= 2 && pastMonths.length < 3;
  const MODERATE = pastMonths.length >= 3 && pastMonths.length < 6;
  const RICH = pastMonths.length >= 6;

  let methodUsed = 'moving_average';
  if (MODERATE) methodUsed = 'linear_regression';
  if (RICH) methodUsed = 'weighted_trend_with_seasonality';

  // ── 3. Current month analysis ─────────────────────────────────────────────
  const currentMonthBucket = monthlyBuckets.find(
    (b) => b.year === currentYear && b.month === currentMonth
  ) || { revenue: 0, bills: 0, days: 0 };

  const daysCompleted = Math.max(currentDay - 1, currentMonthBucket.days || 0);
  const daysRemaining = totalDaysInCurrentMonth - daysCompleted;
  const revenueToDate = currentMonthBucket.revenue || 0;
  const avgDailyRevenueCurrentMonth =
    daysCompleted > 0 ? revenueToDate / daysCompleted : 0;

  // User override for selling days
  const expectedSellingDays = inputs.expectedSellingDays
    ? Number(inputs.expectedSellingDays)
    : totalDaysInCurrentMonth;

  // ── 4. Compute past monthly revenues (adjusted for full month) ────────────
  const pastRevenues = pastMonths.map((b) => {
    // Normalize revenue to a full 30-day equivalent for fair comparison
    const adjustedDays = daysInMonth(b.year, b.month);
    return b.days < adjustedDays * 0.5
      ? (b.revenue / Math.max(b.days, 1)) * adjustedDays
      : b.revenue;
  });

  // ── 5. Seasonal indices (month-of-year weight) ────────────────────────────
  // Only available if we have ≥ 12 months
  const seasonalIndex = {};
  if (pastMonths.length >= 12) {
    const monthGroups = {};
    pastMonths.forEach((b) => {
      if (!monthGroups[b.month]) monthGroups[b.month] = [];
      monthGroups[b.month].push(b.revenue);
    });
    const overallAvg =
      pastRevenues.reduce((s, v) => s + v, 0) / pastRevenues.length;
    Object.keys(monthGroups).forEach((m) => {
      const avg =
        monthGroups[m].reduce((s, v) => s + v, 0) / monthGroups[m].length;
      seasonalIndex[Number(m)] = overallAvg > 0 ? avg / overallAvg : 1;
    });
  }

  // ── 6. Core forecast logic per horizon month ──────────────────────────────
  const forecasts = [];
  let forecastExplanation = '';

  if (INSUFFICIENT) {
    // Not enough data - return partial info with a fallback
    forecastExplanation =
      'We need more sales history to provide a reliable forecast. Continue recording sales and we will provide smarter recommendations as more data becomes available.';

    for (let h = 1; h <= horizonMonths; h++) {
      let forecastMonth = currentMonth + h;
      let forecastYear = currentYear;
      if (forecastMonth > 12) {
        forecastMonth -= 12;
        forecastYear += 1;
      }
      forecasts.push({
        month: forecastMonth,
        year: forecastYear,
        label: new Date(forecastYear, forecastMonth - 1, 1).toLocaleString(
          'default',
          { month: 'short', year: 'numeric' }
        ),
        predictedRevenue: null,
        lowerBound: null,
        upperBound: null,
        confidence: 0,
        growthVsPrevious: null,
      });
    }
  } else {
    // ── Moving Average baseline ──────────────────────────────────────────
    const ma3 = movingAverage(pastRevenues, 3);
    const ma6 = movingAverage(pastRevenues, 6);

    // ── Linear Regression trend ──────────────────────────────────────────
    const xs = pastMonths.map((_, i) => i);
    const ys = pastRevenues;
    const reg = linearRegression(xs, ys);

    // ── Month-over-month growth from recent months ────────────────────────
    const recentGrowthRates = [];
    for (let i = 1; i < Math.min(4, pastRevenues.length); i++) {
      const gr = growthRate(pastRevenues[pastRevenues.length - 1 - i], pastRevenues[pastRevenues.length - i]);
      recentGrowthRates.push(gr);
    }
    const avgRecentGrowth = recentGrowthRates.length > 0
      ? weightedAverage(recentGrowthRates)
      : 0;

    // User-defined expected growth override
    const userGrowthRate = inputs.expectedGrowthPercent
      ? Number(inputs.expectedGrowthPercent) / 100
      : null;

    const effectiveGrowthRate = userGrowthRate !== null ? userGrowthRate : avgRecentGrowth;

    // Last known month revenue
    const lastRevenue = pastRevenues[pastRevenues.length - 1] || 0;
    const nextX = pastMonths.length; // Index for next prediction

    // Explanation text in simple business language
    const growthPercentText = Math.abs(Math.round(effectiveGrowthRate * 100));
    const trendDirection = effectiveGrowthRate >= 0 ? 'increasing' : 'slowing down';

    if (MINIMAL) {
      forecastExplanation = `Estimated from your previous ${pastMonths.length} months of sales activity. Forecast reliability will continue to improve as more bills are added.`;
    } else if (MODERATE) {
      forecastExplanation = `Estimated from your previous ${pastMonths.length} months of sales. Your sales trend is ${trendDirection} by around ${growthPercentText}%.`;
    } else {
      forecastExplanation = `Estimated from your comprehensive sales history (${pastMonths.length} months) taking seasonal patterns and recent demand trends into account.`;
    }

    for (let h = 1; h <= horizonMonths; h++) {
      let forecastMonth = currentMonth + h;
      let forecastYear = currentYear;
      if (forecastMonth > 12) {
        forecastMonth -= 12;
        forecastYear += 1;
      }

      let predicted = 0;
      let confidence = 0.6;

      if (MINIMAL) {
        // Simple: weighted moving average + user growth
        predicted = ma3 * (1 + effectiveGrowthRate * h);
        confidence = 0.45;
      } else if (MODERATE) {
        // Blend regression prediction with MA + growth
        const regPredicted = reg.slope * (nextX + h - 1) + reg.intercept;
        const growthPredicted = lastRevenue * Math.pow(1 + effectiveGrowthRate, h);
        // Weight regression by R², and growth extrapolation by (1-R²)
        predicted = reg.r2 * regPredicted + (1 - reg.r2) * growthPredicted;
        confidence = 0.6 + reg.r2 * 0.15;
      } else {
        // RICH: regression + seasonal + growth
        const regPredicted = reg.slope * (nextX + h - 1) + reg.intercept;
        const growthPredicted = lastRevenue * Math.pow(1 + effectiveGrowthRate, h);
        const seasonal = seasonalIndex[forecastMonth] || 1;
        predicted =
          (reg.r2 * regPredicted + (1 - reg.r2) * growthPredicted) * seasonal;
        confidence = 0.7 + reg.r2 * 0.2;
      }

      // Apply user-defined inventory / demand adjustments
      if (inputs.expectedDemandChange) {
        const demandFactor = 1 + Number(inputs.expectedDemandChange) / 100;
        predicted *= demandFactor;
      }

      // Discount/promotion impact
      if (inputs.plannedDiscountPercent) {
        // Discounts may increase volume but reduce revenue slightly
        const discountEffect = 1 - Number(inputs.plannedDiscountPercent) / 200;
        predicted *= discountEffect;
      }

      // Revenue must be non-negative
      predicted = Math.max(0, predicted);

      // Confidence interval: ±uncertainty margin
      const uncertainty = MINIMAL ? 0.25 : MODERATE ? 0.18 : 0.12;
      const lowerBound = predicted * (1 - uncertainty);
      const upperBound = predicted * (1 + uncertainty);

      // Growth vs previous actual month
      const prevRevenue =
        h === 1 ? lastRevenue : forecasts[h - 2]?.predictedRevenue || lastRevenue;
      const growthVsPrevious =
        prevRevenue > 0 ? ((predicted - prevRevenue) / prevRevenue) * 100 : null;

      confidence = Math.min(0.95, confidence);

      forecasts.push({
        month: forecastMonth,
        year: forecastYear,
        label: new Date(forecastYear, forecastMonth - 1, 1).toLocaleString(
          'default',
          { month: 'short', year: 'numeric' }
        ),
        predictedRevenue: Math.round(predicted),
        lowerBound: Math.round(lowerBound),
        upperBound: Math.round(upperBound),
        confidence: Math.round(confidence * 100),
        growthVsPrevious: growthVsPrevious !== null ? Number(growthVsPrevious.toFixed(1)) : null,
      });
    }
  }

  // ── 7. Current month projection ───────────────────────────────────────────
  let projectedCurrentMonth = null;
  let requiredDailyRevenue = null;

  if (!INSUFFICIENT && daysCompleted > 0) {
    // Project remaining days based on current pace
    const baseProjection =
      revenueToDate + avgDailyRevenueCurrentMonth * daysRemaining;

    // Apply user growth hint to remaining days
    const userGrowthRate = inputs.expectedGrowthPercent
      ? Number(inputs.expectedGrowthPercent) / 100
      : 0;
    projectedCurrentMonth = Math.round(baseProjection * (1 + userGrowthRate * (daysRemaining / totalDaysInCurrentMonth)));

    // Required daily revenue to hit target
    if (inputs.monthlyRevenueTarget) {
      const target = Number(inputs.monthlyRevenueTarget);
      const remaining = target - revenueToDate;
      requiredDailyRevenue =
        daysRemaining > 0 ? Math.round(Math.max(0, remaining) / daysRemaining) : 0;
    }
  }

  // ── 8. Scaling analysis ───────────────────────────────────────────────────
  const nextMonthForecast = forecasts[0];
  let scalingAnalysis = null;

  if (nextMonthForecast?.predictedRevenue !== null) {
    const currentCapacity =
      inputs.businessCapacity
        ? Number(inputs.businessCapacity)
        : pastRevenues.length > 0
        ? Math.max(...pastRevenues.slice(-3))
        : 0;

    const predictedRevenue = nextMonthForecast.predictedRevenue;
    const additionalCapacityNeeded = Math.max(0, predictedRevenue - currentCapacity);
    const scalingPercent =
      currentCapacity > 0
        ? ((additionalCapacityNeeded / currentCapacity) * 100)
        : 0;

    // Inventory analysis
    const totalCurrentStock = products.reduce((s, p) => s + (p.stock || 0), 0);
    const avgMonthlyRevenue =
      pastRevenues.length > 0
        ? pastRevenues.reduce((s, v) => s + v, 0) / pastRevenues.length
        : 0;
    const demandGrowthFactor =
      avgMonthlyRevenue > 0 ? predictedRevenue / avgMonthlyRevenue : 1;

    // Rough estimated required stock based on demand growth
    const requiredStock = Math.round(totalCurrentStock * demandGrowthFactor);
    const stockShortage = Math.max(0, requiredStock - totalCurrentStock);

    // Current and predicted orders
    const avgMonthlyBills =
      pastMonths.length > 0
        ? pastMonths.reduce((s, b) => s + b.bills, 0) / pastMonths.length
        : 0;
    const predictedOrders = Math.round(avgMonthlyBills * demandGrowthFactor);
    const currentDailyOrders =
      avgMonthlyBills > 0 ? Math.round(avgMonthlyBills / 30) : 0;
    const predictedDailyOrders =
      predictedOrders > 0 ? Math.round(predictedOrders / 30) : 0;

    // Inventory reorder amounts per product
    const inventoryRecommendations = products
      .filter((p) => p.isActive)
      .map((p) => {
        const currentStock = p.stock || 0;
        const requiredProductStock = Math.round(currentStock * demandGrowthFactor);
        const shortage = Math.max(0, requiredProductStock - currentStock);
        return {
          productId: p._id,
          name: p.name,
          category: p.category,
          currentStock,
          requiredStock: requiredProductStock,
          shortage,
          status:
            shortage > 0
              ? 'shortage'
              : currentStock > requiredProductStock * 1.5
              ? 'surplus'
              : 'adequate',
        };
      })
      .filter((p) => p.shortage > 0 || p.status === 'surplus')
      .slice(0, 10);

    let scalingExplanation = '';
    if (scalingPercent <= 0) {
      scalingExplanation = `Your current capacity appears sufficient for the predicted revenue of ₹${predictedRevenue.toLocaleString()}. No immediate scaling is required.`;
    } else if (scalingPercent <= 15) {
      scalingExplanation = `Minor capacity expansion of ~${scalingPercent.toFixed(1)}% may be needed to handle predicted revenue growth. Consider stocking up on fast-moving items.`;
    } else if (scalingPercent <= 30) {
      scalingExplanation = `Moderate scaling of ${scalingPercent.toFixed(1)}% is recommended based on the revenue trend. Plan inventory replenishment and possibly additional billing capacity.`;
    } else {
      scalingExplanation = `Significant scaling of ${scalingPercent.toFixed(1)}% is recommended. The forecast indicates strong demand growth. Start planning inventory, staffing, and infrastructure.`;
    }

    scalingAnalysis = {
      currentCapacity: Math.round(currentCapacity),
      predictedRevenue,
      additionalCapacityNeeded: Math.round(additionalCapacityNeeded),
      scalingPercent: Number(scalingPercent.toFixed(1)),
      totalCurrentStock,
      requiredStock,
      stockShortage,
      currentDailyOrders,
      predictedDailyOrders,
      predictedOrders,
      demandGrowthFactor: Number(demandGrowthFactor.toFixed(2)),
      inventoryRecommendations,
      explanation: scalingExplanation,
    };
  }

  // ── 9. Monthly revenue history for chart ──────────────────────────────────
  const historicalChart = monthlyBuckets.map((b) => ({
    label: new Date(b.year, b.month - 1, 1).toLocaleString('default', {
      month: 'short',
      year: 'numeric',
    }),
    month: b.month,
    year: b.year,
    revenue: Math.round(b.revenue),
    bills: b.bills,
    days: b.days,
    type: 'actual',
  }));

  // Current month (partial)
  if (currentMonthBucket.days > 0) {
    const existingIdx = historicalChart.findIndex(
      (h) => h.year === currentYear && h.month === currentMonth
    );
    const currentLabel = new Date(currentYear, currentMonth - 1, 1).toLocaleString(
      'default',
      { month: 'short', year: 'numeric' }
    );
    const currentEntry = {
      label: currentLabel,
      month: currentMonth,
      year: currentYear,
      revenue: Math.round(revenueToDate),
      projected: projectedCurrentMonth,
      bills: currentMonthBucket.bills,
      days: daysCompleted,
      type: 'current',
    };
    if (existingIdx >= 0) {
      historicalChart[existingIdx] = currentEntry;
    } else {
      historicalChart.push(currentEntry);
    }
  }

  // Add forecast months to chart
  forecasts.forEach((f) => {
    if (f.predictedRevenue !== null) {
      historicalChart.push({
        label: f.label,
        month: f.month,
        year: f.year,
        revenue: f.predictedRevenue,
        lowerBound: f.lowerBound,
        upperBound: f.upperBound,
        type: 'forecast',
      });
    }
  });

  // ── 10. Revenue overview KPIs ─────────────────────────────────────────────
  const lastMonthBucket = pastMonths[pastMonths.length - 1] || null;
  const prevMonthBucket = pastMonths[pastMonths.length - 2] || null;
  const lastMonthRevenue = lastMonthBucket?.revenue || 0;
  const prevMonthRevenue = prevMonthBucket?.revenue || 0;
  const monthOverMonthGrowth = growthRate(prevMonthRevenue, lastMonthRevenue) * 100;

  // Year-over-year: find same month last year
  const sameMonthLastYear = pastMonths.find(
    (b) => b.month === currentMonth && b.year === currentYear - 1
  );
  const yoyGrowth = sameMonthLastYear
    ? growthRate(sameMonthLastYear.revenue, lastMonthRevenue) * 100
    : null;

  const avgDailyRevenue =
    pastMonths.length > 0 && dailyTimeline.length > 0
      ? dailyTimeline.slice(-30).reduce((s, d) => s + d.revenue, 0) /
        Math.min(30, dailyTimeline.length)
      : 0;

  const totalRevenueAllTime = dailyTimeline.reduce(
    (s, d) => s + (d.revenue || 0),
    0
  );

  return {
    dataAvailability: {
      totalDailyDataPoints: dailyTimeline.length,
      monthsOfHistory: monthlyBuckets.length,
      completePastMonths: pastMonths.length,
      firstDataDate: dailyTimeline[0]?.date || null,
      lastDataDate: dailyTimeline[dailyTimeline.length - 1]?.date || null,
      isSufficient: !INSUFFICIENT,
      dataLevel: INSUFFICIENT ? 'insufficient' : MINIMAL ? 'minimal' : MODERATE ? 'moderate' : 'rich',
    },
    methodUsed,
    forecastExplanation,
    overview: {
      totalRevenueAllTime: Math.round(totalRevenueAllTime),
      lastMonthRevenue: Math.round(lastMonthRevenue),
      prevMonthRevenue: Math.round(prevMonthRevenue),
      monthOverMonthGrowth: Number(monthOverMonthGrowth.toFixed(1)),
      yoyGrowth: yoyGrowth !== null ? Number(yoyGrowth.toFixed(1)) : null,
      avgDailyRevenue: Math.round(avgDailyRevenue),
      totalMonths: monthlyBuckets.length,
    },
    currentMonth: {
      year: currentYear,
      month: currentMonth,
      label: new Date(currentYear, currentMonth - 1, 1).toLocaleString('default', {
        month: 'long',
        year: 'numeric',
      }),
      daysCompleted,
      totalDays: totalDaysInCurrentMonth,
      daysRemaining,
      revenueToDate: Math.round(revenueToDate),
      avgDailyRevenue: Math.round(avgDailyRevenueCurrentMonth),
      projectedMonthEnd: projectedCurrentMonth,
      requiredDailyRevenue,
      target: inputs.monthlyRevenueTarget ? Number(inputs.monthlyRevenueTarget) : null,
    },
    forecasts,
    scalingAnalysis,
    historicalChart,
    monthlyBuckets: pastMonths.map((b) => ({
      ...b,
      revenue: Math.round(b.revenue),
    })),
  };
}

module.exports = {
  generateForecast,
  buildMonthlyBuckets,
  daysInMonth,
};
