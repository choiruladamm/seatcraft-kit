import Konva from 'konva';
import { Seat as SeatData } from '../types/objects';
import {
  COLORS,
  DEFAULTS,
  OBJECT_TYPES,
  OBJECT_NAMES,
  ID_PREFIXES,
  DEFAULT_CATEGORY,
  METADATA_KEYS,
} from '../utils/constants';
import { generateId } from '../utils/geometry';

/**
 * SeatObject represents a single seat on the canvas
 * Implements caching and performance optimizations
 */
export class SeatObject {
  private group: Konva.Group;
  private circle: Konva.Circle;
  private label: Konva.Text;
  private data: SeatData;

  constructor(data: Partial<SeatData>) {
    this.data = {
      id: data.id || generateId(ID_PREFIXES.SEAT),
      type: OBJECT_TYPES.SEAT,
      x: data.x || 0,
      y: data.y || 0,
      rotation: data.rotation || 0,
      label: data.label || '',
      category: data.category || DEFAULT_CATEGORY,
      metadata: data.metadata || {},
    };

    this.group = new Konva.Group({
      x: this.data.x,
      y: this.data.y,
      rotation: this.data.rotation,
      draggable: true,
      name: OBJECT_NAMES.SEAT,
    });

    this.circle = new Konva.Circle({
      radius: DEFAULTS.SEAT.RADIUS,
      fill: this.getCategoryColor(),
      stroke: DEFAULTS.SEAT.STROKE_COLOR,
      strokeWidth: DEFAULTS.SEAT.STROKE_WIDTH,
      shadowColor: COLORS.SHADOW.COLOR,
      shadowBlur: 3, // More subtle shadow for seats
      shadowOffset: { x: 1, y: 1 },
      shadowOpacity: 0.15,
      perfectDrawEnabled: false, // Performance boost
    });

    this.label = new Konva.Text({
      text: this.getVisualLabel(),
      fontSize: DEFAULTS.SEAT.LABEL.FONT_SIZE,
      fontFamily: DEFAULTS.SEAT.LABEL.FONT_FAMILY,
      fill: COLORS.UI.TEXT_PRIMARY,
      listening: false,
    });

    this.updateLabelPosition();

    this.group.add(this.circle);
    this.group.add(this.label);

    this.cache();

    this.setupEvents();
  }

  private getCategoryColor(): string {
    const category = DEFAULTS.CATEGORIES.find((c) => c.id === this.data.category);
    return category?.color || COLORS.CATEGORY.REGULAR;
  }

  /**
   * Returns a concise visual label if the seat is attached to a table,
   * otherwise returns the full label.
   */
  private getVisualLabel(): string {
    const seatIndex = this.data.metadata?.[METADATA_KEYS.SEAT_INDEX];
    const hasTableId = !!this.data.metadata?.[METADATA_KEYS.TABLE_ID];

    // If it's a table seat and has an index, show only the index (e.g. "1")
    if (hasTableId && typeof seatIndex === 'number') {
      return (seatIndex + 1).toString();
    }

    return this.data.label;
  }

  /**
   * Geometrically centers the label within the seat.
   */
  private updateLabelPosition(): void {
    const width = this.label.width();
    const height = this.label.height();

    this.label.offsetX(width / 2);
    this.label.offsetY(height / 2);
    this.label.x(0);
    this.label.y(0);
  }

  /**
   * Updates the seat configuration programmatically.
   *
   * @param config - Partial seat data to update
   */
  public updateConfig(config: Partial<SeatData>): void {
    if (config.x !== undefined) {
      this.data.x = config.x;
      this.group.x(config.x);
    }
    if (config.y !== undefined) {
      this.data.y = config.y;
      this.group.y(config.y);
    }
    if (config.rotation !== undefined) {
      this.data.rotation = config.rotation;
      this.group.rotation(config.rotation);
    }
    if (config.label !== undefined) {
      this.setLabel(config.label);
    }
    if (config.category !== undefined) {
      this.setCategory(config.category);
    }
    if (config.metadata !== undefined) {
      this.data.metadata = { ...this.data.metadata, ...config.metadata };
    }

    this.group.getLayer()?.batchDraw();
  }

  private cache(): void {
    this.circle.cache({
      pixelRatio: DEFAULTS.PERFORMANCE.PIXEL_RATIO,
    });
  }

  private setupEvents(): void {
    this.group.on('dragmove', () => {
      this.data.x = this.group.x();
      this.data.y = this.group.y();
    });
  }

  get id(): string {
    return this.data.id;
  }

  getKonvaObject(): Konva.Group {
    return this.group;
  }

  getData(): SeatData {
    return { ...this.data };
  }

  setLabel(label: string): void {
    this.data.label = label;
    this.label.text(this.getVisualLabel());
    this.updateLabelPosition();
    this.group.getLayer()?.batchDraw();
  }

  setCategory(categoryId: string): void {
    this.data.category = categoryId;
    this.circle.fill(this.getCategoryColor());
    this.cache(); // Re-cache after color change
    this.group.getLayer()?.batchDraw();
  }

  highlight(color: string = DEFAULTS.SEAT.HIGHLIGHT.COLOR): void {
    this.circle.stroke(color);
    this.circle.strokeWidth(DEFAULTS.SEAT.HIGHLIGHT.STROKE_WIDTH);
    this.cache();
    this.group.getLayer()?.batchDraw();
  }

  unhighlight(): void {
    this.circle.stroke(DEFAULTS.SEAT.STROKE_COLOR);
    this.circle.strokeWidth(DEFAULTS.SEAT.STROKE_WIDTH);
    this.cache();
    this.group.getLayer()?.batchDraw();
  }

  destroy(): void {
    this.group.destroy();
  }
}
