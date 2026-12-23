import { StorefrontRounded } from '@mui/icons-material';
import EmptyState from '../common/EmptyState';

export default function EmptyDataState({
  title = 'Not Enough Sales History Yet',
  reason = 'BizGrow needs a few more sales records to show reliable insights here.',
  minimumRequirement = 'Keep creating bills as usual — your insights will appear automatically.',
  actionLabel,
  onAction,
}) {
  return (
    <EmptyState
      icon={<StorefrontRounded sx={{ fontSize: 30 }} />}
      title={title}
      description={`${reason} ${minimumRequirement}`}
      actionLabel={actionLabel}
      onAction={onAction}
      sx={{ maxWidth: 620, mx: 'auto', my: 3 }}
    />
  );
}
