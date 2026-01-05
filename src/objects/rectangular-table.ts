import Konva from 'konva';
import { RectangularTable as RectangularTableData } from '../types/objects';
import {
  COLORS,
  DEFAULTS,
  OBJECT_TYPES,
  OBJECT_NAMES,
  METADATA_KEYS,
  ID_PREFIXES,
  DEFAULT_CATEGORY,
  LABEL_SEPARATOR,
} from '../utils/constants';
import { calculateEdgePositions, generateId } from '../utils/geometry';
import { SeatObject } from './seat';

/**
 * RectangularTableObject represents a rectangular table with seats arranged along its perimeters.
 *
 * Features:
 * - Edge-specific seat configuration (top, right, bottom, left).
 * - Automatic seat spacing calculation using calculateEdgePositions.
 * - Group-based dragging for unified movement of table and seats.
 * - Performance optimized with caching and non-interactive labels.
 */
export class RectangularTableObject {
  /** Internal data state for the table */
  private data: RectangularTableData;
  /** Konva group container for the table and its seats */
  private group: Konva.Group;
  /** The rectangular table shape */
  private table: Konva.Rect;
  /** Array of seat objects owned by this table */
  private seats: SeatObject[] = [];
  /** The text label displayed on the table */
  private label: Konva.Text;

  /**
   * Creates a new RectangularTableObject instance.
   *
   * @param data - Configuration data for the rectangular table
   */
  constructor(data: Partial<RectangularTableData>) {
    this.data = {
      id: data.id || generateId(ID_PREFIXES.RECT_TABLE),
      type: OBJECT_TYPES.RECT_TABLE,
      x: data.x || 0,
      y: data.y || 0,
      rotation: data.rotation || 0,
      label: data.label || '',
      width: data.width || DEFAULTS.TABLE.RECT.DEFAULT_WIDTH,
      height: data.height || DEFAULTS.TABLE.RECT.DEFAULT_HEIGHT,
      seatConfig: data.seatConfig || { ...DEFAULTS.TABLE.RECT.DEFAULT_SEAT_CONFIG },
      seats: data.seats || [],
      metadata: data.metadata || {},
    };

    this.group = new Konva.Group({
      x: this.data.x,
      y: this.data.y,
      rotation: this.data.rotation,
      draggable: true,
      name: OBJECT_NAMES.RECT_TABLE,
    });

    this.table = new Konva.Rect({
      width: this.data.width,
      height: this.data.height,
      fill: DEFAULTS.TABLE.RECT.FILL_COLOR,
      stroke: DEFAULTS.TABLE.RECT.STROKE_COLOR,
      strokeWidth: DEFAULTS.TABLE.RECT.STROKE_WIDTH,
      cornerRadius: DEFAULTS.TABLE.RECT.CORNER_RADIUS,
      shadowColor: COLORS.SHADOW.COLOR,
      shadowBlur: COLORS.SHADOW.BLUR,
      shadowOffset: COLORS.SHADOW.OFFSET,
      shadowOpacity: COLORS.SHADOW.OPACITY,
      perfectDrawEnabled: false,
    });

    this.label = new Konva.Text({
      text: this.data.label,
      fontSize: DEFAULTS.TABLE.RECT.LABEL.FONT_SIZE,
      fontStyle: DEFAULTS.TABLE.RECT.LABEL.FONT_WEIGHT,
      fontFamily: DEFAULTS.TABLE.RECT.LABEL.FONT_FAMILY,
      fill: DEFAULTS.TABLE.RECT.LABEL.FILL,
      align: 'center',
      verticalAlign: 'middle',
      listening: false,
      perfectDrawEnabled: false,
    });

    this.updateLabelPosition();

    this.group.add(this.table);
    this.group.add(this.label);

    this.arrangeSeatsOnEdges();
    this.cache();
    this.bindEvents();
  }

  // ... (lines 100-179 omitted) ...

  /**
   * Arranges seats along the four edges of the rectangle based on seatConfig.
   */
  private arrangeSeatsOnEdges(): void {
    const { top, right, bottom, left } = this.data.seatConfig;
    const { width, height } = this.data;
    const offset = DEFAULTS.TABLE.RECT.SEAT_OFFSET;
    const edgeOffset = DEFAULTS.TABLE.RECT.SEAT_EDGE_OFFSET;

    let seatIdx = 0;

    if (top > 0) {
      const topPositions = calculateEdgePositions(0, -offset, width, -offset, top, edgeOffset);
      this.createSeatsAtPositions(topPositions, seatIdx);
      seatIdx += top;
    }

    if (right > 0) {
      const rightPositions = calculateEdgePositions(
        width + offset,
        0,
        width + offset,
        height,
        right,
        edgeOffset
      );
      this.createSeatsAtPositions(rightPositions, seatIdx);
      seatIdx += right;
    }

    if (bottom > 0) {
      const bottomPositions = calculateEdgePositions(
        width,
        height + offset,
        0,
        height + offset,
        bottom,
        edgeOffset
      );
      this.createSeatsAtPositions(bottomPositions, seatIdx);
      seatIdx += bottom;
    }

    if (left > 0) {
      const leftPositions = calculateEdgePositions(-offset, height, -offset, 0, left, edgeOffset);
      this.createSeatsAtPositions(leftPositions, seatIdx);
      seatIdx += left;
    }
  }

  /**
   * Helper to create SeatObjects at calculated positions.
   *
   * @param positions - Array of x,y coordinates
   * @param startIndex - Starting index for seat metadata and labeling
   */
  private createSeatsAtPositions(positions: { x: number; y: number }[], startIndex: number): void {
    const baseLabel = this.data.label ? `${this.data.label}${LABEL_SEPARATOR}` : '';
    positions.forEach((pos, i) => {
      const totalIndex = startIndex + i;
      const seat = new SeatObject({
        id: this.data.seats[totalIndex]?.id,
        x: pos.x,
        y: pos.y,
        label: this.data.seats[totalIndex]?.label || `${baseLabel}${totalIndex + 1}`,
        category: this.data.seats[totalIndex]?.category || DEFAULT_CATEGORY,
        metadata: {
          [METADATA_KEYS.TABLE_ID]: this.data.id,
          [METADATA_KEYS.SEAT_INDEX]: totalIndex,
        },
      });

      this.seats.push(seat);
      this.group.add(seat.getKonvaObject());
    });
  }

  /**
   * Updates label offsets and position to center it within the table.
   */
  private updateLabelPosition(): void {
    // Center the text perfectly
    this.label.offsetX(this.label.width() / 2);
    this.label.offsetY(this.label.height() / 2);
    this.label.x(this.data.width / 2);
    this.label.y(this.data.height / 2);
  }

  /**
   * Sets up internal event listeners.
   */
  private bindEvents(): void {
    this.group.on('dragmove', () => {
      this.data.x = this.group.x();
      this.data.y = this.group.y();
    });

    this.group.on('transform', () => {
      this.data.rotation = this.group.rotation();
    });
  }

  /**
   * Caches the table shape for better rendering performance.
   */
  private cache(): void {
    this.table.cache({
      pixelRatio: DEFAULTS.PERFORMANCE.PIXEL_RATIO,
    });
  }

  /**
   * Returns the unique identifier for this table.
   *
   * @returns string
   */
  public get id(): string {
    return this.data.id;
  }

  /**
   * Returns the main Konva object (Group) for this table.
   *
   * @returns Konva.Group
   */
  public getKonvaObject(): Konva.Group {
    return this.group;
  }

  /**
   * Returns a clean data object representing the table's state.
   *
   * @returns RectangularTableData
   */
  public getData(): RectangularTableData {
    const seatsData = this.seats.map((seat) => seat.getData());
    return { ...this.data, seats: seatsData };
  }

  /**
   * Highlights the table with the specified color.
   *
   * @param color - Stroke color for highlight (defaults to blue)
   */
  public highlight(color: string = DEFAULTS.SEAT.HIGHLIGHT.COLOR): void {
    this.table.stroke(color);
    this.table.strokeWidth(DEFAULTS.SEAT.HIGHLIGHT.STROKE_WIDTH);
    this.table.cache({ pixelRatio: 3 });
    this.group.getLayer()?.batchDraw();
  }

  /**
   * Updates the table's label and re-centers it.
   *
   * @param label - The new label text
   */
  public setLabel(label: string): void {
    const oldLabel = this.data.label;
    this.data.label = label;
    this.label.text(label);
    this.updateLabelPosition();

    // Update child seat labels if they match the default naming pattern
    this.seats.forEach((seat, i) => {
      const seatData = seat.getData();
      const currentSeatLabel = seatData.label;

      // Pattern 1: Empty table label case (e.g. "1")
      const patternEmpty = `${i + 1}`;
      // Pattern 2: Leading dash case (e.g. "-1")
      const patternMessy = `${LABEL_SEPARATOR}${i + 1}`;
      // Pattern 3: Standard pattern (e.g. "Table 1-1")
      const patternStandard = `${oldLabel}${LABEL_SEPARATOR}${i + 1}`;

      if (
        currentSeatLabel === patternEmpty ||
        currentSeatLabel === patternMessy ||
        currentSeatLabel === patternStandard
      ) {
        seat.setLabel(`${label}${LABEL_SEPARATOR}${i + 1}`);
      }
    });

    this.group.getLayer()?.batchDraw();
  }

  /**
   * Updates the table configuration programmatically.
   * Handles geometry or seat count changes by re-arranging seats.
   *
   * @param config - Partial rectangular table data to update
   */
  public updateConfig(config: Partial<RectangularTableData>): void {
    let needsRearrange = false;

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

    // Always ensure label text is up to date in case of rendering glitches during undo/redo
    if (config.label !== undefined) {
      this.setLabel(config.label);
    } else {
      this.label.text(this.data.label);
      this.updateLabelPosition();
    }

    if (config.width !== undefined) {
      this.data.width = config.width;
      this.table.width(config.width);
      needsRearrange = true;
    }
    if (config.height !== undefined) {
      this.data.height = config.height;
      this.table.height(config.height);
      needsRearrange = true;
    }
    if (config.seatConfig !== undefined) {
      this.data.seatConfig = { ...this.data.seatConfig, ...config.seatConfig };
      needsRearrange = true;
    }
    if (config.metadata !== undefined) {
      this.data.metadata = { ...this.data.metadata, ...config.metadata };
    }

    if (needsRearrange) {
      // Clear existing seats
      this.seats.forEach((seat) => seat.destroy());
      this.seats = [];
      this.arrangeSeatsOnEdges();
      this.updateLabelPosition();
      this.table.cache({ pixelRatio: DEFAULTS.PERFORMANCE.PIXEL_RATIO }); // Re-cache for new size
    }

    this.group.getLayer()?.batchDraw();
  }

  /**
   * Updates a specific seat's configuration within the table.
   *
   * @param seatIndex - Index of the seat to update
   * @param config - Partial seat configuration
   */
  public updateSeat(seatIndex: number, config: Partial<RectangularTableData['seats'][0]>): void {
    const seat = this.seats[seatIndex];
    if (seat) {
      seat.updateConfig(config);
      // Update local data state so getData() returns correct value
      if (!this.data.seats[seatIndex]) {
        this.data.seats[seatIndex] = seat.getData();
      } else {
        this.data.seats[seatIndex] = { ...this.data.seats[seatIndex], ...config };
      }
    }
  }

  /**
   * Removes the highlight from the table and restores original styling.
   */
  public unhighlight(): void {
    this.table.stroke(DEFAULTS.TABLE.RECT.STROKE_COLOR);
    this.table.strokeWidth(DEFAULTS.TABLE.RECT.STROKE_WIDTH);
    this.table.cache({ pixelRatio: 3 });
    this.group.getLayer()?.batchDraw();
  }

  /**
   * Destroys the table and all its child seats.
   */
  public destroy(): void {
    this.seats.forEach((seat) => seat.destroy());
    this.group.destroy();
  }
}
