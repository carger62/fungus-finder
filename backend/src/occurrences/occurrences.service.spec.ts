import { NotFoundException } from '@nestjs/common';
import { OccurrencesService } from './occurrences.service';
import type { OccurrenceSource } from '@fungus-finder/shared/interfaces';
import type { MushroomsService } from '../mushrooms/mushrooms.service';
import type { OccurrenceProvider } from './interfaces/occurrenceProvider.interface';

const fakeProvider = (
  source: OccurrenceSource,
  findOccurrences = vi.fn().mockResolvedValue([]),
): OccurrenceProvider => ({ source, findOccurrences });

// Accepts every name; the name check has its own test
const anyMushroom = {
  findByScientificName: vi.fn(),
} as unknown as MushroomsService;

describe('OccurrencesService', () => {
  it('picks the provider matching the source name', async () => {
    const inatFind = vi.fn().mockResolvedValue([]);
    const gbifFind = vi.fn().mockResolvedValue([]);
    const service = new OccurrencesService(
      [fakeProvider('inaturalist', inatFind), fakeProvider('gbif', gbifFind)],
      anyMushroom,
    );

    await service.findOccurrences('gbif', 'Boletus edulis');

    expect(gbifFind).toHaveBeenCalledWith('Boletus edulis');
    expect(inatFind).not.toHaveBeenCalled();
  });

  it('throws NotFound for an unknown source', () => {
    const service = new OccurrencesService(
      [fakeProvider('inaturalist')],
      anyMushroom,
    );

    expect(() => service.findOccurrences('xyz', 'Boletus edulis')).toThrow(
      NotFoundException,
    );
  });

  it('throws NotFound for a name outside the mushroom list without fetching', () => {
    const unknownMushroom = {
      findByScientificName: vi.fn(() => {
        throw new NotFoundException();
      }),
    } as unknown as MushroomsService;
    const gbifFind = vi.fn();
    const service = new OccurrencesService(
      [fakeProvider('gbif', gbifFind)],
      unknownMushroom,
    );

    expect(() => service.findOccurrences('gbif', 'Pica pica')).toThrow(
      NotFoundException,
    );
    expect(gbifFind).not.toHaveBeenCalled();
  });
});
