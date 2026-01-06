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
 * Minimap configuration options
 */
export interface MinimapConfig {
  container: string | HTMLElement;
  width?: number;
  height?: number;
  padding?: number;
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
  minimap?: MinimapConfig & {
    enabled?: boolean;
  };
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

// ============================================
// EVENT DATA TYPES
// ============================================

/**
 * Event data when an object is created
 */
export interface ObjectCreatedEventData {
  object: any; // SelectableObject - using any to avoid circular dependency
}

/**
 * Event data when an object is modified
 */
export interface ObjectModifiedEventData {
  id?: string;
  config?: Record<string, any>;
  seatIndex?: number;
  object?: any; // SelectableObject
}

/**
 * Event data when an object is deleted
 */
export interface ObjectDeletedEventData {
  id: string;
}

/**
 * Event data when selection changes
 */
export interface SelectionChangedEventData {
  selection: any[]; // SelectableObject[]
}

/**
 * Event data when zoom level changes
 */
export interface ZoomChangedEventData {
  zoom: number;
}

/**
 * Event data when chart is loaded
 */
export interface ChartLoadedEventData {
  data: import('./data').SeatChartData;
}

/**
 * Map of event names to their data types
 */
export interface EditorEventDataMap {
  'object:created': ObjectCreatedEventData;
  'object:modified': ObjectModifiedEventData;
  'object:deleted': ObjectDeletedEventData;
  'selection:changed': SelectionChangedEventData;
  'zoom:changed': ZoomChangedEventData;
  'chart:loaded': ChartLoadedEventData;
}

/**
 * Generic event handler type
 */
export type EventHandler<T = any> = (data: T) => void;
