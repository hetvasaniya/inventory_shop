import { WARM_LIGHT, WARM_CHART_PALETTE, getWarmTokens } from '../../theme/tokens';

export const AI_COLORS = {
  background: WARM_LIGHT.background,
  cardBg: WARM_LIGHT.paper,
  cardTint: WARM_LIGHT.subtle,
  primary: WARM_LIGHT.primary,
  primaryHover: WARM_LIGHT.primaryHover,
  primarySoft: WARM_LIGHT.primarySoft,
  primaryBorder: WARM_LIGHT.successBorder,
  secondary: WARM_LIGHT.secondary,
  secondarySoft: WARM_LIGHT.secondarySoft,
  textPrimary: WARM_LIGHT.textPrimary,
  textSecondary: WARM_LIGHT.textSecondary,
  textMuted: WARM_LIGHT.textMuted,
  border: WARM_LIGHT.border,
  borderStrong: WARM_LIGHT.borderStrong,
};

export function getAiSemantic(mode = 'light') {
  const t = getWarmTokens(mode);
  return {
    good: { bg: t.successBg, text: t.successText, border: t.successBorder, accent: t.primary },
    enough_stock: { bg: t.successBg, text: t.successText, border: t.successBorder, accent: t.primary },
    order_soon: { bg: t.warningBg, text: t.warningText, border: t.warningBorder, accent: '#C98A1C' },
    fair: { bg: t.warningBg, text: t.warningText, border: t.warningBorder, accent: '#C98A1C' },
    order_now: { bg: t.criticalBg, text: t.criticalText, border: t.criticalBorder, accent: t.secondary },
    demand: { bg: t.infoBg, text: t.infoText, border: t.infoBorder, accent: '#35687A' },
    groups: { bg: t.secondarySoft, text: t.criticalText, border: t.criticalBorder, accent: t.secondary },
    learning: { bg: t.subtle, text: t.textSecondary, border: t.borderStrong, accent: t.textMuted },
  };
}

export const AI_SEMANTIC = getAiSemantic('light');

export const AI_SHADOWS = {
  card: WARM_LIGHT.shadowCard,
  cardHover: WARM_LIGHT.shadowHover,
  elevated: WARM_LIGHT.shadowElevated,
};

export const AI_CHART_PALETTE = WARM_CHART_PALETTE;

export function formatINR(value) {
  const num = Number(value || 0);
  if (Number.isNaN(num)) return '₹0';
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

export function formatCount(value) {
  const num = Number(value || 0);
  if (Number.isNaN(num)) return '0';
  return num.toLocaleString('en-IN');
}
