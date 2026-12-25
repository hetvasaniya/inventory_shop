import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  CalendarTodayRounded,
  CheckRounded,
  ContentCopyRounded,
  ErrorOutlineRounded,
  GppBadRounded,
  LockOutlined,
  PersonOutlineRounded,
  PrintRounded,
  ReceiptLongRounded,
  RefreshRounded,
  StorefrontRounded,
  VerifiedUserRounded,
} from '@mui/icons-material';
import { FONT_BODY, FONT_HEADING, FONT_MONO } from '../theme/tokens';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatCurrency = (value) => {
  const num = Number(value);
  return `₹${currencyFormatter.format(Number.isFinite(num) ? num : 0)}`;
};

const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatShopLocation = (location) => {
  if (!location || typeof location !== 'object') return '';
  return [location.address, location.city, location.state, location.pincode]
    .filter((part) => typeof part === 'string' && part.trim().length > 0)
    .join(', ');
};

const formatPaymentMethod = (method) => {
  if (!method) return '—';
  const map = {
    cash: 'Cash',
    upi: 'UPI / QR',
    qr: 'QR Payment',
    card: 'Card',
    split: 'Split Payment',
  };
  return map[String(method).toLowerCase()] || String(method).toUpperCase();
};

const getStatusMeta = (status, isDark) => {
  if (status === 'verified') {
    return {
      badgeText: 'Verified',
      headline: 'Authentic BizGrow Invoice',
      description:
        'This invoice was issued through BizGrow and passed cryptographic HMAC-SHA256 integrity verification. Its amounts and items have not been altered.',
      bg: isDark ? 'rgba(36, 76, 58, 0.35)' : '#DCFCE7',
      border: isDark ? 'rgba(134, 239, 172, 0.35)' : '#86EFAC',
      text: isDark ? '#BBF7D0' : '#166534',
      pillBg: '#166534',
      pillText: '#FFFFFF',
      Icon: VerifiedUserRounded,
    };
  }

  if (status === 'failed') {
    return {
      badgeText: 'Failed',
      headline: 'Verification Failed — Integrity Mismatch',
      description:
        'The cryptographic signature for this invoice does not match the recorded invoice details. Do not rely on these details without confirming directly with the seller.',
      bg: isDark ? 'rgba(159, 18, 57, 0.28)' : '#FFE4E6',
      border: isDark ? 'rgba(253, 164, 175, 0.35)' : '#FDA4AF',
      text: isDark ? '#FECDD3' : '#9F1239',
      pillBg: '#9F1239',
      pillText: '#FFFFFF',
      Icon: GppBadRounded,
    };
  }

  return {
    badgeText: 'Invalid',
    headline: 'Invalid or Unknown Verification Link',
    description:
      'We could not find a BizGrow invoice matching this verification ID, or the link is incomplete.',
    bg: isDark ? 'rgba(235, 203, 130, 0.16)' : '#FEF3C7',
    border: isDark ? 'rgba(235, 203, 130, 0.35)' : '#FCD34D',
    text: isDark ? '#FDE68A' : '#92400E',
    pillBg: '#92400E',
    pillText: '#FFFFFF',
    Icon: ErrorOutlineRounded,
  };
};

const VerifyInvoicePage = () => {
  const { verificationId = '' } = useParams();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [loading, setLoading] = useState(true);
  const [networkError, setNetworkError] = useState('');
  const [result, setResult] = useState({
    status: 'invalid',
    verified: false,
    message: '',
    verificationId: verificationId || '',
    data: null,
  });
  const [copied, setCopied] = useState(false);

  const apiBaseUrl = useMemo(() => {
    const raw = import.meta.env.VITE_API_URL || '/api';
    return String(raw).replace(/\/$/, '');
  }, []);

  const fetchVerification = useCallback(async () => {
    const trimmedId = String(verificationId || '').trim();
    if (!trimmedId) {
      setLoading(false);
      setNetworkError('');
      setResult({
        status: 'invalid',
        verified: false,
        message: 'No verification ID was provided in the URL.',
        verificationId: '',
        data: null,
      });
      return;
    }

    setLoading(true);
    setNetworkError('');

    try {
      const response = await axios.get(
        `${apiBaseUrl}/bills/verify/${encodeURIComponent(trimmedId)}`,
        { timeout: 15000 }
      );
      const payload = response.data || {};
      setResult({
        status: payload.status || (payload.verified ? 'verified' : 'failed'),
        verified: Boolean(payload.verified),
        message: payload.message || '',
        verificationId: payload.verificationId || trimmedId,
        data: payload.data || null,
      });
    } catch (err) {
      const statusCode = err?.response?.status;
      const payload = err?.response?.data;

      if (statusCode === 404 || statusCode === 400 || payload?.status === 'invalid') {
        setResult({
          status: 'invalid',
          verified: false,
          message:
            payload?.message ||
            'No matching invoice was found for this verification ID.',
          verificationId: trimmedId,
          data: null,
        });
      } else {
        setNetworkError(
          payload?.message ||
            'Unable to reach the BizGrow verification server right now. Please try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl, verificationId]);

  useEffect(() => {
    fetchVerification();
  }, [fetchVerification]);

  const handleCopyId = async () => {
    const idToCopy = result.data?.verificationId || result.verificationId || verificationId;
    if (!idToCopy || !navigator?.clipboard) return;
    try {
      await navigator.clipboard.writeText(idToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access may be blocked in restricted browser contexts
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const palette = {
    pageBg: isDark ? '#141916' : '#F7F4EA',
    cardBg: isDark ? '#1C231F' : '#FFFFFF',
    subtleBg: isDark ? '#232C27' : '#FAF8F2',
    border: isDark ? '#2B352F' : '#E9E4D9',
    brand: isDark ? '#7BC4A0' : '#244C3A',
    brandSolid: '#244C3A',
    text: isDark ? '#F3F5F2' : '#282D2A',
    muted: isDark ? '#A3ACA5' : '#777B72',
  };

  const invoice = result.data;
  const statusMeta = getStatusMeta(result.status, isDark);
  const StatusIcon = statusMeta.Icon;
  const displayVerificationId =
    invoice?.verificationId || result.verificationId || verificationId || '—';
  const shopLocation = formatShopLocation(invoice?.shop?.location);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: palette.pageBg,
        color: palette.text,
        fontFamily: FONT_BODY,
        py: { xs: 2.5, sm: 4, md: 5 },
        px: { xs: 1.5, sm: 2.5 },
        overflowX: 'hidden',
        '@media print': {
          bgcolor: '#FFFFFF',
          py: 0,
          px: 0,
        },
      }}
    >
      <Container maxWidth="md" disableGutters={isMobile}>
        {/* Top Brand Header */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1.5}
          sx={{ mb: 2.5 }}
        >
          <Stack direction="row" alignItems="center" spacing={1.25}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: palette.brandSolid,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(36, 76, 58, 0.2)',
                flexShrink: 0,
              }}
            >
              <ReceiptLongRounded fontSize="small" />
            </Box>
            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontFamily: FONT_HEADING,
                  fontWeight: 700,
                  lineHeight: 1.15,
                  color: palette.text,
                }}
              >
                BizGrow Invoice Verification
              </Typography>
              <Typography variant="caption" sx={{ color: palette.muted, display: 'block' }}>
                Public authenticity &amp; integrity check
              </Typography>
            </Box>
          </Stack>

          <Chip
            icon={<LockOutlined sx={{ fontSize: 15 }} />}
            label="Read-Only"
            size="small"
            variant="outlined"
            sx={{
              borderColor: palette.border,
              bgcolor: palette.cardBg,
              color: palette.muted,
              fontWeight: 600,
              '@media print': { display: 'none' },
            }}
          />
        </Stack>

        {/* Loading State */}
        {loading && (
          <Paper
            elevation={0}
            sx={{
              p: { xs: 4, sm: 6 },
              borderRadius: 3,
              bgcolor: palette.cardBg,
              border: `1px solid ${palette.border}`,
              textAlign: 'center',
            }}
          >
            <CircularProgress size={36} sx={{ color: palette.brandSolid, mb: 2 }} />
            <Typography
              variant="h6"
              sx={{ fontFamily: FONT_HEADING, fontWeight: 600, mb: 0.75 }}
            >
              Verifying invoice authenticity...
            </Typography>
            <Typography variant="body2" sx={{ color: palette.muted }}>
              Checking server-side records and verifying the cryptographic signature.
            </Typography>
          </Paper>
        )}

        {/* Network / Server Error State */}
        {!loading && networkError && (
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, sm: 5 },
              borderRadius: 3,
              bgcolor: palette.cardBg,
              border: `1px solid ${palette.border}`,
            }}
          >
            <Alert severity="error" sx={{ mb: 2.5 }}>
              {networkError}
            </Alert>
            <Stack direction="row" justifyContent="flex-end">
              <Button
                variant="contained"
                startIcon={<RefreshRounded />}
                onClick={fetchVerification}
                sx={{
                  bgcolor: palette.brandSolid,
                  '&:hover': { bgcolor: '#1B3A2C' },
                  textTransform: 'none',
                  fontWeight: 600,
                }}
              >
                Try Again
              </Button>
            </Stack>
          </Paper>
        )}

        {/* Verification Result */}
        {!loading && !networkError && (
          <Stack spacing={2.5}>
            {/* Status Banner Card */}
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.25, sm: 3 },
                borderRadius: 3,
                bgcolor: statusMeta.bg,
                border: `1px solid ${statusMeta.border}`,
                color: statusMeta.text,
              }}
            >
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                justifyContent="space-between"
              >
                <Stack direction="row" spacing={1.75} alignItems="flex-start">
                  <StatusIcon sx={{ fontSize: 32, mt: 0.25, flexShrink: 0 }} />
                  <Box>
                    <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>
                      <Chip
                        label={statusMeta.badgeText}
                        size="small"
                        sx={{
                          bgcolor: statusMeta.pillBg,
                          color: statusMeta.pillText,
                          fontWeight: 700,
                          fontSize: '0.75rem',
                          height: 24,
                        }}
                      />
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontFamily: FONT_HEADING,
                          fontWeight: 700,
                          color: statusMeta.text,
                        }}
                      >
                        {statusMeta.headline}
                      </Typography>
                    </Stack>
                    <Typography
                      variant="body2"
                      sx={{ mt: 0.75, color: statusMeta.text, opacity: 0.92, lineHeight: 1.55 }}
                    >
                      {result.message || statusMeta.description}
                    </Typography>
                  </Box>
                </Stack>

                {invoice && (
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<PrintRounded />}
                    onClick={handlePrint}
                    sx={{
                      flexShrink: 0,
                      borderColor: statusMeta.text,
                      color: statusMeta.text,
                      textTransform: 'none',
                      fontWeight: 600,
                      '&:hover': {
                        borderColor: statusMeta.text,
                        bgcolor: 'rgba(0,0,0,0.04)',
                      },
                      '@media print': { display: 'none' },
                    }}
                  >
                    Print
                  </Button>
                )}
              </Stack>
            </Paper>

            {/* Verification ID Strip (always visible for transparency) */}
            <Paper
              elevation={0}
              sx={{
                px: { xs: 2, sm: 2.75 },
                py: 1.5,
                borderRadius: 2.5,
                bgcolor: palette.cardBg,
                border: `1px solid ${palette.border}`,
              }}
            >
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                justifyContent="space-between"
                spacing={1}
              >
                <Box sx={{ minWidth: 0, width: '100%' }}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: palette.muted,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      fontWeight: 600,
                      display: 'block',
                    }}
                  >
                    Unique Verification ID
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: FONT_MONO,
                      fontWeight: 600,
                      color: palette.text,
                      wordBreak: 'break-all',
                    }}
                  >
                    {displayVerificationId}
                  </Typography>
                </Box>

                {displayVerificationId !== '—' && (
                  <Tooltip title={copied ? 'Copied!' : 'Copy verification ID'}>
                    <IconButton
                      size="small"
                      onClick={handleCopyId}
                      aria-label="Copy verification ID"
                      sx={{
                        border: `1px solid ${palette.border}`,
                        borderRadius: 1.5,
                        color: copied ? palette.brand : palette.muted,
                        alignSelf: { xs: 'flex-end', sm: 'center' },
                        '@media print': { display: 'none' },
                      }}
                    >
                      {copied ? <CheckRounded fontSize="small" /> : <ContentCopyRounded fontSize="small" />}
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>
            </Paper>

            {/* Full Read-Only Invoice Card (rendered for Verified and Failed records with data) */}
            {invoice && (
              <Paper
                elevation={0}
                sx={{
                  borderRadius: 3,
                  bgcolor: palette.cardBg,
                  border: `1px solid ${palette.border}`,
                  overflow: 'hidden',
                  boxShadow: isDark
                    ? '0 10px 30px rgba(0,0,0,0.35)'
                    : '0 10px 30px rgba(40, 45, 42, 0.05)',
                }}
              >
                {/* Shop & Invoice Metadata Header */}
                <Box sx={{ p: { xs: 2.25, sm: 3.25 }, bgcolor: palette.subtleBg }}>
                  <Grid container spacing={2.25} alignItems="flex-start">
                    <Grid item xs={12} sm={7}>
                      <Stack direction="row" spacing={1.25} alignItems="flex-start">
                        <StorefrontRounded
                          sx={{ color: palette.brand, mt: 0.25, flexShrink: 0 }}
                        />
                        <Box>
                          <Typography
                            variant="overline"
                            sx={{
                              color: palette.muted,
                              fontWeight: 700,
                              letterSpacing: '0.07em',
                              lineHeight: 1.2,
                              display: 'block',
                            }}
                          >
                            Issued By
                          </Typography>
                          <Typography
                            variant="h5"
                            sx={{
                              fontFamily: FONT_HEADING,
                              fontWeight: 700,
                              color: palette.text,
                              mt: 0.25,
                            }}
                          >
                            {invoice.shop?.shopName || 'BizGrow Merchant'}
                          </Typography>
                          {shopLocation && (
                            <Typography variant="body2" sx={{ color: palette.muted, mt: 0.35 }}>
                              {shopLocation}
                            </Typography>
                          )}
                          {invoice.shop?.gstin && (
                            <Typography
                              variant="caption"
                              sx={{
                                display: 'inline-block',
                                mt: 0.5,
                                fontFamily: FONT_MONO,
                                color: palette.muted,
                                bgcolor: palette.cardBg,
                                border: `1px solid ${palette.border}`,
                                px: 1,
                                py: 0.25,
                                borderRadius: 1,
                              }}
                            >
                              GSTIN: {invoice.shop.gstin}
                            </Typography>
                          )}
                        </Box>
                      </Stack>
                    </Grid>

                    <Grid item xs={12} sm={5}>
                      <Stack
                        spacing={1}
                        sx={{
                          textAlign: { xs: 'left', sm: 'right' },
                          alignItems: { xs: 'flex-start', sm: 'flex-end' },
                        }}
                      >
                        <Box>
                          <Typography
                            variant="overline"
                            sx={{
                              color: palette.muted,
                              fontWeight: 700,
                              letterSpacing: '0.07em',
                              lineHeight: 1.2,
                              display: 'block',
                            }}
                          >
                            Invoice Number
                          </Typography>
                          <Typography
                            variant="h6"
                            sx={{
                              fontFamily: FONT_MONO,
                              fontWeight: 700,
                              color: palette.brand,
                            }}
                          >
                            #{invoice.billNumber}
                          </Typography>
                        </Box>

                        <Stack
                          direction="row"
                          spacing={0.75}
                          alignItems="center"
                          sx={{ color: palette.muted }}
                        >
                          <CalendarTodayRounded sx={{ fontSize: 15 }} />
                          <Typography variant="body2">
                            {formatDateTime(invoice.invoiceDate)}
                          </Typography>
                        </Stack>
                      </Stack>
                    </Grid>
                  </Grid>
                </Box>

                <Divider sx={{ borderColor: palette.border }} />

                {/* Customer & Payment Overview (Customer PII protected) */}
                <Box sx={{ px: { xs: 2.25, sm: 3.25 }, py: 2 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <PersonOutlineRounded sx={{ color: palette.muted, fontSize: 20 }} />
                        <Box>
                          <Typography variant="caption" sx={{ color: palette.muted, display: 'block' }}>
                            Customer Name
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            {invoice.customerName || 'Walk-in Customer'}
                          </Typography>
                        </Box>
                      </Stack>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                        <Typography variant="caption" sx={{ color: palette.muted, display: 'block' }}>
                          Payment Method
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          {formatPaymentMethod(invoice.paymentMethod)}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>

                <Divider sx={{ borderColor: palette.border }} />

                {/* Line Items Section */}
                <Box sx={{ px: { xs: 2.25, sm: 3.25 }, py: 2.5 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontFamily: FONT_HEADING,
                      fontWeight: 700,
                      mb: 1.5,
                      color: palette.text,
                    }}
                  >
                    Items &amp; Tax Breakdown ({Array.isArray(invoice.items) ? invoice.items.length : 0})
                  </Typography>

                  {isMobile ? (
                    <Stack spacing={1.25}>
                      {(invoice.items || []).map((item, idx) => {
                        const gstAmount = (Number(item.cgst) || 0) + (Number(item.sgst) || 0);
                        return (
                          <Box
                            key={`${item.name}-${idx}`}
                            sx={{
                              p: 1.5,
                              borderRadius: 2,
                              bgcolor: palette.subtleBg,
                              border: `1px solid ${palette.border}`,
                            }}
                          >
                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              alignItems="flex-start"
                              spacing={1}
                            >
                              <Typography variant="body2" sx={{ fontWeight: 600, color: palette.text }}>
                                {item.name}
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: 700,
                                  fontVariantNumeric: 'tabular-nums',
                                  flexShrink: 0,
                                }}
                              >
                                {formatCurrency(item.itemTotal)}
                              </Typography>
                            </Stack>
                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              sx={{ mt: 0.75, color: palette.muted }}
                            >
                              <Typography variant="caption" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                                Qty: {item.quantity} × {formatCurrency(item.priceAtSale)}
                              </Typography>
                              <Typography variant="caption" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                                GST {Number(item.gstRate) || 0}% ({formatCurrency(gstAmount)})
                              </Typography>
                            </Stack>
                          </Box>
                        );
                      })}
                    </Stack>
                  ) : (
                    <TableContainer
                      sx={{
                        border: `1px solid ${palette.border}`,
                        borderRadius: 2,
                      }}
                    >
                      <Table size="small" aria-label="Verified invoice items">
                        <TableHead>
                          <TableRow sx={{ bgcolor: palette.subtleBg }}>
                            <TableCell sx={{ fontWeight: 700, color: palette.muted }}>
                              Product
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700, color: palette.muted }}>
                              Qty
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700, color: palette.muted }}>
                              Unit Price
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700, color: palette.muted }}>
                              GST
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700, color: palette.muted }}>
                              Amount
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {(invoice.items || []).map((item, idx) => {
                            const gstAmount = (Number(item.cgst) || 0) + (Number(item.sgst) || 0);
                            return (
                              <TableRow
                                key={`${item.name}-${idx}`}
                                sx={{ '&:last-child td': { borderBottom: 0 } }}
                              >
                                <TableCell sx={{ fontWeight: 600, color: palette.text }}>
                                  {item.name}
                                </TableCell>
                                <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                                  {item.quantity}
                                </TableCell>
                                <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                                  {formatCurrency(item.priceAtSale)}
                                </TableCell>
                                <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                                  <Typography variant="body2" component="span">
                                    {formatCurrency(gstAmount)}
                                  </Typography>
                                  <Typography
                                    variant="caption"
                                    sx={{ color: palette.muted, ml: 0.5 }}
                                  >
                                    ({Number(item.gstRate) || 0}%)
                                  </Typography>
                                </TableCell>
                                <TableCell
                                  align="right"
                                  sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
                                >
                                  {formatCurrency(item.itemTotal)}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Box>

                <Divider sx={{ borderColor: palette.border }} />

                {/* Totals Summary */}
                <Box sx={{ p: { xs: 2.25, sm: 3.25 }, bgcolor: palette.subtleBg }}>
                  <Stack
                    spacing={1}
                    sx={{ maxWidth: 340, ml: { xs: 0, sm: 'auto' } }}
                  >
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" sx={{ color: palette.muted }}>
                        Subtotal (excl. GST)
                      </Typography>
                      <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                        {formatCurrency(invoice.subtotal)}
                      </Typography>
                    </Stack>

                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" sx={{ color: palette.muted }}>
                        CGST
                      </Typography>
                      <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                        {formatCurrency(invoice.totalCgst)}
                      </Typography>
                    </Stack>

                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" sx={{ color: palette.muted }}>
                        SGST
                      </Typography>
                      <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                        {formatCurrency(invoice.totalSgst)}
                      </Typography>
                    </Stack>

                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2" sx={{ color: palette.muted }}>
                        Total GST
                      </Typography>
                      <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                        {formatCurrency(invoice.totalGst)}
                      </Typography>
                    </Stack>

                    {Number(invoice.discount) > 0 && (
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="body2" sx={{ color: palette.brand }}>
                          Discount{invoice.couponCode ? ` (${invoice.couponCode})` : ''}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            color: palette.brand,
                            fontWeight: 600,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          -{formatCurrency(invoice.discount)}
                        </Typography>
                      </Stack>
                    )}

                    <Divider sx={{ borderColor: palette.border, my: 0.75 }} />

                    <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                      <Typography
                        variant="subtitle1"
                        sx={{ fontFamily: FONT_HEADING, fontWeight: 700 }}
                      >
                        Grand Total
                      </Typography>
                      <Typography
                        variant="h5"
                        sx={{
                          fontFamily: FONT_HEADING,
                          fontWeight: 800,
                          color: palette.brand,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {formatCurrency(invoice.grandTotal)}
                      </Typography>
                    </Stack>
                  </Stack>
                </Box>
              </Paper>
            )}

            {/* Footer Privacy & Verification Note */}
            <Typography
              variant="caption"
              sx={{
                color: palette.muted,
                textAlign: 'center',
                display: 'block',
                px: 1,
                lineHeight: 1.5,
              }}
            >
              For your privacy, sensitive customer contact details are hidden on this public
              verification view. This page is strictly read-only and verified against BizGrow
              server records.
            </Typography>
          </Stack>
        )}
      </Container>
    </Box>
  );
};

export default VerifyInvoicePage;
