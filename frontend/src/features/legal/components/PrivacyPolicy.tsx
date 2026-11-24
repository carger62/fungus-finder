import {
  HOSTING_PROVIDER,
  LEGAL_UPDATED,
  SERVER_LOG_RETENTION,
} from '../utils/legal.utils';
import { LegalSection } from './LegalSection';
import { WebmasterAddress } from './WebmasterAddress';

export const PrivacyPolicy = () => (
  <>
    <LegalSection title='1. Verantwortlicher'>
      <WebmasterAddress />
    </LegalSection>
    <LegalSection title='2. Überblick'>
      <p>
        Fungus Finder kommt ohne Registrierung, Cookies, Tracking und
        Analyse-Tools aus. Schriftarten werden vom eigenen Server geladen. Deine
        Auswahl von Pilzarten wird nicht gespeichert.
      </p>
    </LegalSection>
    <LegalSection title='3. Hosting und Server-Logfiles'>
      <p>
        Diese Website wird bei {HOSTING_PROVIDER} gehostet. Beim Aufruf der
        Seite verarbeitet der Server automatisch Daten, die dein Browser
        übermittelt: IP-Adresse, Datum und Uhrzeit, aufgerufene Adresse,
        Referrer sowie Browser und Betriebssystem.
      </p>
      <p>
        Zweck ist der sichere und stabile Betrieb der Website; Rechtsgrundlage
        ist das berechtigte Interesse nach Art. 6 Abs. 1 lit. f DSGVO. Die
        Logfiles werden nach {SERVER_LOG_RETENTION} gelöscht. Mit dem
        Hosting-Anbieter besteht ein Vertrag zur Auftragsverarbeitung nach Art.
        28 DSGVO.
      </p>
      <p>
        Die Server stehen in Frankfurt am Main (AWS-Region eu-central-1). Amazon
        Web Services EMEA SARL gehört zur Amazon.com, Inc. mit Sitz in den USA,
        daher lässt sich ein Zugriff aus den USA, etwa durch US-Behörden, nicht
        ausschließen. Amazon ist unter dem EU-US Data Privacy Framework
        zertifiziert, für das ein Angemessenheitsbeschluss der EU-Kommission
        besteht (Art. 45 DSGVO). Ergänzend gelten die
        EU-Standardvertragsklauseln (Art. 46 Abs. 2 lit. c DSGVO).
      </p>
    </LegalSection>
    <LegalSection title='4. Kartendarstellung (OpenStreetMap)'>
      <p>
        Die Kartenkacheln werden direkt von Servern der OpenStreetMap Foundation
        (St John’s Innovation Centre, Cowley Road, Cambridge, CB4 0WS,
        Vereinigtes Königreich) geladen. Dabei wird deine IP-Adresse an die
        OpenStreetMap Foundation übermittelt.
      </p>
      <p>
        Rechtsgrundlage ist das berechtigte Interesse an einer Kartendarstellung
        nach Art. 6 Abs. 1 lit. f DSGVO. Für das Vereinigte Königreich besteht
        ein Angemessenheitsbeschluss der EU-Kommission (Art. 45 DSGVO). Details:{' '}
        <a
          className='underline'
          href='https://osmfoundation.org/wiki/Privacy_Policy'
          target='_blank'
          rel='noreferrer'
        >
          Datenschutzerklärung der OpenStreetMap Foundation
        </a>
        .
      </p>
    </LegalSection>
    <LegalSection title='5. Externe Datenquellen'>
      <p>
        Funde (iNaturalist, GBIF) und Wetterdaten (Bright Sky) ruft der Server
        von Fungus Finder selbst ab. Dabei werden keine personenbezogenen Daten
        der Besucher an diese Dienste übermittelt.
      </p>
    </LegalSection>
    <LegalSection title='6. Kontakt per E-Mail'>
      <p>
        Wenn du mir eine E-Mail schreibst, verarbeite ich deine Angaben nur, um
        deine Anfrage zu beantworten (Art. 6 Abs. 1 lit. f DSGVO). Die Daten
        werden gelöscht, sobald die Anfrage erledigt ist und keine gesetzlichen
        Aufbewahrungspflichten bestehen.
      </p>
    </LegalSection>
    <LegalSection title='7. Deine Rechte'>
      <p>
        Du hast das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16),
        Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18),
        Datenübertragbarkeit (Art. 20) und Widerspruch gegen die Verarbeitung
        (Art. 21). Wende dich dazu an die oben genannte E-Mail-Adresse.
      </p>
      <p>
        Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde
        beschweren (Art. 77 DSGVO), insbesondere in dem Bundesland oder
        EU-Mitgliedstaat, in dem du wohnst.
      </p>
    </LegalSection>
    <p className='text-xs text-muted-foreground'>Stand: {LEGAL_UPDATED}</p>
  </>
);
