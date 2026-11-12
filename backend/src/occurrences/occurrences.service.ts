import type { Occurrence } from '@fungus-finder/shared/interfaces';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { OccurrenceProvider } from './interfaces/occurrenceProvider.interface';
import { OCCURRENCE_PROVIDERS } from './occurrences.constants';

@Injectable()
export class OccurrencesService {
  private readonly providers: Map<string, OccurrenceProvider>;

  constructor(@Inject(OCCURRENCE_PROVIDERS) providers: OccurrenceProvider[]) {
    this.providers = new Map(providers.map((p) => [p.source, p]));
  }

  sources(): string[] {
    return [...this.providers.keys()];
  }

  findOccurrences(
    source: string,
    scientificName: string,
  ): Promise<Occurrence[]> {
    const provider = this.providers.get(source);
    if (!provider) {
      throw new NotFoundException(`Unknown occurrence source "${source}"`);
    }
    return provider.findOccurrences(scientificName);
  }
}
