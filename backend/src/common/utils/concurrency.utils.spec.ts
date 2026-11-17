import { describe, expect, it } from 'vitest';
import { runConcurrent } from './concurrency.utils';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('runConcurrent', () => {
  it('keeps the order of the items when later ones finish first', async () => {
    const results = await runConcurrent(
      [30, 10, 20, 0],
      async (ms) => {
        await delay(ms);
        return ms;
      },
      4,
    );

    expect(results).toEqual([30, 10, 20, 0]);
  });

  it('never has more than `concurrency` calls in flight', async () => {
    let inFlight = 0;
    let maxInFlight = 0;

    await runConcurrent(
      Array.from({ length: 10 }, (_, i) => i),
      async (i) => {
        inFlight++;
        maxInFlight = Math.max(maxInFlight, inFlight);
        await delay(i % 3);
        inFlight--;
      },
      3,
    );

    expect(maxInFlight).toBe(3);
  });

  it('returns an empty list for no items', async () => {
    await expect(
      runConcurrent([], () => Promise.resolve(1), 5),
    ).resolves.toEqual([]);
  });
});
