import { describe, it, expect } from 'vitest';
import { RoundTableObject } from '../round-table';
import { OBJECT_TYPES, OBJECT_NAMES } from '../../utils/constants';

describe('RoundTableObject', () => {
  it('should initialize with default data', () => {
    const table = new RoundTableObject({ x: 100, y: 200, label: 'T1' });
    const data = table.getData();

    expect(data.x).toBe(100);
    expect(data.y).toBe(200);
    expect(data.label).toBe('T1');
    expect(data.type).toBe(OBJECT_TYPES.ROUND_TABLE);
    expect(data.id).toMatch(/^round_table_/);
    expect(data.seatCount).toBe(6); // Default
    expect(data.seats.length).toBe(6);
  });

  it('should create a Konva group with all components', () => {
    const table = new RoundTableObject({ x: 100, y: 200 });
    const node = table.getKonvaObject();

    expect(node.getType()).toBe('Group');
    expect(node.name()).toBe(OBJECT_NAMES.ROUND_TABLE);

    // Group should have table (Circle), label (Text), and 6 seats (Groups)
    // 1 (Circle) + 1 (Text) + 6 (Seat Groups) = 8 children
    expect(node.getChildren().length).toBe(8);
  });

  it('should update label', () => {
    const table = new RoundTableObject({ label: 'Old' });
    table.setLabel('New');
    expect(table.getData().label).toBe('New');
  });

  it('should destroy all components', () => {
    const table = new RoundTableObject({});
    const node = table.getKonvaObject();
    table.destroy();
    expect(node.getChildren().length).toBe(0);
  });
});
