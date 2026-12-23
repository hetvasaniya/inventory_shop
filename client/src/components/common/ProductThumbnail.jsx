import { useState } from 'react';
import { Avatar, Box, useTheme } from '@mui/material';
import {
  LocalGroceryStoreRounded,
  LocalDrinkRounded,
  BakeryDiningRounded,
  SpaRounded,
  CleaningServicesRounded,
  Inventory2Rounded,
  DevicesRounded,
  MenuBookRounded,
  CheckroomRounded,
  AcUnitRounded,
  ChildCareRounded,
} from '@mui/icons-material';
import { getWarmTokens } from '../../theme/tokens';

function resolveCategoryIcon(category = '', t) {
  const c = category.toLowerCase();
  if (c.includes('grocer') || c.includes('fruit') || c.includes('veg')) {
    return { Icon: LocalGroceryStoreRounded, bg: t.successBg, color: t.successText };
  }
  if (c.includes('dairy') || c.includes('bever') || c.includes('drink')) {
    return { Icon: LocalDrinkRounded, bg: t.infoBg, color: t.infoText };
  }
  if (c.includes('snack') || c.includes('bak')) {
    return { Icon: BakeryDiningRounded, bg: t.warningBg, color: t.warningText };
  }
  if (c.includes('personal') || c.includes('care')) {
    return { Icon: SpaRounded, bg: t.secondarySoft, color: t.secondary };
  }
  if (c.includes('house') || c.includes('clean')) {
    return { Icon: CleaningServicesRounded, bg: t.primarySoft, color: t.primary };
  }
  if (c.includes('frozen')) {
    return { Icon: AcUnitRounded, bg: t.infoBg, color: t.infoText };
  }
  if (c.includes('station')) {
    return { Icon: MenuBookRounded, bg: t.warningBg, color: t.warningText };
  }
  if (c.includes('elect')) {
    return { Icon: DevicesRounded, bg: t.subtle, color: t.textPrimary };
  }
  if (c.includes('cloth')) {
    return { Icon: CheckroomRounded, bg: t.secondarySoft, color: t.secondary };
  }
  if (c.includes('baby')) {
    return { Icon: ChildCareRounded, bg: t.criticalBg, color: t.criticalText };
  }
  return { Icon: Inventory2Rounded, bg: t.subtle, color: t.primary };
}

export default function ProductThumbnail({ name = '', category = '', image = '', size = 44 }) {
  const theme = useTheme();
  const t = getWarmTokens(theme.palette.mode);
  const [imgError, setImgError] = useState(false);
  const { Icon, bg, color } = resolveCategoryIcon(category, t);

  if (image && !imgError) {
    return (
      <Avatar
        src={image}
        alt={name}
        variant="rounded"
        imgProps={{ onError: () => setImgError(true) }}
        sx={{
          width: size,
          height: size,
          borderRadius: 2.5,
          border: `1px solid ${t.border}`,
          bgcolor: t.paper,
          flexShrink: 0,
        }}
      />
    );
  }

  return (
    <Box
      aria-label={name || category || 'Product'}
      sx={{
        width: size,
        height: size,
        borderRadius: 2.5,
        bgcolor: bg,
        color,
        border: `1px solid ${t.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Icon sx={{ fontSize: Math.round(size * 0.5) }} />
    </Box>
  );
}
