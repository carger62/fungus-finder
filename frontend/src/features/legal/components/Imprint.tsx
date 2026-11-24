import { WEBMASTER } from '../utils/legal.utils';
import { LegalSection } from './LegalSection';
import { WebmasterAddress } from './WebmasterAddress';

export const Imprint = () => (
  <>
    <LegalSection title='Angaben gemäß § 5 DDG'>
      <WebmasterAddress />
    </LegalSection>
    <LegalSection title='Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV'>
      <p>{WEBMASTER.name}, Anschrift wie oben</p>
    </LegalSection>
    <LegalSection title='Hinweis zu den Prognosen'>
      <p>
        Die angezeigte Fundchance ist eine automatische Schätzung aus Standort-,
        Wetter- und Funddaten. Sie ist ohne Gewähr und sagt nichts über die
        Essbarkeit eines Pilzes aus. Sammle und verzehre Pilze nur, wenn du sie
        sicher bestimmt hast.
      </p>
    </LegalSection>
    <LegalSection title='Datenquellen'>
      <p>
        Funde: iNaturalist und GBIF. Wetter: Deutscher Wetterdienst über Bright
        Sky. Karte: © OpenStreetMap-Mitwirkende. Bodendaten: SoilGrids (ISRIC)
        und CIR-Biotopkartierung Brandenburg.
      </p>
    </LegalSection>
    <LegalSection title='Haftung für Links'>
      <p>
        Diese Seite enthält Links zu externen Websites, auf deren Inhalte ich
        keinen Einfluss habe. Für diese Inhalte ist der jeweilige Anbieter
        verantwortlich. Bei Bekanntwerden von Rechtsverletzungen entferne ich
        solche Links umgehend.
      </p>
    </LegalSection>
  </>
);
