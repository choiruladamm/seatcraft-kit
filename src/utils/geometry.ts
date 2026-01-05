import { Position, Size } from '../types/objects';
import { ID_PREFIXES } from './constants';

export interface BoundingBox extends Position, Size {}

/**
 * Check if two bounding boxes intersect
 */
export function haveIntersection(box1: BoundingBox, box2: BoundingBox): boolean {
  return !(
    box2.x > box1.x + box1.width ||
    box2.x + box2.width < box1.x ||
    box2.y > box1.y + box1.height ||
    box2.y + box2.height < box1.y
  );
}

/**
 * Snap position to grid
 */
export function snapToGrid(x: number, y: number, gridSize: number): Position {
  return {
    x: Math.round(x / gridSize) * gridSize,
    y: Math.round(y / gridSize) * gridSize,
  };
}

/**
 * Calculate distance between two points
 */
export function distance(p1: Position, p2: Position): number {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
}

/**
 * Calculate angle between two points (in degrees)
 */
export function angleBetween(p1: Position, p2: Position): number {
  return (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
}

/**
 * Generate unique ID with optional prefix
 */
export function generateId(prefix: string = ID_PREFIXES.OBJECT): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Calculate position on circle given angle and radius
 * Used for round table seat arrangement
 *
 * @param centerX - Center X coordinate
 * @param centerY - Center Y coordinate
 * @param radius - Circle radius
 * @param angleInDegrees - Angle in degrees (0° = right, 90° = down)
 * @returns Position on circle
 *
 * @example
 * ```typescript
 * // Position at 0 degrees (3 o'clock)
 * const pos = calculateCircularPosition(0, 0, 100, 0);
 * // Returns { x: 100, y: 0 }
 * ```
 */
export function calculateCircularPosition(
  centerX: number,
  centerY: number,
  radius: number,
  angleInDegrees: number
): Position {
  const angleInRadians = (angleInDegrees * Math.PI) / 180;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
}

/**
 * Calculate evenly spaced positions along a line segment
 * Used for rectangular table edge seating
 *
 * @param startX - Start X coordinate
 * @param startY - Start Y coordinate
 * @param endX - End X coordinate
 * @param endY - End Y coordinate
 * @param count - Number of positions to calculate
 * @param offset - Optional inset from edges (default: 0)
 * @returns Array of positions
 *
 * @example
 * ```typescript
 * // 3 seats along top edge
 * const positions = calculateEdgePositions(0, 0, 100, 0, 3);
 * // Returns [{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 100, y: 0 }]
 * ```
 */
export function calculateEdgePositions(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  count: number,
  offset: number = 0
): Position[] {
  if (count <= 0) return [];
  if (count === 1) {
    // Single seat: place at midpoint
    return [{ x: (startX + endX) / 2, y: (startY + endY) / 2 }];
  }

  const positions: Position[] = [];
  const dx = endX - startX;
  const dy = endY - startY;
  const length = Math.sqrt(dx * dx + dy * dy);

  const effectiveLength = length - 2 * offset;
  const spacing = effectiveLength / (count - 1);

  const ux = dx / length;
  const uy = dy / length;

  for (let i = 0; i < count; i++) {
    const distance = offset + i * spacing;
    positions.push({
      x: startX + distance * ux,
      y: startY + distance * uy,
    });
  }

  return positions;
}

/**
 * Calculate bounding box for a group of objects
 * Used for collision detection and selection
 *
 * @param objects - Array of objects with position and size
 * @returns Bounding box containing all objects
 *
 * @example
 * ```typescript
 * const bbox = calculateBoundingBox([
 *   { x: 0, y: 0, width: 50, height: 50 },
 *   { x: 100, y: 100, width: 50, height: 50 }
 * ]);
 * // Returns { x: 0, y: 0, width: 150, height: 150 }
 * ```
 */
export function calculateBoundingBox(
  objects: Array<{
    x: number;
    y: number;
    width?: number;
    height?: number;
    radius?: number;
  }>
): BoundingBox {
  if (objects.length === 0) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const obj of objects) {
    const objMinX = obj.x - (obj.radius || 0);
    const objMinY = obj.y - (obj.radius || 0);
    const objMaxX = obj.x + (obj.width || obj.radius || 0);
    const objMaxY = obj.y + (obj.height || obj.radius || 0);

    minX = Math.min(minX, objMinX);
    minY = Math.min(minY, objMinY);
    maxX = Math.max(maxX, objMaxX);
    maxY = Math.max(maxY, objMaxY);
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}
