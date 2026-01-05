import { describe, it, expect } from 'vitest';
import { RectangularTableObject } from '../rectangular-table';
import { OBJECT_TYPES, OBJECT_NAMES } from '../../utils/constants';

describe('RectangularTableObject', () => {
  it('should initialize with default data', () => {
    const table = new RectangularTableObject({ x: 100, y: 200, label: 'T2' });
    const data = table.getData();

    expect(data.x).toBe(100);
    expect(data.y).toBe(200);
    expect(data.label).toBe('T2');
    expect(data.type).toBe(OBJECT_TYPES.RECT_TABLE);
    expect(data.id).toMatch(/^rect_table_/);
    // Default seat config has 2 on top/bottom, 1 on left/right = 6 total
    expect(data.seats.length).toBe(6);
  });

  it('should create seats based on config', () => {
    const table = new RectangularTableObject({
      seatConfig: { top: 3, right: 0, bottom: 3, left: 0 },
    });
    expect(table.getData().seats.length).toBe(6);
  });

  it('should create a Konva group with all components', () => {
    const table = new RectangularTableObject({ x: 100, y: 200 });
    const node = table.getKonvaObject();

    expect(node.getType()).toBe('Group');
    expect(node.name()).toBe(OBJECT_NAMES.RECT_TABLE);
    // 1 (Rect) + 1 (Text) + 6 (Seat Groups) = 8 children
    expect(node.getChildren().length).toBe(8);
  });

  it('should handle highlight', () => {
    const table = new RectangularTableObject({});
    table.highlight('blue');
    table.unhighlight();
  });
});
