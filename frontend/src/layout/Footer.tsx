import { LegalLinks } from '@/features/legal/LegalLinks';
import { WEBMASTER } from '@/features/legal/utils/legal.utils';

// Read once at load; a render-time Date call would be impure
const CURRENT_YEAR = new Date().getFullYear();

export const Footer = () => (
  <footer className='flex h-9 shrink-0 items-center justify-between gap-4 border-t px-4 text-xs text-muted-foreground'>
    <span className='truncate'>
      © {CURRENT_YEAR} {WEBMASTER.name}
    </span>
    <LegalLinks />
  </footer>
);
