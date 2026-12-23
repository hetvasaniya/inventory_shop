import { Box } from '@mui/material';
import AiHeader from './AiHeader';
import { FadeSlide } from '../common/MotionWrapper';

export default function AiPageShell({ title, subtitle, headerAction, children }) {
  return (
    <FadeSlide>
      <Box sx={{ overflowX: 'hidden' }}>
        <AiHeader title={title} subtitle={subtitle} action={headerAction} />
        {children}
      </Box>
    </FadeSlide>
  );
}
