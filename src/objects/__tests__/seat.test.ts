import { describe, it, expect } from 'vitest';
import { SeatObject } from '../seat';
import { OBJECT_TYPES, OBJECT_NAMES } from '../../utils/constants';

describe('SeatObject', () => {
  it('should initialize with default data', () => {
    const seat = new SeatObject({ x: 100, y: 200 });
    const data = seat.getData();

    expect(data.x).toBe(100);
    expect(data.y).toBe(200);
    expect(data.type).toBe(OBJECT_TYPES.SEAT);
    expect(data.id).toMatch(/^seat_/);
  });

  it('should create a Konva group with correct name', () => {
    const seat = new SeatObject({ x: 100, y: 200 });
    const node = seat.getKonvaObject();

    expect(node.getType()).toBe('Group');
    expect(node.name()).toBe(OBJECT_NAMES.SEAT);
    expect(node.x()).toBe(100);
    expect(node.y()).toBe(200);
  });

  it('should update label correctly', () => {
    const seat = new SeatObject({ x: 0, y: 0 });
    seat.setLabel('A-1');
    expect(seat.getData().label).toBe('A-1');
  });

  it('should highlight and unhighlight', () => {
    const seat = new SeatObject({ x: 0, y: 0 });
    // This mostly tests that it doesn't throw, as visual changes are hard to test without full canvas
    seat.highlight('red');
    seat.unhighlight();
  });
});
