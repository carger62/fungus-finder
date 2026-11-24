import { Imprint } from './components/Imprint';
import { LegalDialog } from './components/LegalDialog';
import { PrivacyPolicy } from './components/PrivacyPolicy';

export const LegalLinks = () => (
  <nav className='flex items-center gap-4'>
    <LegalDialog title='Impressum' description='Anbieterkennzeichnung'>
      <Imprint />
    </LegalDialog>
    <LegalDialog
      title='Datenschutz'
      description='Informationen zur Verarbeitung personenbezogener Daten'
    >
      <PrivacyPolicy />
    </LegalDialog>
  </nav>
);
