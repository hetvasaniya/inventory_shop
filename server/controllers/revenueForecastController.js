/**
 * Revenue Forecast Controller
 * Handles all revenue forecasting and scaling prediction API endpoints.
 */

const Bill = require('../models/Bill');
const Product = require('../models/Product');
const { buildDailySalesTimeline } = require('../services/ml/dataPipeline');
const { generateForecast } = require('../services/revenueForecast/forecastEngine');

/**
 * GET /api/revenue-forecast/forecast
 * Main forecasting endpoint — returns full revenue forecast with scaling analysis.
 *
 * Query params:
 *  - period: '7d' | '30d' | '90d' | '180d' | '365d' | 'custom' (default: '180d')
 *  - startDate: ISO date string (used when period='custom')
 *  - endDate: ISO date string (used when period='custom')
 *  - horizonMonths: 1 | 2 | 3 (default: 3)
 *
 * Body (POST) / Query (GET) optional inputs:
 *  - expectedSellingDays
 *  - expectedGrowthPercent
 *  - monthlyRevenueTarget
 *  - businessCapacity
 *  - expectedDemandChange
 *  - plannedDiscountPercent
 */
exports.getForecast = async (req, res, next) => {
  try {
    const shopId = req.user.shop;
    const {
      period = '365d',
      startDate,
      endDate,
      horizonMonths = 3,
      // Optional user inputs
      expectedSellingDays,
      expectedGrowthPercent,
      monthlyRevenueTarget,
      businessCapacity,
      expectedDemandChange,
      plannedDiscountPercent,
    } = req.query;

    // ── Build date range for historical data ──────────────────────────────
    let start, end;
    end = new Date();
    end.setHours(23, 59, 59, 999);

    if (period === 'custom' && startDate && endDate) {
      start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
    } else {
      const periodDays = {
        '7d': 7,
        '30d': 30,
        '90d': 90,
        '180d': 180,
        '365d': 365,
      };
      const days = periodDays[period] || 365;
      start = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      start.setHours(0, 0, 0, 0);
    }

    // ── Fetch all bills (for accurate monthly buckets, fetch all historical) ──
    // We fetch ALL bills regardless of period filter so monthly buckets are complete.
    // The period filter is used for the historical chart display portion only.
    const [allBills, products] = await Promise.all([
      Bill.find({ shop: shopId }).sort({ createdAt: 1 }).lean(),
      Product.find({ shop: shopId, isActive: true })
        .select('name category stock minStockLevel targetStockLevel sellingPrice costPrice isActive _id')
        .lean(),
    ]);

    // Build daily timeline from ALL bills
    const { storeDailyTimeline: fullDailyTimeline } = buildDailySalesTimeline(
      allBills,
      products
    );

    // Period-filtered timeline for display chart
    const filteredTimeline = fullDailyTimeline.filter((d) => {
      const dateObj = new Date(d.date);
      return dateObj >= start && dateObj <= end;
    });

    // User inputs object
    const userInputs = {
      expectedSellingDays: expectedSellingDays ? Number(expectedSellingDays) : undefined,
      expectedGrowthPercent: expectedGrowthPercent ? Number(expectedGrowthPercent) : undefined,
      monthlyRevenueTarget: monthlyRevenueTarget ? Number(monthlyRevenueTarget) : undefined,
      businessCapacity: businessCapacity ? Number(businessCapacity) : undefined,
      expectedDemandChange: expectedDemandChange ? Number(expectedDemandChange) : undefined,
      plannedDiscountPercent: plannedDiscountPercent ? Number(plannedDiscountPercent) : undefined,
    };
    // Remove undefined keys
    Object.keys(userInputs).forEach(
      (k) => userInputs[k] === undefined && delete userInputs[k]
    );

    // ── Run forecasting engine ─────────────────────────────────────────────
    const result = generateForecast(
      fullDailyTimeline,
      products,
      userInputs,
      Math.min(3, Math.max(1, Number(horizonMonths)))
    );

    // Override historicalChart to show only the selected period
    const filteredChart = result.historicalChart.filter((entry) => {
      if (entry.type === 'forecast') return true; // Always show forecast
      const entryDate = new Date(entry.year, entry.month - 1, 1);
      return entryDate >= start || entry.type === 'current';
    });

    res.json({
      success: true,
      data: {
        ...result,
        historicalChart: filteredChart,
        filteredDailyTimeline: filteredTimeline,
        period: { from: start, to: end, label: period },
        userInputsApplied: userInputs,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/revenue-forecast/overview
 * Quick revenue overview for embedding in dashboards (lightweight endpoint).
 */
exports.getRevenueOverview = async (req, res, next) => {
  try {
    const shopId = req.user.shop;

    const allBills = await Bill.find({ shop: shopId }).sort({ createdAt: 1 }).lean();
    const products = await Product.find({ shop: shopId, isActive: true })
      .select('name stock minStockLevel isActive _id')
      .lean();

    const { storeDailyTimeline } = buildDailySalesTimeline(allBills, products);
    const result = generateForecast(storeDailyTimeline, products, {}, 1);

    res.json({
      success: true,
      data: {
        overview: result.overview,
        currentMonth: result.currentMonth,
        nextMonthForecast: result.forecasts[0] || null,
        dataAvailability: result.dataAvailability,
        methodUsed: result.methodUsed,
      },
    });
  } catch (error) {
    next(error);
  }
};
