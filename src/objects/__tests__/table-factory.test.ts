import { describe, it, expect } from 'vitest';
import { TableFactory } from '../table-factory';
import { RoundTableObject } from '../round-table';
import { RectangularTableObject } from '../rectangular-table';
import { OBJECT_TYPES } from '../../utils/constants';

describe('TableFactory', () => {
  it('should create a round table', () => {
    const table = TableFactory.create({ type: OBJECT_TYPES.ROUND_TABLE });
    expect(table).toBeInstanceOf(RoundTableObject);
  });

  it('should create a rectangular table', () => {
    const table = TableFactory.create({ type: OBJECT_TYPES.RECT_TABLE });
    expect(table).toBeInstanceOf(RectangularTableObject);
  });

  it('should throw error for unknown type', () => {
    expect(() => TableFactory.create({ type: 'invalid' as any })).toThrow();
  });

  it('should provide convenience methods', () => {
    const round = TableFactory.createRound({ radius: 50 });
    expect(round).toBeInstanceOf(RoundTableObject);
    expect(round.getData().radius).toBe(50);

    const rect = TableFactory.createRect({ width: 300 });
    expect(rect).toBeInstanceOf(RectangularTableObject);
    expect(rect.getData().width).toBe(300);
  });
});
