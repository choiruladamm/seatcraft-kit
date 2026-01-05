import { Seat, Table } from './objects';

// ============================================
// CATEGORY TYPES
// ============================================

/**
 * Category identifier
 */
export type CategoryId = string;

/**
 * Category name for display
 */
export type CategoryName = string;

/**
 * Hex color code
 */
export type HexColor = string;

/**
 * Category definition for seat classification
 */
export interface Category {
  id: CategoryId;
  name: CategoryName;
  color: HexColor;
  price?: number;
  metadata?: Record<string, unknown>;
}

// ============================================
// CANVAS TYPES
// ============================================

/**
 * Canvas dimensions in pixels
 */
export interface CanvasDimensions {
  width: number;
  height: number;
}

/**
 * Zoom level (1.0 = 100%, 0.5 = 50%, 2.0 = 200%)
 */
export type ZoomLevel = number;

/**
 * Pan offset coordinates
 */
export interface PanOffset {
  x: number;
  y: number;
}

/**
 * Canvas state including zoom and pan
 */
export interface CanvasState extends CanvasDimensions {
  zoom: ZoomLevel;
  panOffset: PanOffset;
}

// ============================================
// METADATA TYPES
// ============================================

/**
 * ISO 8601 datetime string
 */
export type ISODateString = string;

/**
 * Chart metadata for identification and tracking
 */
export interface ChartMetadata {
  title: string;
  venue: string;
  capacity: number;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

// ============================================
// DATA SCHEMA VERSION
// ============================================

/**
 * Schema version for data format compatibility
 */
export type SchemaVersion = string;

// ============================================
// COMPLETE CHART DATA
// ============================================

/**
 * Complete seating chart data structure
 * The root data model for import/export
 */
export interface SeatChartData {
  version: SchemaVersion;
  metadata: ChartMetadata;
  canvas: CanvasState;
  categories: Category[];
  seats: Seat[];
  tables: Table[];
}
