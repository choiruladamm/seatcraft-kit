import Konva from 'konva';
import { RoundTable as RoundTableData, RoundTableSeatCount } from '../types/objects';
import {
  COLORS,
  DEFAULTS,
  OBJECT_TYPES,
  OBJECT_NAMES,
  METADATA_KEYS,
  ID_PREFIXES,
  DEFAULT_CATEGORY,
  DEFAULT_SEAT_COUNT,
  LABEL_SEPARATOR,
} from '../utils/constants';
import { calculateCircularPosition, generateId } from '../utils/geometry';
import { SeatObject } from './seat';

/**
 * RoundTableObject represents a circular table with seats arranged around it.
 *
 * Features:
 * - Radial seat arrangement using calculateCircularPosition.
 * - Group-based dragging (table + seats move together).
 * - Component-level caching for performance.
 * - Integrated label support.
 */
export class RoundTableObject {
  /** Konva group container for the table and its seats */
  private group: Konva.Group;
  /** The circular table shape */
  private table: Konva.Circle;
  /** Array of seat objects owned by this table */
  private seats: SeatObject[];
  /** The text label displayed on the table */
  private label: Konva.Text;
  /** Internal data state for the table */
  private data: RoundTableData;

  /**
   * Creates a new RoundTableObject instance.
   *
   * @param data - Configuration data for the round table
   */
  constructor(data: Partial<RoundTableData>) {
    this.data = {
      id: data.id || generateId(ID_PREFIXES.ROUND_TABLE),
      type: OBJECT_TYPES.ROUND_TABLE,
      x: data.x || 0,
      y: data.y || 0,
      rotation: data.rotation || 0,
      label: data.label || '',
      radius: data.radius || DEFAULTS.TABLE.ROUND.RADIUS,
      seatCount: data.seatCount || (DEFAULT_SEAT_COUNT as RoundTableSeatCount),
      seats: data.seats || [],
      metadata: data.metadata || {},
    };

    this.seats = [];

    this.group = new Konva.Group({
      x: this.data.x,
      y: this.data.y,
      rotation: this.data.rotation,
      draggable: true,
      name: OBJECT_NAMES.ROUND_TABLE,
    });

    this.table = new Konva.Circle({
      radius: this.data.radius,
      fill: DEFAULTS.TABLE.ROUND.FILL_COLOR,
      stroke: DEFAULTS.TABLE.ROUND.STROKE_COLOR,
      strokeWidth: DEFAULTS.TABLE.ROUND.STROKE_WIDTH,
      shadowColor: COLORS.SHADOW.COLOR,
      shadowBlur: COLORS.SHADOW.BLUR,
      shadowOffset: COLORS.SHADOW.OFFSET,
      shadowOpacity: COLORS.SHADOW.OPACITY,
      perfectDrawEnabled: false,
    });

    this.label = new Konva.Text({
      text: this.data.label,
      fontSize: DEFAULTS.TABLE.ROUND.LABEL.FONT_SIZE,
      fontStyle: DEFAULTS.TABLE.ROUND.LABEL.FONT_WEIGHT,
      fontFamily: DEFAULTS.TABLE.ROUND.LABEL.FONT_FAMILY,
      fill: DEFAULTS.TABLE.ROUND.LABEL.FILL,
      align: 'center',
      verticalAlign: 'middle',
      offsetX: this.data.label.length * DEFAULTS.SEAT.LABEL.OFFSET_X_MULTIPLIER,
      offsetY: DEFAULTS.TABLE.ROUND.LABEL.OFFSET_Y,
      listening: false,
    });

    this.group.add(this.table);
    this.group.add(this.label);

    this.arrangeSeatsInCircle();
    this.cache();
    this.setupEvents();
  }

  /**
   * Arranges seats in a perfect circle around the table.
   * Calculates positions based on table radius and seat count.
   */
  private arrangeSeatsInCircle(): void {
    const angleStep = 360 / this.data.seatCount;
    const seatRadius = this.data.radius + DEFAULTS.TABLE.ROUND.SEAT_OFFSET;
    const baseLabel = this.data.label ? `${this.data.label}${LABEL_SEPARATOR}` : '';

    for (let i = 0; i < this.data.seatCount; i++) {
      const angle = i * angleStep;
      const position = calculateCircularPosition(0, 0, seatRadius, angle);

      const seat = new SeatObject({
        id: this.data.seats[i]?.id,
        x: position.x,
        y: position.y,
        label: this.data.seats[i]?.label || `${baseLabel}${i + 1}`,
        category: this.data.seats[i]?.category || DEFAULT_CATEGORY,
        metadata: {
          [METADATA_KEYS.TABLE_ID]: this.data.id,
          [METADATA_KEYS.SEAT_INDEX]: i,
        },
      });

      this.group.add(seat.getKonvaObject());
      this.seats.push(seat);
    }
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
   * Sets up internal event listeners (e.g., drag management).
   */
  private setupEvents(): void {
    this.group.on('dragmove', () => {
      this.data.x = this.group.x();
      this.data.y = this.group.y();
    });

    this.group.on('transform', () => {
      this.data.rotation = this.group.rotation();
    });
  }

  /**
   * Returns the unique identifier for this table.
   *
   * @returns string
   */
  get id(): string {
    return this.data.id;
  }

  /**
   * Returns the main Konva object (Group) for this table.
   *
   * @returns Konva.Group
   */
  getKonvaObject(): Konva.Group {
    return this.group;
  }

  /**
   * Returns a clean data object representing the table's state.
   *
   * @returns RoundTableData
   */
  getData(): RoundTableData {
    return {
      ...this.data,
      seats: this.seats.map((seat) => seat.getData()),
    };
  }

  /**
   * Returns the array of SeatObject instances attached to this table.
   *
   * @returns Array of SeatObject
   */
  getSeats(): SeatObject[] {
    return this.seats;
  }

  /**
   * Updates the position of the table's label based on its current text.
   */
  private updateLabelPosition(): void {
    this.label.offsetX(this.label.width() / 2);
    // The offsetY is typically constant for the table label, so no dynamic update needed here unless specified.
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

      const patternEmpty = `${i + 1}`;
      const patternMessy = `${LABEL_SEPARATOR}${i + 1}`;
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
   * @param config - Partial round table data to update
   */
  public updateConfig(config: Partial<RoundTableData>): void {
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

    if (config.radius !== undefined) {
      this.data.radius = config.radius;
      this.table.radius(config.radius);
      needsRearrange = true;
    }
    if (config.seatCount !== undefined) {
      this.data.seatCount = config.seatCount;
      needsRearrange = true;
    }
    if (config.metadata !== undefined) {
      this.data.metadata = { ...this.data.metadata, ...config.metadata };
    }

    if (needsRearrange) {
      // Clear existing seats
      this.seats.forEach((seat) => seat.destroy());
      this.seats = [];
      this.arrangeSeatsInCircle();
      this.updateLabelPosition();
      this.table.cache({ pixelRatio: DEFAULTS.PERFORMANCE.PIXEL_RATIO }); // Re-cache for new radius
    }

    this.group.getLayer()?.batchDraw();
  }

  /**
   * Updates a specific seat's configuration within the table.
   *
   * @param seatIndex - Index of the seat to update
   * @param config - Partial seat configuration
   */
  public updateSeat(seatIndex: number, config: Partial<RoundTableData['seats'][0]>): void {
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
   * Highlights the table with the specified color.
   *
   * @param color - Stroke color for highlight (defaults to blue)
   */
  highlight(color: string = DEFAULTS.SEAT.HIGHLIGHT.COLOR): void {
    this.table.stroke(color);
    this.table.strokeWidth(DEFAULTS.SEAT.HIGHLIGHT.STROKE_WIDTH);
    this.table.cache({ pixelRatio: 3 });
    this.group.getLayer()?.batchDraw();
  }

  /**
   * Removes the highlight from the table and restores original styling.
   */
  unhighlight(): void {
    this.table.stroke(DEFAULTS.TABLE.ROUND.STROKE_COLOR);
    this.table.strokeWidth(DEFAULTS.TABLE.ROUND.STROKE_WIDTH);
    this.table.cache({ pixelRatio: 3 });
    this.group.getLayer()?.batchDraw();
  }

  /**
   * Destroys the table and all its child seats.
   */
  destroy(): void {
    this.seats = [];
    this.group.destroy();
  }
}
