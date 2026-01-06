/**
 * OBJECT_TYPES - Type discriminators for chart objects
 * Used in data.type field
 */
export const OBJECT_TYPES = {
  SEAT: 'seat',
  ROUND_TABLE: 'round_table',
  RECT_TABLE: 'rect_table',
} as const;

/**
 * OBJECT_NAMES - Konva object names for querying and selection
 * Used in Konva node.name() field
 */
export const OBJECT_NAMES = {
  SEAT: 'seat',
  ROUND_TABLE: 'round-table',
  RECT_TABLE: 'rect-table',
  SELECTION_RECT: 'selection-rect',
} as const;

/**
 * METADATA_KEYS - Standard metadata keys
 * Used for object metadata properties
 */
export const METADATA_KEYS = {
  TABLE_ID: 'tableId',
  SEAT_INDEX: 'seatIndex',
  PRICE: 'price',
  RESERVED: 'reserved',
} as const;

/**
 * ID_PREFIXES - Prefixes for generated IDs
 * Used in generateId() function
 */
export const ID_PREFIXES = {
  SEAT: 'seat',
  ROUND_TABLE: 'round_table',
  RECT_TABLE: 'rect_table',
  OBJECT: 'obj',
} as const;

/**
 * DEFAULT_CATEGORY - Default category for new seats
 */
export const DEFAULT_CATEGORY = 'regular';

/**
 * DEFAULT_SEAT_COUNT - Default number of seats for round tables
 */
export const DEFAULT_SEAT_COUNT = 6;

/**
 * LABEL_SEPARATOR - Separator used in auto-generated labels
 */
export const LABEL_SEPARATOR = '-';

/**
 * COLORS - Single source of truth for all color values
 * Centralized color palette to avoid magic numbers
 */
export const COLORS = {
  UI: {
    GRID: '#E2E8F0', // Slate 200 (visible grid)
    TEXT_PRIMARY: '#0F172A', // Slate 900 (sharp text)
    SELECTION_FILL: 'rgba(59, 130, 246, 0.1)', // Blue 500 with opacity
    SELECTION_STROKE: '#3B82F6',
  },

  SEAT: {
    STROKE: '#CBD5E1', // Slate 300 (subtle border)
    HIGHLIGHT: '#3B82F6', // Unified with Selection Stroke
  },

  TABLE: {
    SURFACE: '#F8FAFC', // Slate 50 (subtle fill)
    BORDER: '#E2E8F0', // Slate 200 (crisp edge)
  },

  CATEGORY: {
    VIP: '#eeaa35ff', // Amber 500
    REGULAR: '#10B981', // Emerald 500
    WHEELCHAIR: '#6366F1', // Indigo 500
  },

  SHADOW: {
    COLOR: '#000000',
    BLUR: 8,
    OFFSET: { x: 0, y: 2 },
    OPACITY: 0.06,
  },
} as const;

/**
 * DEFAULTS - Default configuration values
 */
export const DEFAULTS = {
  ZOOM: {
    MIN: 0.25,
    MAX: 4.0,
    DEFAULT: 1.0,
    STEP: 0.1,
  },
  WORLD: {
    SIZE: 5000,
    PADDING: 500,
  },
  EDITOR: {
    WIDTH: 800,
    HEIGHT: 600,
  },
  MINIMAP: {
    WIDTH: 200,
    HEIGHT: 200,
    PADDING: 10,
    VIEWPORT_STROKE_WIDTH: 1.5,
    VIEWPORT_FILL_OPACITY: 0.15,
    BOUNDARY_DASH: [5, 5],
    SEAT_RADIUS_MULTIPLIER: 40,
    MIN_SEAT_RADIUS: 2,
    MIN_TABLE_RADIUS: 3,
    DEFAULT_OBJECT_SIZE: 100,
  },
  SELECTION: {
    RECT: {
      STROKE_WIDTH: 1,
      DASH: [4, 4],
    },
    MIN_DRAG_THRESHOLD: 5,
  },
  RULER: {
    SIZE: 20, // Height/Width of ruler bar
    BG_COLOR: '#f8fafc',
    STROKE_COLOR: '#cbd5e1',
    TEXT_COLOR: '#64748b',
    FONT_SIZE: 10,
    FONT_FAMILY: "'Inter', sans-serif",
    TICK_SIZE_MAJOR: 10,
    TICK_SIZE_MINOR: 5,
    TEXT_OFFSET: 2,
    Z_INDEX: 999,
    SCALE_THRESHOLDS: [
      { minScale: 2, step: 10 },
      { minScale: 0.8, step: 50 },
      { minScale: 0.4, step: 100 },
      { minScale: 0, step: 200 },
    ],
  },
  GRID: {
    SIZE: 2000, // Large grid pattern
    COLOR: COLORS.UI.GRID,
    SIZES: [10, 20, 50],
    LINE_WIDTH: 1,
  },
  SEAT: {
    RADIUS: 16, // Slightly larger for better touch target
    STROKE_WIDTH: 1, // Thinner, crisper stroke
    STROKE_COLOR: COLORS.SEAT.STROKE,
    LABEL: {
      FONT_SIZE: 12, // Legible size
      FONT_FAMILY: "'Inter', system-ui, -apple-system, sans-serif",
      OFFSET_X_MULTIPLIER: 3,
      OFFSET_Y: 6,
    },
    HIGHLIGHT: {
      COLOR: COLORS.SEAT.HIGHLIGHT,
      STROKE_WIDTH: 2, // Modern minimalist selection
    },
  },
  TABLE: {
    ROUND: {
      RADIUS: 80,
      SEAT_OFFSET: 24, // More breathing room
      FILL_COLOR: COLORS.TABLE.SURFACE,
      STROKE_COLOR: COLORS.TABLE.BORDER,
      STROKE_WIDTH: 2,
      LABEL: {
        FONT_SIZE: 14,
        FONT_WEIGHT: '600',
        FONT_FAMILY: "'Inter', system-ui, -apple-system, sans-serif",
        FILL: COLORS.UI.TEXT_PRIMARY,
        OFFSET_Y: 7,
      },
    },
    RECT: {
      DEFAULT_WIDTH: 200,
      DEFAULT_HEIGHT: 120,
      MIN_WIDTH: 100,
      MIN_HEIGHT: 60,
      CORNER_RADIUS: 8, // Slightly softer corners
      SEAT_OFFSET: 25,
      SEAT_EDGE_OFFSET: 20,
      FILL_COLOR: COLORS.TABLE.SURFACE,
      STROKE_COLOR: COLORS.TABLE.BORDER,
      STROKE_WIDTH: 2, // Consistent stroke weight
      DEFAULT_SEAT_CONFIG: {
        top: 2,
        right: 1,
        bottom: 2,
        left: 1,
      },
      LABEL: {
        FONT_SIZE: 14,
        FONT_WEIGHT: '600',
        FONT_FAMILY: "'Inter', system-ui, -apple-system, sans-serif",
        FILL: COLORS.UI.TEXT_PRIMARY,
        OFFSET_Y: 7,
      },
    },
  },
  KEYBOARD: {
    DELETE_KEYS: ['Delete', 'Backspace'],
    UNDO_KEY: 'z',
    REDO_KEY: 'y',
  },
  MOUSE: {
    RIGHT_BUTTON: 2,
  },
  DRAG: {
    MOVEMENT_THRESHOLD: 0.1,
  },
  LAYERS: {
    RULER_Z_INDEX: 999,
  },
  PERFORMANCE: {
    TARGET_FPS: 60,
    BATCH_DRAW_DELAY: 16, // ~60fps
    PIXEL_RATIO: 3, // High resolution for clear zoom
  },
  CATEGORIES: [
    { id: 'vip', name: 'VIP', color: COLORS.CATEGORY.VIP },
    { id: 'regular', name: 'Regular', color: COLORS.CATEGORY.REGULAR },
    { id: 'wheelchair', name: 'Wheelchair', color: COLORS.CATEGORY.WHEELCHAIR },
  ],
} as const;

export const EVENTS = {
  OBJECT_CREATED: 'object:created',
  OBJECT_DELETED: 'object:deleted',
  OBJECT_MODIFIED: 'object:modified',
  SELECTION_CHANGED: 'selection:changed',
  COLLISION_DETECTED: 'collision:detected',
  ZOOM_CHANGED: 'zoom:changed',
} as const;
