import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  Stack,
  Divider,
  useTheme,
} from '@mui/material';
import {
  ReceiptLongRounded,
  Inventory2Rounded,
  NotificationImportantRounded,
  TrendingUpRounded,
  ManageSearchRounded,
  VerifiedRounded,
  RefreshRounded,
  ArrowForwardRounded,
  StorefrontRounded,
  TipsAndUpdatesRounded,
} from '@mui/icons-material';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AiPageShell from '../../components/ai/AiPageShell';
import InsightSummaryCard from '../../components/ai/InsightSummaryCard';
import StatusBadge from '../../components/ai/StatusBadge';
import ProductAvatar from '../../components/ai/ProductAvatar';
import EmptyDataState from '../../components/ai/EmptyDataState';
import { formatINR, formatCount } from '../../components/ai/aiTheme';
import { getWarmTokens } from '../../theme/tokens';
import { getAiDashboard } from '../../services/aiService';
import { getRevenueOverview } from '../../services/revenueForecastService';

function SalesTooltip({ active, payload, label, tokens }) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload || {};
  return (
    <Box
      sx={{
        bgcolor: tokens.paper,
        border: `1px solid ${tokens.borderStrong}`,
        borderRadius: 2.5,
        p: 1.5,
        boxShadow: tokens.shadowCard,
        minWidth: 165,
      }}
    >
      <Typography variant="caption" sx={{ fontWeight: 700, color: tokens.textPrimary, display: 'block', mb: 0.5 }}>
        {label}
      </Typography>
      <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 700, color: tokens.primary }}>
        Revenue: {formatINR(point.revenue)}
      </Typography>
      <Typography variant="caption" sx={{ color: tokens.textSecondary, display: 'block' }}>
        {formatCount(point.sales)} items sold across {formatCount(point.orders)} bills
      </Typography>
    </Box>
  );
}

export default function AiDashboardPage() {
  const theme = useTheme();
  const t = getWarmTokens(theme.palette.mode);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [data, setData] = useState(null);
  const [revenueOverview, setRevenueOverview] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [dashRes, revRes] = await Promise.allSettled([
        getAiDashboard(),
        getRevenueOverview(),
      ]);

      if (dashRes.status === 'fulfilled' && dashRes.value?.success) {
        setData(dashRes.value.data);
      } else {
        setError(true);
        toast.error('Could not load your business overview. Please try again.');
      }

      if (revRes.status === 'fulfilled' && revRes.value?.success) {
        setRevenueOverview(revRes.value.data);
      }
    } catch {
      setError(true);
      toast.error('Could not load your business overview. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const summary = data?.summaryCards || {};
  const charts = data?.charts || {};
  const salesTrend = charts.salesTrend || [];
  const topProducts = charts.topSellingProducts || [];

  const totalBills = summary.totalBills ?? 0;
  const totalProducts = summary.totalProducts ?? 0;
  const highRisk = summary.highRiskProducts ?? 0;
  const mediumRisk = summary.mediumRiskProducts ?? 0;
  const lowStock = summary.lowStockProducts ?? 0;
  const outOfStock = summary.outOfStockProducts ?? 0;
  const attentionCount = highRisk + mediumRisk;
  const unusualBillsCount = summary.unusualBillsCount ?? 0;
  const predictedDemand7Days = summary.predictedDemand7Days ?? 0;

  let stockCondition = {
    value: 'Healthy',
    tone: 'good',
    badgeVariant: 'enough_stock',
    badgeLabel: 'Enough stock',
    explanation: 'Good news! Your stock looks healthy.',
  };

  if (totalProducts === 0) {
    stockCondition = {
      value: 'No items yet',
      tone: 'learning',
      badgeVariant: 'learning',
      badgeLabel: 'Still learning',
      explanation: 'Add products to your inventory to track stock health.',
    };
  } else if (outOfStock > 0 || highRisk > 0) {
    const urgentCount = Math.max(highRisk, outOfStock);
    stockCondition = {
      value: 'Action needed',
      tone: 'order_now',
      badgeVariant: 'order_now',
      badgeLabel: 'Order now',
      explanation: `${urgentCount} ${urgentCount === 1 ? 'product needs' : 'products need'} restocking soon.`,
    };
  } else if (lowStock > 0 || mediumRisk > 0) {
    const watchCount = Math.max(lowStock, mediumRisk);
    stockCondition = {
      value: 'Watch closely',
      tone: 'order_soon',
      badgeVariant: 'order_soon',
      badgeLabel: 'Order soon',
      explanation: `${watchCount} ${watchCount === 1 ? 'product is' : 'products are'} getting low. Plan your next order.`,
    };
  }

  const nextMonthRev = revenueOverview?.nextMonthForecast?.predictedRevenue;
  const demandExplanation =
    totalBills === 0
      ? 'Record sales bills to see upcoming weekly customer demand.'
      : nextMonthRev
      ? `Expected items needed over the next 7 days. Next month outlook: ~${formatINR(nextMonthRev)}.`
      : 'Estimated units customers are likely to buy over the next 7 days.';

  const attentionTone = highRisk > 0 ? 'order_now' : mediumRisk > 0 ? 'order_soon' : 'good';
  const attentionBadge = highRisk > 0 ? 'order_now' : mediumRisk > 0 ? 'order_soon' : 'enough_stock';
  const attentionExplanation =
    totalProducts === 0
      ? 'No products added yet.'
      : attentionCount === 0
      ? 'All tracked products have comfortable stock right now.'
      : highRisk > 0 && mediumRisk > 0
      ? `${highRisk} to order now and ${mediumRisk} to order soon.`
      : highRisk > 0
      ? `${highRisk} ${highRisk === 1 ? 'product needs' : 'products need'} restocking right away.`
      : `${mediumRisk} ${mediumRisk === 1 ? 'product may' : 'products may'} need restocking soon.`;

  const unusualExplanation =
    totalBills < 4
      ? 'Record at least 4 bills to spot unusually high or low sales.'
      : unusualBillsCount > 0
      ? `We found ${unusualBillsCount} unusual ${unusualBillsCount === 1 ? 'sale' : 'sales'} compared to your typical bills.`
      : 'Your recent bills match your normal customer order sizes.';

  let nextStepMessage = 'Your shop is running smoothly. Check coming demand to plan ahead for next week.';
  let nextStepActionLabel = 'Check Coming Demand';
  let nextStepPath = '/ai/demand-forecast';

  if (totalProducts === 0 || totalBills === 0) {
    nextStepMessage = 'Start adding products and recording daily bills so BizGrow can surface practical stock and demand tips.';
    nextStepActionLabel = totalProducts === 0 ? 'Go to Inventory' : 'Open Billing (POS)';
    nextStepPath = totalProducts === 0 ? '/inventory' : '/billing';
  } else if (highRisk > 0 || outOfStock > 0) {
    nextStepMessage = `${Math.max(highRisk, outOfStock)} ${Math.max(highRisk, outOfStock) === 1 ? 'product is' : 'products are'} running critically low. Review your Stock Alerts to avoid missing sales.`;
    nextStepActionLabel = 'Review Stock Alerts';
    nextStepPath = '/ai/stock-risk';
  } else if (mediumRisk > 0) {
    nextStepMessage = `${mediumRisk} ${mediumRisk === 1 ? 'product is' : 'products are'} getting low. Plan your next supplier purchase soon.`;
    nextStepActionLabel = 'Plan Restocks';
    nextStepPath = '/ai/stock-risk';
  } else if (unusualBillsCount > 0) {
    nextStepMessage = `We noticed ${unusualBillsCount} unusual ${unusualBillsCount === 1 ? 'bill' : 'bills'} in your sales history. Take a quick look to see what drove them.`;
    nextStepActionLabel = 'Inspect Unusual Sales';
    nextStepPath = '/ai/numerical-analysis?variable=orderValue';
  }

  const refreshButton = (
    <Button
      variant="outlined"
      size="small"
      startIcon={loading ? <CircularProgress size={15} sx={{ color: t.primary }} /> : <RefreshRounded />}
      onClick={fetchData}
      disabled={loading}
    >
      Refresh Insights
    </Button>
  );

  return (
    <AiPageShell
      title="Home — Business Overview"
      subtitle="Understand what is happening in your shop, why it matters, and what to do next."
      headerAction={refreshButton}
    >
      {loading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 340, gap: 2 }}>
          <CircularProgress size={42} sx={{ color: t.primary }} />
          <Typography variant="body2" sx={{ color: t.textSecondary, fontWeight: 500 }}>
            Checking your latest sales and stock records...
          </Typography>
        </Box>
      ) : error ? (
        <EmptyDataState
          title="Could Not Load Business Insights"
          reason="We had trouble fetching your latest shop summary."
          minimumRequirement="Check that your server is running and try refreshing."
          actionLabel="Try Again"
          onAction={fetchData}
        />
      ) : totalProducts === 0 && totalBills === 0 ? (
        <EmptyDataState
          title="Welcome to BizGrow AI Analytics"
          reason="Your shop does not have products or sales bills recorded yet."
          minimumRequirement="Add your products and create a few bills to unlock automated sales, demand, and stock guidance."
          actionLabel="Add Products in Inventory"
          onAction={() => navigate('/inventory')}
        />
      ) : (
        <>
          {/* Recommended Next Step Banner */}
          <Card
            sx={{
              mb: 3,
              bgcolor: t.primarySoft,
              border: `1px solid ${t.successBorder}`,
              boxShadow: 'none',
            }}
          >
            <CardContent
              sx={{
                p: { xs: 2, sm: 2.5 },
                '&:last-child': { pb: { xs: 2, sm: 2.5 } },
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                alignItems: { xs: 'flex-start', md: 'center' },
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2.5,
                    bgcolor: t.primary,
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <TipsAndUpdatesRounded fontSize="small" />
                </Box>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: t.primary }}>
                    Recommended Next Step
                  </Typography>
                  <Typography variant="body2" sx={{ color: t.textPrimary, fontWeight: 500 }}>
                    {nextStepMessage}
                  </Typography>
                </Box>
              </Box>

              <Button
                variant="contained"
                endIcon={<ArrowForwardRounded />}
                onClick={() => navigate(nextStepPath)}
                sx={{ flexShrink: 0, width: { xs: '100%', md: 'auto' } }}
              >
                {nextStepActionLabel}
              </Button>
            </CardContent>
          </Card>

          {/* 6 Real-Data Summary Cards */}
          <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
            <Grid item xs={12} sm={6} lg={4}>
              <InsightSummaryCard
                icon={<ReceiptLongRounded />}
                title="Sales records analyzed"
                value={formatCount(totalBills)}
                explanation={
                  totalBills > 0
                    ? `Your sales activity has been analyzed (${formatCount(summary.totalSalesUnits)} items sold).`
                    : 'No sales bills recorded yet.'
                }
                helpText="This shows the total number of saved customer bills BizGrow checked to find your typical order sizes, busy days, and product trends."
                tone="primary"
                actionLabel="Explore My Sales"
                onAction={() => navigate('/ai/numerical-analysis')}
              />
            </Grid>

            <Grid item xs={12} sm={6} lg={4}>
              <InsightSummaryCard
                icon={<Inventory2Rounded />}
                title="Products analyzed"
                value={formatCount(totalProducts)}
                explanation={
                  totalProducts > 0
                    ? `${formatCount(summary.totalStockUnits)} total units currently available in your shop.`
                    : 'Add active products in Inventory to start tracking.'
                }
                helpText="These are all active items in your shop catalog. BizGrow compares their sales pace against current stock so nothing catches you off guard."
                tone="demand"
                actionLabel="See Categories"
                onAction={() => navigate('/ai/category-analysis')}
              />
            </Grid>

            <Grid item xs={12} sm={6} lg={4}>
              <InsightSummaryCard
                icon={<NotificationImportantRounded />}
                title="Products that need attention"
                value={formatCount(attentionCount)}
                explanation={attentionExplanation}
                helpText="These products are either running low right now or will run low soon based on how fast customers are buying them."
                tone={attentionTone}
                badgeVariant={attentionBadge}
                actionLabel="View Stock Alerts"
                onAction={() => navigate('/ai/stock-risk')}
              />
            </Grid>

            <Grid item xs={12} sm={6} lg={4}>
              <InsightSummaryCard
                icon={<TrendingUpRounded />}
                title="Upcoming demand insights"
                value={totalBills > 0 ? `${formatCount(predictedDemand7Days)} items` : 'Waiting for sales'}
                explanation={demandExplanation}
                helpText="This is an estimate of how many items customers may purchase over the next 7 days. Use it as a guide when preparing orders."
                tone="demand"
                badgeVariant="demand"
                badgeLabel="Next 7 days"
                actionLabel="See Coming Demand"
                onAction={() => navigate('/ai/demand-forecast')}
              />
            </Grid>

            <Grid item xs={12} sm={6} lg={4}>
              <InsightSummaryCard
                icon={<ManageSearchRounded />}
                title="Unusual sales activity"
                value={totalBills >= 4 ? formatCount(unusualBillsCount) : '—'}
                explanation={unusualExplanation}
                helpText="Unusual sales are bills that stood out as much larger or smaller than what customers usually spend in a single visit."
                tone={unusualBillsCount > 0 ? 'groups' : 'good'}
                badgeVariant={unusualBillsCount > 0 ? 'groups' : 'good'}
                badgeLabel={unusualBillsCount > 0 ? `${unusualBillsCount} flagged` : 'Consistent'}
                actionLabel="See Sales Details"
                onAction={() => navigate('/ai/numerical-analysis?variable=orderValue')}
              />
            </Grid>

            <Grid item xs={12} sm={6} lg={4}>
              <InsightSummaryCard
                icon={<VerifiedRounded />}
                title="Overall stock condition"
                value={stockCondition.value}
                explanation={stockCondition.explanation}
                helpText="A quick health check across your entire shop showing whether most items have enough stock or if urgent reorders are needed."
                tone={stockCondition.tone}
                badgeVariant={stockCondition.badgeVariant}
                badgeLabel={stockCondition.badgeLabel}
                actionLabel="Manage Stock"
                onAction={() => navigate('/ai/stock-risk')}
              />
            </Grid>
          </Grid>

          {/* Visual Overview Row */}
          <Grid container spacing={2.5}>
            <Grid item xs={12} lg={7}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: { xs: 2.25, sm: 3 } }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 1.5,
                      mb: 2.5,
                    }}
                  >
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: t.textPrimary }}>
                        Recent Sales Activity
                      </Typography>
                      <Typography variant="body2" sx={{ color: t.textSecondary }}>
                        Daily revenue across your last {salesTrend.length || 0} active sales days
                      </Typography>
                    </Box>
                    {totalBills > 0 && (
                      <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                        <Typography variant="caption" sx={{ color: t.textSecondary, display: 'block' }}>
                          Typical Bill Amount
                        </Typography>
                        <Typography variant="subtitle1" className="tabular-nums" sx={{ fontWeight: 800, color: t.primary }}>
                          {formatINR(summary.avgOrderValue)}
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  {salesTrend.length === 0 ? (
                    <Box
                      sx={{
                        height: 260,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: t.subtle,
                        borderRadius: 3,
                        border: `1px dashed ${t.borderStrong}`,
                        p: 3,
                        textAlign: 'center',
                      }}
                    >
                      <StorefrontRounded sx={{ fontSize: 36, color: t.textMuted, mb: 1 }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                        No Daily Sales Chart Yet
                      </Typography>
                      <Typography variant="body2" sx={{ color: t.textSecondary }}>
                        Once you record customer bills, your daily revenue trend will appear here.
                      </Typography>
                    </Box>
                  ) : (
                    <Box sx={{ width: '100%', height: 280 }}>
                      <ResponsiveContainer>
                        <AreaChart data={salesTrend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                          <defs>
                            <linearGradient id="aiHomeRevFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={t.primary} stopOpacity={0.25} />
                              <stop offset="95%" stopColor={t.primary} stopOpacity={0.01} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke={t.border} vertical={false} />
                          <XAxis
                            dataKey="date"
                            tick={{ fontSize: 11, fill: t.textSecondary }}
                            axisLine={{ stroke: t.border }}
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fontSize: 11, fill: t.textSecondary }}
                            tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                            axisLine={false}
                            tickLine={false}
                            width={54}
                          />
                          <Tooltip content={<SalesTooltip tokens={t} />} />
                          <Area
                            type="monotone"
                            dataKey="revenue"
                            stroke={t.primary}
                            strokeWidth={2.5}
                            fillOpacity={1}
                            fill="url(#aiHomeRevFill)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} lg={5}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ p: { xs: 2.25, sm: 3 }, flex: 1 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1,
                      mb: 2,
                    }}
                  >
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: t.textPrimary }}>
                        Popular Products
                      </Typography>
                      <Typography variant="body2" sx={{ color: t.textSecondary }}>
                        Your top-selling items and their current stock
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      variant="text"
                      endIcon={<ArrowForwardRounded sx={{ fontSize: 16 }} />}
                      onClick={() => navigate('/ai/stock-risk')}
                      sx={{ color: t.primary, fontWeight: 700 }}
                    >
                      All Alerts
                    </Button>
                  </Box>

                  {topProducts.length === 0 ? (
                    <Box
                      sx={{
                        p: 3,
                        borderRadius: 3,
                        bgcolor: t.subtle,
                        border: `1px dashed ${t.borderStrong}`,
                        textAlign: 'center',
                      }}
                    >
                      <Typography variant="body2" sx={{ color: t.textSecondary }}>
                        Record sales to see which products customers buy most often.
                      </Typography>
                    </Box>
                  ) : (
                    <Stack divider={<Divider sx={{ borderColor: t.border }} />} spacing={1.5}>
                      {topProducts.slice(0, 5).map((item) => {
                        const isLow = item.stock <= 10;
                        return (
                          <Box
                            key={item.id}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 1.5,
                              pt: 0.5,
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                              <ProductAvatar name={item.name} category={item.category} size={40} />
                              <Box sx={{ minWidth: 0 }}>
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontWeight: 700,
                                    color: t.textPrimary,
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                >
                                  {item.name}
                                </Typography>
                                <Typography variant="caption" className="tabular-nums" sx={{ color: t.textSecondary }}>
                                  {formatCount(item.unitsSold)} sold · {formatINR(item.revenue)}
                                </Typography>
                              </Box>
                            </Box>

                            <StatusBadge
                              size="small"
                              variant={item.stock <= 0 ? 'order_now' : isLow ? 'order_soon' : 'enough_stock'}
                              label={`${formatCount(item.stock)} left`}
                            />
                          </Box>
                        );
                      })}
                    </Stack>
                  )}
                </CardContent>

                <Box
                  sx={{
                    px: { xs: 2.25, sm: 3 },
                    py: 1.5,
                    bgcolor: t.subtle,
                    borderTop: `1px solid ${t.border}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 1,
                  }}
                >
                  <Typography variant="caption" sx={{ color: t.textSecondary, fontWeight: 500 }}>
                    Want to see items customers buy together?
                  </Typography>
                  <Button
                    size="small"
                    variant="text"
                    endIcon={<ArrowForwardRounded sx={{ fontSize: 16 }} />}
                    onClick={() => navigate('/ai/recommendations')}
                    sx={{ color: t.secondary, fontWeight: 700 }}
                  >
                    Bought Together
                  </Button>
                </Box>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </AiPageShell>
  );
}
