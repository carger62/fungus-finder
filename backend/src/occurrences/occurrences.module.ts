import { Module } from '@nestjs/common';
import { OccurrencesController } from './occurrences.controller';
import { OccurrencesService } from './occurrences.service';
import { GbifService } from './providers/gbif.service';
import { INaturalistService } from './providers/inaturalist.service';
import type { OccurrenceProvider } from './interfaces/occurrenceProvider.interface';
import { OCCURRENCE_PROVIDERS } from './occurrences.constants';

// One OccurrenceProvider class per external API. To add an API, add its class here.
const PROVIDERS = [INaturalistService, GbifService];

@Module({
  controllers: [OccurrencesController],
  providers: [
    ...PROVIDERS,

    // An array of all providers has no class to inject by, so it gets a token.
    // At startup Nest creates the `inject` instances and passes them to
    // useFactory, which returns them as one array. OccurrencesService injects
    // it via @Inject(OCCURRENCE_PROVIDERS) and maps source name → provider.
    {
      provide: OCCURRENCE_PROVIDERS,
      useFactory: (...providers: OccurrenceProvider[]) => providers,
      inject: PROVIDERS,
    },

    OccurrencesService,
  ],
  exports: [OccurrencesService],
})
export class OccurrencesModule {}
