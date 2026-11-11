import { BRANDENBURG_BBOX } from './geodata.constants';
import { cellsAroundCenter, getBrandenburgGrid } from './grid.utils';

describe('getBrandenburgGrid', () => {
  const grid = getBrandenburgGrid();

  it('covers the bounding box with ids of three decimals', () => {
    expect(grid.length).toBeGreaterThan(8000);
    expect(grid[0]).toEqual({ id: '51.350_11.250', lat: 51.35, lng: 11.25 });

    const last = grid[grid.length - 1];
    expect(last.lat).toBeLessThanOrEqual(BRANDENBURG_BBOX.maxLat);
    expect(last.lng).toBeLessThanOrEqual(BRANDENBURG_BBOX.maxLng);
  });

  it('has unique ids', () => {
    expect(new Set(grid.map((c) => c.id)).size).toBe(grid.length);
  });
});

describe('cellsAroundCenter', () => {
  it('returns the cells closest to the middle of Brandenburg', () => {
    const cells = cellsAroundCenter(getBrandenburgGrid(), 4);

    expect(cells).toHaveLength(4);
    for (const cell of cells) {
      expect(Math.abs(cell.lat - 52.475)).toBeLessThan(0.05);
      expect(Math.abs(cell.lng - 13.025)).toBeLessThan(0.05);
    }
  });
});
