import { SeatObject } from '../objects/seat';
import { SelectableObject } from '../core/selection-manager';
import { OBJECT_TYPES } from '../utils/constants';

export interface LabelConfig {
  prefix?: string;
  startNumber?: number;
  suffix?: string;
  sortBy?: 'position' | 'selection'; // default 'position'
}

/**
 * Sorts seats spatially (Top-to-Bottom, Left-to-Right)
 * This handles slight misalignments by using a row threshold.
 */
export function sortSeatsSpatially(seats: SeatObject[], rowThreshold: number = 10): SeatObject[] {
  return [...seats].sort((a, b) => {
    const posA = a.getKonvaObject().position();
    const posB = b.getKonvaObject().position();

    // Check if they are roughly in the same row
    if (Math.abs(posA.y - posB.y) <= rowThreshold) {
      // Same row, sort by X (Left to Right)
      return posA.x - posB.x;
    }
    // Different row, sort by Y (Top to Bottom)
    return posA.y - posB.y;
  });
}

/**
 * Generates label map for a set of seats
 */
export function generateLabels(
  objects: SelectableObject[],
  config: LabelConfig
): Map<string, string> {
  const result = new Map<string, string>();
  const prefix = config.prefix || '';
  const suffix = config.suffix || '';
  let counter = config.startNumber || 1;

  // Filter only seats
  const seats = objects.filter((obj) => obj.getData().type === OBJECT_TYPES.SEAT) as SeatObject[];

  if (seats.length === 0) {
    return result;
  }

  // Sort seats if needed
  const sortedSeats = config.sortBy === 'selection' ? seats : sortSeatsSpatially(seats);

  // Generate labels
  sortedSeats.forEach((seat) => {
    const newLabel = `${prefix}${counter}${suffix}`;
    result.set(seat.id, newLabel);
    counter++;
  });

  return result;
}
