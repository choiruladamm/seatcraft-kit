export * from './objects';
export * from './data';

// ============================================
// EDITOR CONFIGURATION
// ============================================

/**
 * Container element or selector for editor
 */
export type ContainerElement = string | HTMLElement;

/**
 * Pixel dimensions
 */
export type PixelSize = number;

/**
 * Grid configuration for the editor canvas
 */
export interface GridConfig {
  enabled?: boolean;
  size?: PixelSize;
  color?: string;
}

/**
 * Editor configuration options
 */
export interface EditorConfig {
  container: ContainerElement;
  width?: PixelSize;
  height?: PixelSize;
  zoom?: number;
  grid?: GridConfig;
}

// ============================================
// VIEWER CONFIGURATION
// ============================================

/**
 * Viewer interaction modes
 */
export type ViewerMode = 'readonly' | 'select';

/**
 * Viewer configuration options
 */
export interface ViewerConfig {
  container: ContainerElement;
  data: import('./data').SeatChartData;
  mode?: ViewerMode;
  width?: PixelSize;
  height?: PixelSize;
}
