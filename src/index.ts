// Core classes
export { SeatCraftEditor } from './core/seat-craft-editor';
export { LayerManager } from './core/layer-manager';

// Objects
export { SeatObject } from './objects/seat';

// Types
export * from './types';

// Constants
export {
  COLORS,
  DEFAULTS,
  EVENTS,
  OBJECT_TYPES,
  OBJECT_NAMES,
  METADATA_KEYS,
  ID_PREFIXES,
  DEFAULT_CATEGORY,
  DEFAULT_SEAT_COUNT,
  LABEL_SEPARATOR,
} from './utils/constants';

// Utils
export * from './utils/geometry';

// Default export for convenience
import { SeatCraftEditor } from './core/seat-craft-editor';
export default SeatCraftEditor;
