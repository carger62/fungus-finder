import { NotFoundException } from '@nestjs/common';
import { OccurrencesService } from './occurrences.service';
import type { OccurrenceSource } from '@fungus-finder/shared/interfaces';
import type { OccurrenceProvider } from './interfaces/occurrenceProvider.interface';

const fakeProvider = (
  source: OccurrenceSource,
  findOccurrences = vi.fn().mockResolvedValue([]),
): OccurrenceProvider => ({ source, findOccurrences });

describe('OccurrencesService', () => {
  it('picks the provider matching the source name', async () => {
    const inatFind = vi.fn().mockResolvedValue([]);
    const gbifFind = vi.fn().mockResolvedValue([]);
    const service = new OccurrencesService([
      fakeProvider('inaturalist', inatFind),
      fakeProvider('gbif', gbifFind),
    ]);

    await service.findOccurrences('gbif', 'Boletus edulis');

    expect(gbifFind).toHaveBeenCalledWith('Boletus edulis');
    expect(inatFind).not.toHaveBeenCalled();
  });

  it('throws NotFound for an unknown source', () => {
    const service = new OccurrencesService([fakeProvider('inaturalist')]);

    expect(() => service.findOccurrences('xyz', 'Boletus edulis')).toThrow(
      NotFoundException,
    );
  });
});
