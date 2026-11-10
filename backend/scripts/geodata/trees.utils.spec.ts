import type { CirFeature } from './interfaces/geodata.interface';
import { treesFromFeatures } from './trees.utils';

const feature = (code: string, text: string, areaM2 = 10_000): CirFeature => ({
  code,
  text,
  areaM2,
  bbox: { minLat: 52, minLng: 13, maxLat: 52.01, maxLng: 13.01 },
});

describe('treesFromFeatures', () => {
  it('reads main, mixed and secondary trees in that order', () => {
    const trees = treesFromFeatures([
      feature(
        '08468000',
        'Lärchenbestand, Mischbaumart Kiefer; Nebenbaumart Fichte',
      ),
    ]);

    expect(trees).toEqual(['lärche', 'kiefer', 'fichte']);
  });

  it('ignores "(incl. Roteiche)", "ohne Mischbaumart" and "ni. erkannt"', () => {
    const trees = treesFromFeatures([
      feature(
        '08480800',
        'Kiefernbestand, ohne Mischbaumart; sonstige Laubholzarten als Nebenbaumart (incl. Roteiche) oder Nebenbaumart ni. erkannt',
      ),
    ]);

    expect(trees).toEqual(['kiefer']);
  });

  it('reads word-joined names and never takes Hainbuche for Buche', () => {
    const trees = treesFromFeatures([
      feature('08290000', 'Hainbuchen-Buchenwald'),
      feature('08120000', 'Pappel-Weiden-Auwald', 2000),
      feature('04713000', 'Schwarzerlen-Moorgehölz', 1000),
    ]);

    expect(trees).toEqual(['buche', 'pappel', 'weide', 'erle']);
    expect(
      treesFromFeatures([feature('08290000', 'Hainbuchenbestand')]),
    ).toEqual([]);
  });

  it('maps orchards to obst', () => {
    expect(treesFromFeatures([feature('07170030', 'Streuobstwiese')])).toEqual([
      'obst',
    ]);
  });

  it('never reads pasture, water or built-up texts as trees', () => {
    const trees = treesFromFeatures([
      feature('05111010', 'Frischweiden, Fettweiden'),
      feature(
        '02210000',
        'Röhrichtgesellschaften an Standgewässern, Uferbereiche',
      ),
      feature('12311000', 'Gewerbeflächen mit Eichen'),
    ]);

    expect(trees).toEqual([]);
  });

  it('ranks by stand area and keeps at most four', () => {
    const trees = treesFromFeatures([
      feature('08360000', 'Birkenbestand', 100),
      feature('08480000', 'Kiefernbestand', 50_000),
      feature('08310000', 'Eichenbestand', 20_000),
      feature('08320000', 'Buchenbestand', 10_000),
      feature('08470000', 'Fichtenbestand', 5_000),
    ]);

    expect(trees).toEqual(['kiefer', 'eiche', 'buche', 'fichte']);
  });
});
