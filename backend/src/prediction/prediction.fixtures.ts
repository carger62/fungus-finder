import type { CellGeodata, Mushroom } from '@fungus-finder/shared/interfaces';

// Shared test data for the prediction specs
export const mushroomFixture = (
  overrides: Partial<Mushroom> = {},
): Mushroom => ({
  id: 'test',
  name: 'Test',
  scientificName: 'Testus testus',
  description: '',
  icon: '🍄',
  color: '#000',
  phRange: { min: 4, max: 7, optimal: 5.5 },
  tempRange: { min: 10, max: 22, optimal: 16 },
  preferredTrees: ['eiche', 'buche'],
  preferredLandTypes: ['forest'],
  season: [8, 9, 10],
  phWeight: 0.3,
  treeWeight: 0.5,
  landWeight: 0.2,
  orchardPreference: false,
  moistureSensitivity: 'high',
  primaryTrees: [],
  ...overrides,
});

export const cellFixture = (
  overrides: Partial<CellGeodata> = {},
): CellGeodata => ({
  id: '52.400_13.000',
  lat: 52.4,
  lng: 13,
  treeSpecies: ['eiche'],
  landType: 'forest',
  phValue: 5.5,
  soc: 60,
  waterDistKm: 3,
  orchardDistKm: 20,
  ...overrides,
});
