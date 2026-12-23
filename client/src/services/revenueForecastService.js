import api from './api';

/**
 * Fetch full revenue forecast with optional user inputs and period filter.
 *
 * @param {Object} params
 * @param {string} params.period - '7d' | '30d' | '90d' | '180d' | '365d' | 'custom'
 * @param {string} [params.startDate] - ISO date string (for custom period)
 * @param {string} [params.endDate] - ISO date string (for custom period)
 * @param {number} [params.horizonMonths] - 1 | 2 | 3
 * @param {number} [params.expectedGrowthPercent]
 * @param {number} [params.monthlyRevenueTarget]
 * @param {number} [params.businessCapacity]
 * @param {number} [params.expectedDemandChange]
 * @param {number} [params.plannedDiscountPercent]
 * @param {number} [params.expectedSellingDays]
 */
export const getRevenueForecast = async (params = {}) => {
  const response = await api.get('/revenue-forecast/forecast', { params });
  return response.data;
};

/**
 * Lightweight revenue overview (current month + next month prediction).
 */
export const getRevenueOverview = async () => {
  const response = await api.get('/revenue-forecast/overview');
  return response.data;
};
