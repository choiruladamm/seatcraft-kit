// ============================================
// PRIMITIVE TYPES
// ============================================

/**
 * 2D position coordinates
 */
export interface Position {
  x: number;
  y: number;
}

/**
 * 2D size dimensions
 */
export interface Size {
  width: number;
  height: number;
}

/**
 * Rotation angle in degrees
 */
export type Rotation = number;

// ============================================
// OBJECT TYPE DISCRIMINATORS
// ============================================

/**
 * Available object types in the chart
 */
export type ObjectType = 'seat' | 'round_table' | 'rect_table';

/**
 * Type discriminator for seat objects
 */
export type SeatType = 'seat';

/**
 * Type discriminator for round table objects
 */
export type RoundTableType = 'round_table';

/**
 * Type discriminator for rectangular table objects
 */
export type RectangularTableType = 'rect_table';

// ============================================
// SEAT CONFIGURATION
// ============================================

/**
 * Valid seat counts for round tables
 */
export type RoundTableSeatCount = 4 | 6 | 8 | 10;

/**
 * Seat configuration for rectangular table sides
 * Specifies how many seats on each side
 */
export interface RectangularTableSeatConfiguration {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

// ============================================
// BASE INTERFACES
// ============================================

/**
 * Base properties shared by all chart objects
 */
export interface BaseChartObject {
  id: string;
  x: number;
  y: number;
  rotation: Rotation;
  label: string;
  metadata?: Record<string, unknown>;
}

// ============================================
// SEAT INTERFACE
// ============================================

/**
 * Seat object - single seat in the chart
 */
export interface Seat extends BaseChartObject {
  type: SeatType;
  category: string;
}

// ============================================
// TABLE INTERFACES
// ============================================

/**
 * Base properties shared by all table objects
 */
export interface BaseTable extends BaseChartObject {
  seats: Seat[];
}

/**
 * Round table object with circular arrangement of seats
 */
export interface RoundTable extends BaseTable {
  type: RoundTableType;
  radius: number;
  seatCount: RoundTableSeatCount;
}

/**
 * Rectangular table object with configurable seat placement
 */
export interface RectangularTable extends BaseTable {
  type: RectangularTableType;
  width: number;
  height: number;
  seatConfig: RectangularTableSeatConfiguration;
}

// ============================================
// UNION TYPES
// ============================================

/**
 * Union of all table types
 */
export type Table = RoundTable | RectangularTable;

/**
 * Union of all chart objects
 */
export type ChartObject = Seat | Table;
