import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Chip,
  CircularProgress,
  useTheme,
  alpha,
  Button,
  Divider,
  Alert,
  AlertTitle,
  LinearProgress,
  Tooltip,
  IconButton,
  Collapse,
  TextField,
  InputAdornment,
  ToggleButton,
  ToggleButtonGroup,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  CurrencyRupee,
  ShowChart,
  ExpandMore,
  ExpandLess,
  Refresh,
  InfoOutlined,
  WarningAmber,
  CheckCircle,
  AutoGraph,
  ScaleOutlined,
  Inventory2,
  CalendarMonth,
  ArrowUpward,
  ArrowDownward,
  Psychology,
  Timeline,
  Tune,
} from '@mui/icons-material';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as ReTooltip,
  Legend,
  CartesianGrid,
  ReferenceLine,
  ErrorBar,
} from 'recharts';
import AiHeader from '../../components/ai/AiHeader';
import { getRevenueForecast } from '../../services/revenueForecastService';
import toast from 'react-hot-toast';

// ─────────────────────────────────────────────────────────────────────────────
// Small Helpers
// ─────────────────────────────────────────────────────────────────────────────

function fmt(n) {
  if (n === null || n === undefined) return '—';
  return `₹${Number(n).toLocaleString('en-IN')}`;
}

function pct(n, showPlus = true) {
  if (n === null || n === undefined) return '—';
  const sign = n > 0 && showPlus ? '+' : '';
  return `${sign}${Number(n).toFixed(1)}%`;
}

function GrowthChip({ value, size = 'small' }) {
  if (value === null || value === undefined) return null;
  const positive = value >= 0;
  return (
    <Chip
      size={size}
      icon={positive ? <ArrowUpward style={{ fontSize: 13 }} /> : <ArrowDownward style={{ fontSize: 13 }} />}
      label={pct(value)}
      sx={{
        fontWeight: 700,
        bgcolor: alpha(positive ? '#10B981' : '#EF4444', 0.12),
        color: positive ? '#059669' : '#DC2626',
        border: `1px solid ${alpha(positive ? '#10B981' : '#EF4444', 0.3)}`,
        height: 24,
        fontSize: '0.75rem',
      }}
    />
  );
}

function KpiCard({ label, value, sub, icon, color, growth }) {
  const theme = useTheme();
  return (
    <Card
      sx={{
        height: '100%',
        border: `1px solid ${alpha(color, 0.2)}`,
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: `0 8px 20px ${alpha(color, 0.15)}`,
        },
      }}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ lineHeight: 1.3 }}>
            {label}
          </Typography>
          <Box
            sx={{
              width: 30,
              height: 30,
              borderRadius: 1.5,
              bgcolor: alpha(color, 0.12),
              color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 17,
              flexShrink: 0,
            }}
          >
            {icon}
          </Box>
        </Box>
        <Typography variant="h6" fontWeight={800} sx={{ fontSize: '1.1rem', mb: 0.5 }}>
          {value}
        </Typography>
        {sub && (
          <Typography variant="caption" color="text.secondary">
            {sub}
          </Typography>
        )}
        {growth !== undefined && <Box sx={{ mt: 0.5 }}><GrowthChip value={growth} /></Box>}
      </CardContent>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Recharts Custom Tooltip
// ─────────────────────────────────────────────────────────────────────────────

function CustomTooltip({ active, payload, label }) {
  const theme = useTheme();
  if (!active || !payload || payload.length === 0) return null;
  return (
    <Paper
      sx={{
        p: 1.5,
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 2,
        minWidth: 160,
      }}
    >
      <Typography variant="caption" fontWeight={700} sx={{ mb: 0.5, display: 'block' }}>
        {label}
      </Typography>
      {payload.map((entry, i) => (
        <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <Typography variant="caption" color="text.secondary">{entry.name}</Typography>
          <Typography variant="caption" fontWeight={700} sx={{ color: entry.color }}>
            {typeof entry.value === 'number' ? (entry.name?.includes('₹') || entry.name?.toLowerCase().includes('revenue') || entry.name?.toLowerCase().includes('bound') || entry.name?.toLowerCase().includes('projection')
              ? fmt(entry.value) : entry.value) : entry.value}
          </Typography>
        </Box>
      ))}
    </Paper>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Period Selector
// ─────────────────────────────────────────────────────────────────────────────

const PERIODS = [
  { value: '30d', label: '30 Days' },
  { value: '90d', label: '3 Months' },
  { value: '180d', label: '6 Months' },
  { value: '365d', label: '12 Months' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────────────────────────

export default function RevenueForecastPage() {
  const theme = useTheme();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState('365d');
  const [horizonMonths, setHorizonMonths] = useState(3);
  const [showInputs, setShowInputs] = useState(false);
  const [inputs, setInputs] = useState({
    expectedGrowthPercent: '',
    monthlyRevenueTarget: '',
    businessCapacity: '',
    expectedDemandChange: '',
    plannedDiscountPercent: '',
    expectedSellingDays: '',
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = { period, horizonMonths };
      // Add non-empty user inputs
      Object.entries(inputs).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) params[k] = Number(v);
      });
      const res = await getRevenueForecast(params);
      if (res.success) {
        setData(res.data);
      } else {
        toast.error('Failed to load forecast data');
      }
    } catch (err) {
      toast.error('Error loading revenue forecast');
    } finally {
      setLoading(false);
    }
  }, [period, horizonMonths, inputs]);

  useEffect(() => {
    fetchData();
  }, [period, horizonMonths]); // Only auto-refetch on period/horizon change

  const handleInputChange = (key) => (e) => {
    setInputs((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const handleApplyInputs = () => {
    fetchData();
  };

  // ── Derived state ───────────────────────────────────────────────────────
  const overview = data?.overview || {};
  const currentMonth = data?.currentMonth || {};
  const forecasts = data?.forecasts || [];
  const scaling = data?.scalingAnalysis || null;
  const chart = data?.historicalChart || [];
  const availability = data?.dataAvailability || {};
  const methodUsed = data?.methodUsed;
  const explanation = data?.forecastExplanation || '';

  const hasSufficientData = availability.isSufficient;

  // ── Color coding ─────────────────────────────────────────────────────────
  const METHOD_LABELS = {
    moving_average: 'Moving Average',
    linear_regression: 'Linear Regression',
    weighted_trend_with_seasonality: 'Weighted Trend + Seasonality',
  };
  const METHOD_COLORS = {
    moving_average: '#F59E0B',
    linear_regression: '#3B82F6',
    weighted_trend_with_seasonality: '#8B5CF6',
  };
  const methodColor = METHOD_COLORS[methodUsed] || '#6366F1';

  // Chart data — separate actual, current month, forecast zones
  const actualData = chart.filter((d) => d.type === 'actual');
  const currentData = chart.filter((d) => d.type === 'current');
  const forecastData = chart.filter((d) => d.type === 'forecast');

  // Combined chart data for the revenue trend
  const combinedChartData = [
    ...actualData.map((d) => ({ ...d, actualRevenue: d.revenue })),
    ...currentData.map((d) => ({
      ...d,
      currentRevenue: d.revenue,
      projectedRevenue: d.projected,
    })),
    ...forecastData.map((d) => ({
      ...d,
      forecastRevenue: d.revenue,
      lowerBound: d.lowerBound,
      upperBound: d.upperBound,
    })),
  ];

  return (
    <Box sx={{ pb: 5 }}>
      <AiHeader
        title="Expected Revenue & Business Growth"
        subtitle="Estimate future revenue, project month-end sales, and see recommended inventory scaling — based on your store's sales activity."
        paradigm="Expected Revenue"
      />

      {/* Period + Controls */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
          alignItems: 'center',
          mb: 3,
          p: 2,
          borderRadius: 2.5,
          border: `1px solid ${theme.palette.divider}`,
          bgcolor: theme.palette.background.paper,
        }}
      >
        <Box sx={{ flex: 1, minWidth: 200 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ display: 'block', mb: 0.5 }}>
            Historical Period
          </Typography>
          <ToggleButtonGroup
            value={period}
            exclusive
            onChange={(_, v) => v && setPeriod(v)}
            size="small"
          >
            {PERIODS.map((p) => (
              <ToggleButton key={p.value} value={p.value} sx={{ px: 1.5, fontSize: '0.8rem', fontWeight: 600 }}>
                {p.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>

        <Box>
          <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ display: 'block', mb: 0.5 }}>
            Forecast Horizon
          </Typography>
          <ToggleButtonGroup
            value={horizonMonths}
            exclusive
            onChange={(_, v) => v && setHorizonMonths(v)}
            size="small"
          >
            {[1, 2, 3].map((m) => (
              <ToggleButton key={m} value={m} sx={{ px: 1.5, fontSize: '0.8rem', fontWeight: 600 }}>
                {m} {m === 1 ? 'Month' : 'Months'}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Tune />}
            onClick={() => setShowInputs((v) => !v)}
            sx={{ fontSize: '0.8rem' }}
          >
            Adjust Inputs
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={loading ? <CircularProgress size={14} color="inherit" /> : <Refresh />}
            onClick={fetchData}
            disabled={loading}
            sx={{ fontSize: '0.8rem' }}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {/* Optional Input Panel */}
      <Collapse in={showInputs}>
        <Card sx={{ mb: 3, border: `1px solid ${alpha('#8B5CF6', 0.3)}` }}>
          <CardContent sx={{ p: 2.5 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.5 }}>
              ✦ Forecast Input Adjustments
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
              Override assumptions to improve forecast accuracy. Leave blank to use auto-detected values from your data.
            </Typography>
            <Grid container spacing={2}>
              {[
                { key: 'expectedGrowthPercent', label: 'Expected Growth %', placeholder: 'e.g. 10', adornment: '%' },
                { key: 'monthlyRevenueTarget', label: 'Monthly Revenue Target', placeholder: 'e.g. 150000', adornment: '₹' },
                { key: 'businessCapacity', label: 'Current Business Capacity/Month', placeholder: 'e.g. 100000', adornment: '₹' },
                { key: 'expectedDemandChange', label: 'Expected Demand Change %', placeholder: 'e.g. 15 or -5', adornment: '%' },
                { key: 'plannedDiscountPercent', label: 'Planned Discount %', placeholder: 'e.g. 5', adornment: '%' },
                { key: 'expectedSellingDays', label: 'Working Days This Month', placeholder: 'e.g. 26', adornment: 'days' },
              ].map(({ key, label, placeholder, adornment }) => (
                <Grid item xs={12} sm={6} md={4} key={key}>
                  <TextField
                    size="small"
                    fullWidth
                    label={label}
                    placeholder={placeholder}
                    type="number"
                    value={inputs[key]}
                    onChange={handleInputChange(key)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Typography variant="caption" color="text.secondary">{adornment}</Typography>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
              ))}
            </Grid>
            <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
              <Button variant="contained" size="small" onClick={handleApplyInputs} startIcon={<AutoGraph />}>
                Apply & Recalculate
              </Button>
              <Button
                variant="text"
                size="small"
                onClick={() => {
                  setInputs({ expectedGrowthPercent: '', monthlyRevenueTarget: '', businessCapacity: '', expectedDemandChange: '', plannedDiscountPercent: '', expectedSellingDays: '' });
                }}
              >
                Reset
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Collapse>

      {/* Loading */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress size={48} sx={{ color: '#8B5CF6', mb: 2 }} />
            <Typography variant="body2" color="text.secondary">Analyzing revenue data and computing forecast...</Typography>
          </Box>
        </Box>
      )}

      {!loading && data && (
        <>
          {/* Data Availability Banner */}
          {!hasSufficientData && (
            <Alert
              severity="warning"
              icon={<WarningAmber />}
              sx={{ mb: 3, borderRadius: 2 }}
            >
              <AlertTitle sx={{ fontWeight: 700 }}>Limited Historical Data</AlertTitle>
              {explanation || 'At least 2 complete months of sales history are needed for reliable forecasting. Keep billing — forecasts will improve automatically.'}
            </Alert>
          )}

          {/* Method Badge */}
          {hasSufficientData && (
            <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Chip
                size="small"
                icon={<Psychology sx={{ fontSize: 14 }} />}
                label="Smart Analysis: Sales History Trend"
                sx={{
                  fontWeight: 600,
                  fontSize: '0.72rem',
                  bgcolor: alpha(methodColor, 0.1),
                  color: methodColor,
                  border: `1px solid ${alpha(methodColor, 0.3)}`,
                }}
              />
              <Chip
                size="small"
                label={`${availability.completePastMonths} months of sales recorded`}
                sx={{ fontWeight: 600, fontSize: '0.72rem' }}
              />
              <Chip
                size="small"
                label={`${availability.totalDailyDataPoints} active business days`}
                sx={{ fontWeight: 600, fontSize: '0.72rem' }}
              />
            </Box>
          )}

          {/* ── Section 1: Revenue Overview KPIs ── */}
          <Typography variant="h6" fontWeight={700} sx={{ mb: 1.5 }}>
            Revenue Overview
          </Typography>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={6} sm={4} md={2}>
              <KpiCard
                label="Total Revenue (All Time)"
                value={fmt(overview.totalRevenueAllTime)}
                icon={<CurrencyRupee sx={{ fontSize: 18 }} />}
                color="#8B5CF6"
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <KpiCard
                label="Last Month Revenue"
                value={fmt(overview.lastMonthRevenue)}
                icon={<ShowChart sx={{ fontSize: 18 }} />}
                color="#3B82F6"
                growth={overview.monthOverMonthGrowth}
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <KpiCard
                label="Month-over-Month Growth"
                value={pct(overview.monthOverMonthGrowth)}
                sub="vs previous month"
                icon={overview.monthOverMonthGrowth >= 0 ? <TrendingUp sx={{ fontSize: 18 }} /> : <TrendingDown sx={{ fontSize: 18 }} />}
                color={overview.monthOverMonthGrowth >= 0 ? '#10B981' : '#EF4444'}
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <KpiCard
                label="Avg Daily Revenue"
                value={fmt(overview.avgDailyRevenue)}
                sub="last 30 days"
                icon={<Timeline sx={{ fontSize: 18 }} />}
                color="#F59E0B"
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <KpiCard
                label="Revenue This Month (So Far)"
                value={fmt(currentMonth.revenueToDate)}
                sub={`${currentMonth.daysCompleted} / ${currentMonth.totalDays} days`}
                icon={<CalendarMonth sx={{ fontSize: 18 }} />}
                color="#06B6D4"
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <KpiCard
                label="Projected Month-End"
                value={currentMonth.projectedMonthEnd ? fmt(currentMonth.projectedMonthEnd) : '—'}
                sub={`${currentMonth.daysRemaining} days left`}
                icon={<AutoGraph sx={{ fontSize: 18 }} />}
                color="#EC4899"
              />
            </Grid>
          </Grid>

          {/* ── Section 2: Revenue Trend Chart ── */}
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                <Box>
                  <Typography variant="h6" fontWeight={700}>Monthly Revenue Trend & Forecast</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Actual revenue (solid) + current month + predicted months (dashed). Shaded area shows confidence range.
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Chip size="small" label="Actual" sx={{ bgcolor: alpha('#3B82F6', 0.12), color: '#3B82F6', fontWeight: 600, fontSize: '0.72rem' }} />
                  <Chip size="small" label="Current Month" sx={{ bgcolor: alpha('#F59E0B', 0.12), color: '#B45309', fontWeight: 600, fontSize: '0.72rem' }} />
                  <Chip size="small" label="Forecast" sx={{ bgcolor: alpha('#8B5CF6', 0.12), color: '#7C3AED', fontWeight: 600, fontSize: '0.72rem' }} />
                </Box>
              </Box>

              <Box sx={{ width: '100%', height: 320 }}>
                <ResponsiveContainer>
                  <AreaChart data={combinedChartData} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`}
                    />
                    <ReTooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />

                    {/* Actual revenue */}
                    <Area
                      type="monotone"
                      dataKey="actualRevenue"
                      name="Actual Revenue (₹)"
                      stroke="#3B82F6"
                      strokeWidth={2}
                      fill="url(#colorActual)"
                      connectNulls
                    />
                    {/* Current month */}
                    <Area
                      type="monotone"
                      dataKey="currentRevenue"
                      name="Current Month (₹)"
                      stroke="#F59E0B"
                      strokeWidth={2}
                      strokeDasharray="5 3"
                      fill="none"
                      connectNulls
                      dot={{ r: 5, fill: '#F59E0B' }}
                    />
                    {/* Forecast */}
                    <Area
                      type="monotone"
                      dataKey="forecastRevenue"
                      name="Forecast Revenue (₹)"
                      stroke="#8B5CF6"
                      strokeWidth={2.5}
                      strokeDasharray="8 4"
                      fill="url(#colorForecast)"
                      connectNulls
                    />
                    {/* Confidence bounds */}
                    <Area
                      type="monotone"
                      dataKey="upperBound"
                      name="Upper Bound (₹)"
                      stroke="transparent"
                      fill={alpha('#8B5CF6', 0.08)}
                      connectNulls
                    />
                    <Area
                      type="monotone"
                      dataKey="lowerBound"
                      name="Lower Bound (₹)"
                      stroke="transparent"
                      fill={alpha('#8B5CF6', 0.08)}
                      connectNulls
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>

          {/* ── Section 3: Current Month Projection ── */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={5}>
              <Card sx={{ height: '100%', border: `1px solid ${alpha('#F59E0B', 0.3)}` }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <CalendarMonth sx={{ color: '#F59E0B' }} />
                    <Typography variant="h6" fontWeight={700}>
                      Current Month Projection
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                    {currentMonth.label}
                  </Typography>

                  {/* Progress bar */}
                  <Box sx={{ mb: 2.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="caption" fontWeight={600}>Month Progress</Typography>
                      <Typography variant="caption" fontWeight={700} color="primary">
                        {currentMonth.daysCompleted}/{currentMonth.totalDays} days
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={currentMonth.totalDays > 0 ? (currentMonth.daysCompleted / currentMonth.totalDays) * 100 : 0}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                  </Box>

                  {/* Revenue progress vs target */}
                  {currentMonth.target && (
                    <Box sx={{ mb: 2.5 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="caption" fontWeight={600}>Revenue vs Target</Typography>
                        <Typography variant="caption" fontWeight={700} color="success.main">
                          {currentMonth.target > 0 ? Math.round((currentMonth.revenueToDate / currentMonth.target) * 100) : 0}%
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={currentMonth.target > 0 ? Math.min(100, (currentMonth.revenueToDate / currentMonth.target) * 100) : 0}
                        color="success"
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>
                  )}

                  <Divider sx={{ my: 1.5 }} />

                  {/* Projection details */}
                  {[
                    { label: 'Revenue So Far', value: fmt(currentMonth.revenueToDate) },
                    { label: 'Avg Daily Revenue', value: fmt(currentMonth.avgDailyRevenue) + '/day' },
                    { label: 'Days Remaining', value: `${currentMonth.daysRemaining} days` },
                    { label: 'Projected Month-End', value: fmt(currentMonth.projectedMonthEnd), highlight: true },
                    ...(currentMonth.requiredDailyRevenue !== null && currentMonth.requiredDailyRevenue !== undefined
                      ? [{ label: 'Required Daily (to hit target)', value: fmt(currentMonth.requiredDailyRevenue) + '/day', warn: true }]
                      : []),
                  ].map(({ label, value, highlight, warn }) => (
                    <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.6 }}>
                      <Typography variant="caption" color="text.secondary">{label}</Typography>
                      <Typography
                        variant="caption"
                        fontWeight={highlight ? 800 : 600}
                        sx={{ color: highlight ? '#8B5CF6' : warn ? '#EF4444' : 'text.primary' }}
                      >
                        {value}
                      </Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>

            {/* ── Section 4: Forecast Cards ── */}
            <Grid item xs={12} md={7}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 1.5 }}>
                Revenue Forecast
              </Typography>
              <Grid container spacing={2}>
                {forecasts.map((forecast, idx) => (
                  <Grid item xs={12} sm={4} key={idx}>
                    <Card
                      sx={{
                        border: `1px solid ${alpha('#8B5CF6', 0.25)}`,
                        background: theme.palette.mode === 'dark'
                          ? `linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(59,130,246,0.05) 100%)`
                          : `linear-gradient(135deg, rgba(139,92,246,0.04) 0%, rgba(59,130,246,0.03) 100%)`,
                      }}
                    >
                      <CardContent sx={{ p: 2 }}>
                        <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 0.5 }}>
                          {idx === 0 ? 'Next Month' : idx === 1 ? 'In 2 Months' : 'In 3 Months'}
                        </Typography>
                        <Typography variant="body2" fontWeight={600} color="text.secondary" sx={{ mb: 1.5 }}>
                          {forecast.label}
                        </Typography>

                        {forecast.predictedRevenue !== null ? (
                          <>
                            <Typography variant="h5" fontWeight={800} sx={{ color: '#8B5CF6', mb: 0.5 }}>
                              {fmt(forecast.predictedRevenue)}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 0.5, mb: 1 }}>
                              <GrowthChip value={forecast.growthVsPrevious} />
                            </Box>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                              Range: {fmt(forecast.lowerBound)} – {fmt(forecast.upperBound)}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <Typography variant="caption" color="text.secondary">Confidence:</Typography>
                              <Chip
                                size="small"
                                label={`${forecast.confidence}%`}
                                sx={{
                                  height: 18,
                                  fontSize: '0.68rem',
                                  fontWeight: 700,
                                  bgcolor: alpha(forecast.confidence >= 70 ? '#10B981' : '#F59E0B', 0.12),
                                  color: forecast.confidence >= 70 ? '#059669' : '#B45309',
                                }}
                              />
                            </Box>
                          </>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            Insufficient data
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              {/* Forecast Bar Chart */}
              {forecasts.some((f) => f.predictedRevenue !== null) && (
                <Box sx={{ mt: 2, height: 200 }}>
                  <ResponsiveContainer>
                    <BarChart
                      data={[
                        ...(overview.lastMonthRevenue ? [{ label: 'Last Month', revenue: overview.lastMonthRevenue, type: 'actual' }] : []),
                        ...(currentMonth.revenueToDate ? [{ label: 'This Month*', revenue: currentMonth.projectedMonthEnd || currentMonth.revenueToDate, type: 'current' }] : []),
                        ...forecasts.filter(f => f.predictedRevenue !== null).map((f) => ({
                          label: f.label,
                          revenue: f.predictedRevenue,
                          lowerBound: f.lowerBound,
                          upperBound: f.upperBound,
                          type: 'forecast',
                        })),
                      ]}
                      margin={{ top: 5, right: 10, left: 5, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" opacity={0.12} />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
                      <ReTooltip content={<CustomTooltip />} />
                      <Bar
                        dataKey="revenue"
                        name="Revenue (₹)"
                        radius={[5, 5, 0, 0]}
                        fill="#8B5CF6"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </Grid>
          </Grid>

          {/* ── Section 5: AI Explanation ── */}
          {explanation && (
            <Alert
              severity="info"
              icon={<Psychology />}
              sx={{ mb: 3, borderRadius: 2, border: `1px solid ${alpha('#3B82F6', 0.3)}` }}
            >
              <AlertTitle sx={{ fontWeight: 700 }}>What This Means for Your Shop</AlertTitle>
              {explanation}
            </Alert>
          )}

          {/* ── Section 6: Scaling Analysis ── */}
          {scaling && (
            <>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                <ScaleOutlined sx={{ color: '#8B5CF6' }} /> Scaling Analysis
              </Typography>
              <Grid container spacing={3} sx={{ mb: 3 }}>
                {/* Scaling KPI Card */}
                <Grid item xs={12} md={4}>
                  <Card
                    sx={{
                      height: '100%',
                      border: `1px solid ${alpha(scaling.scalingPercent > 20 ? '#EF4444' : scaling.scalingPercent > 10 ? '#F59E0B' : '#10B981', 0.3)}`,
                    }}
                  >
                    <CardContent sx={{ p: 2.5 }}>
                      <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2 }}>
                        Scaling Required
                      </Typography>
                      {[
                        { label: 'Current Performance', value: fmt(scaling.currentCapacity) },
                        { label: 'Predicted Revenue', value: fmt(scaling.predictedRevenue), highlight: true },
                        { label: 'Growth Required', value: pct(scaling.scalingPercent) },
                        { label: 'Additional Capacity', value: fmt(scaling.additionalCapacityNeeded) },
                        { label: 'Recommended Scaling', value: pct(scaling.scalingPercent), bold: true },
                      ].map(({ label, value, highlight, bold }) => (
                        <Box
                          key={label}
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            py: 0.7,
                            borderBottom: `1px solid ${theme.palette.divider}`,
                            '&:last-child': { borderBottom: 'none' },
                          }}
                        >
                          <Typography variant="caption" color="text.secondary">{label}</Typography>
                          <Typography
                            variant="caption"
                            fontWeight={bold ? 800 : 600}
                            sx={{ color: highlight ? '#8B5CF6' : bold ? '#EF4444' : 'text.primary' }}
                          >
                            {value}
                          </Typography>
                        </Box>
                      ))}

                      {/* Scaling meter */}
                      <Box sx={{ mt: 2 }}>
                        <LinearProgress
                          variant="determinate"
                          value={Math.min(100, scaling.scalingPercent)}
                          color={scaling.scalingPercent > 30 ? 'error' : scaling.scalingPercent > 15 ? 'warning' : 'success'}
                          sx={{ height: 8, borderRadius: 4 }}
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                          Scaling urgency: {scaling.scalingPercent > 30 ? 'High' : scaling.scalingPercent > 15 ? 'Medium' : 'Low'}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Inventory Scaling */}
                <Grid item xs={12} md={4}>
                  <Card sx={{ height: '100%', border: `1px solid ${alpha('#06B6D4', 0.3)}` }}>
                    <CardContent sx={{ p: 2.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <Inventory2 sx={{ color: '#06B6D4', fontSize: 20 }} />
                        <Typography variant="subtitle2" fontWeight={700}>Inventory Scaling</Typography>
                      </Box>
                      {[
                        { label: 'Current Total Stock', value: `${scaling.totalCurrentStock.toLocaleString()} units` },
                        { label: 'Required Stock', value: `${scaling.requiredStock.toLocaleString()} units`, highlight: true },
                        { label: 'Additional Stock Needed', value: `${scaling.stockShortage.toLocaleString()} units`, warn: scaling.stockShortage > 0 },
                        { label: 'Demand Growth Factor', value: `×${scaling.demandGrowthFactor}` },
                      ].map(({ label, value, highlight, warn }) => (
                        <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.7, borderBottom: `1px solid ${theme.palette.divider}`, '&:last-child': { borderBottom: 'none' } }}>
                          <Typography variant="caption" color="text.secondary">{label}</Typography>
                          <Typography variant="caption" fontWeight={700} sx={{ color: warn ? '#EF4444' : highlight ? '#06B6D4' : 'text.primary' }}>
                            {value}
                          </Typography>
                        </Box>
                      ))}
                    </CardContent>
                  </Card>
                </Grid>

                {/* Order Capacity */}
                <Grid item xs={12} md={4}>
                  <Card sx={{ height: '100%', border: `1px solid ${alpha('#10B981', 0.3)}` }}>
                    <CardContent sx={{ p: 2.5 }}>
                      <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2 }}>Sales Capacity</Typography>
                      {[
                        { label: 'Current Daily Orders', value: `~${scaling.currentDailyOrders} orders/day` },
                        { label: 'Predicted Daily Orders', value: `~${scaling.predictedDailyOrders} orders/day`, highlight: true },
                        { label: 'Additional Daily Orders', value: `+${Math.max(0, scaling.predictedDailyOrders - scaling.currentDailyOrders)} orders/day`, warn: scaling.predictedDailyOrders > scaling.currentDailyOrders },
                        { label: 'Monthly Orders Predicted', value: `~${scaling.predictedOrders} orders` },
                      ].map(({ label, value, highlight, warn }) => (
                        <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.7, borderBottom: `1px solid ${theme.palette.divider}`, '&:last-child': { borderBottom: 'none' } }}>
                          <Typography variant="caption" color="text.secondary">{label}</Typography>
                          <Typography variant="caption" fontWeight={700} sx={{ color: highlight ? '#10B981' : warn ? '#F59E0B' : 'text.primary' }}>
                            {value}
                          </Typography>
                        </Box>
                      ))}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              {/* Scaling explanation */}
              <Alert
                severity={scaling.scalingPercent > 30 ? 'error' : scaling.scalingPercent > 15 ? 'warning' : 'success'}
                sx={{ mb: 3, borderRadius: 2 }}
              >
                <AlertTitle sx={{ fontWeight: 700 }}>
                  {scaling.scalingPercent > 30 ? '⚠️ Significant Scaling Required' : scaling.scalingPercent > 15 ? '📈 Moderate Scaling Recommended' : '✅ Current Capacity Looks Sufficient'}
                </AlertTitle>
                {scaling.explanation}
              </Alert>

              {/* Inventory Recommendations Table */}
              {scaling.inventoryRecommendations?.length > 0 && (
                <>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                    Top Inventory Recommendations
                  </Typography>
                  <TableContainer component={Paper} sx={{ mb: 3, borderRadius: 2 }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 700 }}>Product</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Current Stock</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Required</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Shortage</TableCell>
                          <TableCell align="center" sx={{ fontWeight: 700 }}>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {scaling.inventoryRecommendations.map((item) => (
                          <TableRow key={item.productId} hover>
                            <TableCell sx={{ fontWeight: 600, fontSize: '0.82rem' }}>{item.name}</TableCell>
                            <TableCell sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>{item.category}</TableCell>
                            <TableCell align="right" sx={{ fontSize: '0.82rem' }}>{item.currentStock}</TableCell>
                            <TableCell align="right" sx={{ fontSize: '0.82rem' }}>{item.requiredStock}</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700, color: item.shortage > 0 ? '#EF4444' : '#10B981', fontSize: '0.82rem' }}>
                              {item.shortage > 0 ? `+${item.shortage}` : '—'}
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                size="small"
                                label={item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                                color={item.status === 'shortage' ? 'error' : item.status === 'surplus' ? 'warning' : 'success'}
                                sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </>
              )}
            </>
          )}

          {/* ── Section 7: Growth Rate Chart ── */}
          {data.monthlyBuckets?.length >= 3 && (
            <Card sx={{ mb: 3 }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>Monthly Revenue Bar Chart</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                  Each bar shows total revenue for the month from your actual bills.
                </Typography>
                <Box sx={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer>
                    <BarChart data={data.monthlyBuckets} margin={{ top: 5, right: 10, left: 5, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.12} />
                      <XAxis dataKey="key" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
                      <ReTooltip
                        formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']}
                        labelFormatter={(l) => `Month: ${l}`}
                        contentStyle={{
                          backgroundColor: theme.palette.background.paper,
                          borderRadius: 8,
                          border: `1px solid ${theme.palette.divider}`,
                        }}
                      />
                      <Bar dataKey="revenue" name="Revenue (₹)" fill="#3B82F6" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          )}

          {/* Footer note */}
          <Box sx={{ p: 2, borderRadius: 2, bgcolor: alpha(theme.palette.info.main, 0.06), border: `1px solid ${alpha(theme.palette.info.main, 0.15)}` }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <InfoOutlined sx={{ fontSize: 14 }} />
              Forecasts are estimated from your store's sales activity. Actual sales may vary depending on local demand and promotions.
            </Typography>
          </Box>
        </>
      )}
    </Box>
  );
}
