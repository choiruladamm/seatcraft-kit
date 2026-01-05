import Konva from 'konva';
import { LayerManager } from './layer-manager';
import { SeatObject } from '../objects/seat';
import {
  Seat,
  Table,
  RoundTable as RoundTableData,
  RectangularTable as RectangularTableData,
  RoundTableSeatCount,
  RectangularTableSeatConfiguration,
  ChartObject,
} from '../types/objects';
import { TableFactory } from '../objects/table-factory';
import { RoundTableObject } from '../objects/round-table';
import { RectangularTableObject } from '../objects/rectangular-table';
import { EditorConfig, SeatChartData } from '../types';
import { SelectionManager, SelectableObject } from './selection-manager';
import {
  DEFAULTS,
  EVENTS,
  OBJECT_TYPES,
  OBJECT_NAMES,
  COLORS,
  METADATA_KEYS,
} from '../utils/constants';
import { haveIntersection } from '../utils/geometry';
import { HistoryManager } from './history-manager';
import {
  MoveObjectCommand,
  UpdateObjectCommand,
  AddObjectCommand,
  DeleteObjectCommand,
  UpdateTableSeatCommand,
  BatchLabelCommand,
} from './commands';
import { generateLabels, LabelConfig } from '../features/auto-label';
import packageJson from '../../package.json';

import { RulerManager } from './ruler-manager';

/**
 * SeatCraftEditor - Main editor class for creating and managing seating charts
 */
export class SeatCraftEditor {
  private stage!: Konva.Stage;
  private layerManager!: LayerManager;
  private selectionManager!: SelectionManager;
  private rulerManager!: RulerManager;
  private config: Required<EditorConfig>;
  private eventHandlers: Map<string, Function[]> = new Map();
  private objects: Map<string, SelectableObject> = new Map();
  private historyManager: HistoryManager;

  private selectionRect?: Konva.Rect;
  private selectionStart?: { x: number; y: number };

  constructor(config: EditorConfig) {
    this.config = {
      width: config.width || 800,
      height: config.height || 600,
      container: config.container,
      zoom: config.zoom || DEFAULTS.ZOOM.DEFAULT,
      grid: {
        enabled: config.grid?.enabled ?? true,
        size: config.grid?.size || DEFAULTS.GRID.SIZE,
        color: config.grid?.color || DEFAULTS.GRID.COLOR,
      },
    };

    this.initializeStage();
    this.layerManager = new LayerManager(this.stage);
    this.selectionManager = new SelectionManager();
    this.historyManager = new HistoryManager();
    // Initialize Rulers
    this.rulerManager = new RulerManager(this.stage);

    this.setupInteractions();
    this.renderGrid();
  }

  private initializeStage(): void {
    const container =
      typeof this.config.container === 'string'
        ? document.getElementById(this.config.container)
        : this.config.container;

    if (!container) {
      throw new Error('Container not found');
    }

    this.stage = new Konva.Stage({
      container: container as HTMLDivElement,
      width: this.config.width,
      height: this.config.height,
      draggable: true, // Enable panning
    });

    this.stage.scale({
      x: this.config.zoom,
      y: this.config.zoom,
    });

    // Ruler Update Triggers
    this.stage.on('dragmove', () => {
      this.rulerManager.draw();
    });

    // We also need to hook into zoom changes.
    // Since setZoom is the method we use, we'll update it there.
  }

  public toggleRulers(): void {
    this.rulerManager.toggle();
  }

  private setupInteractions(): void {
    this.stage.on('mousedown', (e) => {
      // Existing logic...
      const isRightClick = e.evt.button === 2;
      if (isRightClick) return;

      if (e.target === this.stage) {
        if (e.evt.shiftKey) {
          this.stage.draggable(false);
          this.startSelection();
        } else {
          this.selectionManager.clear();
          this.emit(EVENTS.SELECTION_CHANGED, []);
          this.layerManager.getMainLayer().batchDraw();

          this.stage.draggable(true);
          this.stage.container().style.cursor = 'grab';
        }
      }
    });

    this.stage.on('mousemove', () => {
      if (this.selectionRect && this.selectionStart) {
        const pos = this.stage.getPointerPosition();
        if (pos) {
          const currentX = (pos.x - this.stage.x()) / this.stage.scaleX();
          const currentY = (pos.y - this.stage.y()) / this.stage.scaleX();

          const x = Math.min(this.selectionStart.x, currentX);
          const y = Math.min(this.selectionStart.y, currentY);
          const width = Math.abs(this.selectionStart.x - currentX);
          const height = Math.abs(this.selectionStart.y - currentY);

          if (width > 5 || height > 5) {
            this.selectionRect.setAttrs({
              x,
              y,
              width,
              height,
              visible: true,
            });
            this.layerManager.getUILayer().batchDraw();
          }
        }
      }
    });

    this.stage.on('mouseup', () => {
      this.stage.container().style.cursor = 'default';
      this.stage.draggable(true); // Re-enable panning

      if (this.selectionRect && this.selectionRect.visible()) {
        const box = this.selectionRect.getClientRect();
        const intersecting: SelectableObject[] = [];

        this.objects.forEach((obj) => {
          const node = obj.getKonvaObject();
          // Use Konva's intersection check with stage coordinates
          const nodeBox = node.getClientRect();
          if (haveIntersection(box, nodeBox)) {
            intersecting.push(obj);
          }
        });

        intersecting.forEach((obj) => this.selectionManager.select(obj, true));
        this.emit(EVENTS.SELECTION_CHANGED, this.selectionManager.getSelection());
        this.layerManager.getMainLayer().batchDraw();
      }

      // Cleanup
      if (this.selectionRect) {
        this.selectionRect.destroy();
        this.selectionRect = undefined;
        this.selectionStart = undefined;
        this.layerManager.getUILayer().batchDraw();
      }
    });

    this.stage.on('wheel', (e) => {
      e.evt.preventDefault();

      const oldScale = this.stage.scaleX();
      const pointer = this.stage.getPointerPosition();

      if (!pointer) return;

      const mousePointTo = {
        x: (pointer.x - this.stage.x()) / oldScale,
        y: (pointer.y - this.stage.y()) / oldScale,
      };

      const direction = e.evt.deltaY > 0 ? -1 : 1;
      const newScale = Math.max(
        DEFAULTS.ZOOM.MIN,
        Math.min(DEFAULTS.ZOOM.MAX, oldScale * (1 + direction * DEFAULTS.ZOOM.STEP))
      );

      this.stage.scale({ x: newScale, y: newScale });

      const newPos = {
        x: pointer.x - mousePointTo.x * newScale,
        y: pointer.y - mousePointTo.y * newScale,
      };

      this.stage.position(newPos);
      this.stage.batchDraw();

      this.emit(EVENTS.ZOOM_CHANGED, newScale);
    });

    window.addEventListener('keydown', (e) => {
      // Delete/Backspace to remove selected objects
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const selection = this.selectionManager.getSelection();
        if (selection.length > 0) {
          selection.forEach((obj) => this.deleteObject(obj.id));
        }
      }

      // Undo/Redo
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        this.undo();
      }

      if (
        (e.ctrlKey || e.metaKey) &&
        ((e.shiftKey && e.key.toLowerCase() === 'z') || e.key.toLowerCase() === 'y')
      ) {
        e.preventDefault();
        this.redo();
      }
    });
  }

  /**
   * Start the selection rectangle process
   */
  private startSelection(): void {
    const pos = this.stage.getPointerPosition();
    if (!pos) return;

    this.selectionStart = {
      x: (pos.x - this.stage.x()) / this.stage.scaleX(),
      y: (pos.y - this.stage.y()) / this.stage.scaleX(),
    };

    this.selectionRect = new Konva.Rect({
      x: this.selectionStart.x,
      y: this.selectionStart.y,
      width: 0,
      height: 0,
      fill: COLORS.UI.SELECTION_FILL,
      stroke: COLORS.UI.SELECTION_STROKE,
      strokeWidth: DEFAULTS.SELECTION.RECT.STROKE_WIDTH / this.stage.scaleX(), // Consistent line width regardless of zoom
      dash: DEFAULTS.SELECTION.RECT.DASH.map((d) => d / this.stage.scaleX()),
      name: OBJECT_NAMES.SELECTION_RECT,
      visible: false,
    });

    this.layerManager.getUILayer().add(this.selectionRect);
  }

  private renderGrid(): void {
    if (!this.config.grid.enabled) return;

    const backgroundLayer = this.layerManager.getBackgroundLayer();
    const gridSize = this.config.grid.size!;
    const color = this.config.grid.color!;

    for (let i = 0; i < this.config.width; i += gridSize) {
      backgroundLayer.add(
        new Konva.Line({
          points: [i, 0, i, this.config.height],
          stroke: color,
          strokeWidth: 1,
          listening: false, // Critical for performance
        })
      );
    }

    for (let i = 0; i < this.config.height; i += gridSize) {
      backgroundLayer.add(
        new Konva.Line({
          points: [0, i, this.config.width, i],
          stroke: color,
          strokeWidth: 1,
          listening: false, // Critical for performance
        })
      );
    }

    backgroundLayer.batchDraw();
  }

  /**
   * Adds an existing object to the editor.
   * Useful for loading data or undo/redo operations.
   */
  public addObject(object: SelectableObject, addToHistory: boolean = true): void {
    const node = object.getKonvaObject();
    this.objects.set(object.getData().id, object);
    this.setupObjectInteractions(node, object);
    this.layerManager.getMainLayer().add(node as Konva.Group);
    this.layerManager.getMainLayer().batchDraw();

    if (addToHistory) {
      this.historyManager.push(new AddObjectCommand(this, object as any));
    }

    this.emit(EVENTS.OBJECT_CREATED, object as any);
  }

  /**
   * Create a new seat at the specified position
   */
  createSeat(x: number, y: number, category?: string, addToHistory: boolean = true): SeatObject {
    const seat = new SeatObject({ x, y, category });
    this.addObject(seat, addToHistory);
    return seat;
  }

  /**
   * Add a table to the chart using the factory
   */
  /**
   * Add a table to the chart using the factory
   */
  addTable(
    data: Partial<RoundTableData | RectangularTableData>,
    addToHistory: boolean = true
  ): RoundTableObject | RectangularTableObject {
    const table = TableFactory.create(data);
    this.addObject(table, addToHistory);
    return table;
  }

  /**
   * Convenience method to create a round table
   */
  createRoundTable(x: number, y: number, seatCount?: RoundTableSeatCount): RoundTableObject {
    return this.addTable({
      type: OBJECT_TYPES.ROUND_TABLE,
      x,
      y,
      seatCount,
    }) as RoundTableObject;
  }

  /**
   * Convenience method to create a rectangular table
   */
  createRectangularTable(
    x: number,
    y: number,
    width?: number,
    height?: number,
    seatConfig?: RectangularTableSeatConfiguration
  ): RectangularTableObject {
    return this.addTable({
      type: OBJECT_TYPES.RECT_TABLE,
      x,
      y,
      width,
      height,
      seatConfig,
    }) as RectangularTableObject;
  }

  /**
   * Setup interactions for objects (drag, click, selection)
   */
  private setupObjectInteractions(node: Konva.Node, object: SelectableObject): void {
    const isTable =
      object.getData().type === OBJECT_TYPES.ROUND_TABLE ||
      object.getData().type === OBJECT_TYPES.RECT_TABLE;

    // Helper to find which seat was clicked/dragged if any
    const getTargetSeat = (
      evtTarget: Konva.Node
    ): { seat: SelectableObject; index: number } | null => {
      if (!isTable) return null;

      // The target might be a shape inside the seat group (Circle, Text)
      // We look up to find the Seat Group
      let seatGroup = evtTarget;
      while (seatGroup.parent && seatGroup.name() !== OBJECT_NAMES.SEAT) {
        seatGroup = seatGroup.parent;
      }

      if (seatGroup && seatGroup.name() === OBJECT_NAMES.SEAT) {
        // Find the corresponding SeatObject in the table
        const table = object as any; // RoundTableObject | RectangularTableObject
        const seats = table.getSeats() as SelectableObject[];
        const index = seats.findIndex((s) => s.getKonvaObject() === seatGroup);
        if (index !== -1) {
          return { seat: seats[index], index };
        }
      }
      return null;
    };

    node.on('click tap', (e: Konva.KonvaEventObject<MouseEvent>) => {
      e.cancelBubble = true; // Prevent stage click

      let targetObj = object;
      const targetSeat = getTargetSeat(e.target);

      if (targetSeat) {
        targetObj = targetSeat.seat;
      }

      if (e.evt.shiftKey) {
        this.selectionManager.toggle(targetObj);
      } else {
        this.selectionManager.select(targetObj, false);
      }

      this.emit(EVENTS.SELECTION_CHANGED, this.selectionManager.getSelection());
      this.layerManager.getMainLayer().batchDraw();
    });

    // Store initial positions for both root objects and nested seats
    let initialPositions = new Map<string, { x: number; y: number }>();

    node.on('dragstart', (e) => {
      let targetObj = object;
      const targetSeat = getTargetSeat(e.target);

      if (targetSeat) {
        targetObj = targetSeat.seat;
        // If we are dragging a seat, ensure the TABLE is NOT draggable if we want to isolate the seat
        // But Konva handles this: if child is draggable and we drag it, parent doesn't drag.
        // SeatObject group IS draggable.
      }

      // Handle selection logic regarding the drag target
      if (!this.selectionManager.isSelected(targetObj.id)) {
        if (!e.evt.shiftKey) {
          this.selectionManager.select(targetObj, false);
        } else {
          this.selectionManager.select(targetObj, true);
        }
        this.emit(EVENTS.SELECTION_CHANGED, this.selectionManager.getSelection());
      }

      const selection = this.selectionManager.getSelection();
      initialPositions.clear();

      selection.forEach((obj) => {
        const objNode = obj.getKonvaObject();
        initialPositions.set(obj.id, { x: objNode.x(), y: objNode.y() });

        // Optimize: If it's a root object, move to drag layer
        // If it's a nested seat, we CANNOT move to drag layer easily because it breaks parent transform
        // So we only move root objects to drag layer
        if (this.objects.has(obj.id)) {
          objNode.moveTo(this.layerManager.getDragLayer());
        }
      });

      this.layerManager.getMainLayer().batchDraw();
      this.layerManager.getDragLayer().batchDraw();
    });

    node.on('dragmove', () => {
      // We only manually move other objects if the dragged node corresponds to our primary selection context
      // Simplified: Just blindly follow delta
      // Actually complex for nested vs root.
      // If we drag a specific seat, e.target is that seat group.

      // Calculate delta
      // This part is tricky because we might need to know WHO caused the drag
      // For now, let's rely on Konva's default drag behavior for the primary target
      // and only support multi-drag if logic permits.
      // Given the complexity, let's assume single drag for nested seats for this iteration.

      this.layerManager.getDragLayer().batchDraw();
      this.layerManager.getMainLayer().batchDraw(); // For nested seats remaining in main layer
    });

    node.on('dragend', () => {
      const selection = this.selectionManager.getSelection();

      selection.forEach((obj) => {
        const objNode = obj.getKonvaObject();

        // Restore to main layer if it was a root object
        if (this.objects.has(obj.id)) {
          objNode.moveTo(this.layerManager.getMainLayer());
        }

        // History tracking
        const startPos = initialPositions.get(obj.id);
        if (startPos) {
          const hasMoved =
            Math.abs(objNode.x() - startPos.x) > 0.1 || Math.abs(objNode.y() - startPos.y) > 0.1;

          if (hasMoved) {
            // Check if this is a nested seat
            const isRoot = this.objects.has(obj.id);

            if (isRoot) {
              this.historyManager.push(
                new MoveObjectCommand(this, obj.id, startPos, { x: objNode.x(), y: objNode.y() })
              );
            } else {
              // It's a nested object (Seat). Check if it belongs to a table we know.
              // We need to find its parent table to construct the command.
              // We can use the metadata or search.
              const data = obj.getData();
              const tableId = data.metadata?.[METADATA_KEYS.TABLE_ID];
              const seatIndex = data.metadata?.[METADATA_KEYS.SEAT_INDEX];

              if (tableId && typeof seatIndex === 'number') {
                // Create UpdateTableSeatCommand for x/y
                // Note: oldConfig/newConfig is partial seat data
                this.historyManager.push(
                  new UpdateTableSeatCommand(
                    this,
                    tableId,
                    seatIndex,
                    { x: startPos.x, y: startPos.y },
                    { x: objNode.x(), y: objNode.y() }
                  )
                );

                // Also update the internal data of the table immediately?
                // The seat itself is updated (it moved).
                // But the parent Table object's data.seats array might be stale if we don't sync.
                // The UpdateTableSeatCommand execute() calls updateTableSeat which syncs it.
                // But we just pushed it, we didn't execute it (action already happened via drag).
                // We should verify the Table object syncs this change.
                // RoundTableObject updateSeat calls updateConfig on seat AND updates data.seats.
                // We should manually sync here if the command doesn't run "execute" on creation.
                this.updateTableSeat(tableId, seatIndex, { x: objNode.x(), y: objNode.y() }, false);
              }
            }
          }
        }

        this.emit(EVENTS.OBJECT_MODIFIED, obj);
      });

      this.layerManager.getMainLayer().batchDraw();
      this.layerManager.getDragLayer().batchDraw();
    });
  }

  /**
   * Set zoom level
   */
  setZoom(level: number): void {
    const newScale = Math.max(DEFAULTS.ZOOM.MIN, Math.min(DEFAULTS.ZOOM.MAX, level));
    this.stage.scale({ x: newScale, y: newScale });

    // Update rulers
    if (this.rulerManager) {
      this.rulerManager.draw();
    }

    this.stage.batchDraw();
    this.emit(EVENTS.ZOOM_CHANGED, newScale);
  }

  /**
   * Get current zoom level
   */
  getZoom(): number {
    return this.stage.scaleX();
  }

  /**
   * Event system - Register event handler
   */
  on(event: string, handler: Function): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event)!.push(handler);
  }

  /**
   * Event system - Unregister event handler
   */
  off(event: string, handler: Function): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  private emit(event: string, data?: unknown): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach((handler) => handler(data));
    }
  }

  /**
   * Updates an object programmatically by its ID.
   *
   * @param id - The ID of the object to update
   * @param config - Partial data to update
   */
  /**
   * Updates an object programmatically by its ID.
   *
   * @param id - The ID of the object to update
   * @param config - Partial data to update
   * @param addToHistory - Whether to record this action in history
   */
  public updateObject(
    id: string,
    config: Partial<ChartObject>,
    addToHistory: boolean = true
  ): void {
    const object = this.objects.get(id);
    if (!object) {
      console.warn(`Object with ID "${id}" not found.`);
      return;
    }

    if (addToHistory) {
      // Capture old state for potentially changed properties
      const oldConfig: Record<string, any> = {};
      const data = object.getData();
      Object.keys(config).forEach((key) => {
        oldConfig[key] = data[key as keyof typeof data];
      });

      this.historyManager.push(new UpdateObjectCommand(this, id, oldConfig, config));
    }

    // Call updateConfig on the object
    // We cast to any because all our objects now implement updateConfig
    (object as any).updateConfig(config);

    this.emit(EVENTS.OBJECT_MODIFIED, { id, config });
  }

  /**
   * Updates a specific seat within a table
   */
  public updateTableSeat(
    tableId: string,
    seatIndex: number,
    config: Record<string, any>,
    addToHistory: boolean = true
  ): void {
    const object = this.objects.get(tableId);
    if (!object) {
      console.warn(`Object with ID "${tableId}" not found.`);
      return;
    }

    // Check if object is a table with updateSeat method
    // We cast to any to access the method we know exists on Round/Rect Tables
    const table = object as any;
    if (typeof table.updateSeat !== 'function') {
      console.warn(`Object "${tableId}" does not support seat updates.`);
      return;
    }

    if (addToHistory) {
      // Capture old seat state
      const tableData = table.getData(); // Assumes getData returns up-to-date seats
      const seatData = tableData.seats[seatIndex];

      if (!seatData) {
        console.warn(`Seat at index ${seatIndex} not found in table "${tableId}".`);
        return;
      }

      const oldConfig: Record<string, any> = {};
      Object.keys(config).forEach((key) => {
        oldConfig[key] = seatData[key];
      });

      this.historyManager.push(
        new UpdateTableSeatCommand(this, tableId, seatIndex, oldConfig, config)
      );
    }

    table.updateSeat(seatIndex, config);
    this.emit(EVENTS.OBJECT_MODIFIED, { id: tableId, seatIndex, config });
  }

  /**
   * Deletes an object by ID
   */
  public deleteObject(id: string, addToHistory: boolean = true): void {
    const object = this.objects.get(id);
    if (!object) return;

    if (addToHistory) {
      this.historyManager.push(new DeleteObjectCommand(this, object as any));
    }

    this.objects.delete(id);
    this.selectionManager.deselect(id);
    object.destroy();
    this.layerManager.getMainLayer().batchDraw();
    this.emit(EVENTS.OBJECT_DELETED, id);
  }

  /**
   * Get an object by ID
   */
  public getObject(id: string): SelectableObject | undefined {
    return this.objects.get(id);
  }

  /**
   * Undo the last action
   */
  public undo(): void {
    if (this.historyManager.canUndo) {
      this.historyManager.undo();
      this.layerManager.getMainLayer().batchDraw();
    }
  }

  /**
   * Redo the last undone action
   */
  public redo(): void {
    if (this.historyManager.canRedo) {
      this.historyManager.redo();
      this.layerManager.getMainLayer().batchDraw();
    }
  }

  /**
   * Exports the entire seating chart as a JSON object.
   *
   * @returns {SeatChartData} The serialized chart data
   */
  public toJSON(): SeatChartData {
    const seats: Seat[] = [];
    const tables: Table[] = [];

    this.objects.forEach((obj) => {
      const data = obj.getData();
      if (data.type === OBJECT_TYPES.SEAT) {
        seats.push(data as Seat);
      } else {
        tables.push(data as Table);
      }
    });

    return {
      version: packageJson.version,
      metadata: {
        title: 'Untitled Chart',
        venue: '',
        capacity: seats.length, // Simple capacity calculation
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      canvas: {
        width: this.config.width,
        height: this.config.height,
        zoom: this.getZoom(),
        panOffset: this.stage.position(),
      },
      categories: [...DEFAULTS.CATEGORIES], // Should be dynamic in future
      seats,
      tables,
    };
  }

  /**
   * Loads a seating chart from a JSON object.
   * This will clear the current stage and replace it with the provided data.
   *
   * @param data - The chart data to load
   */
  public loadJSON(data: SeatChartData): void {
    // 1. Clear current state
    this.objects.forEach((obj) => obj.destroy());
    this.objects.clear();
    this.selectionManager.clear(); // Fixed method name from clearSelection to clear (based on typical API, verified in setupInteractions usage)

    data.tables.forEach((tableData) => {
      const table = TableFactory.create(tableData);
      this.objects.set(table.getData().id, table);
      const node = table.getKonvaObject();
      this.layerManager.getMainLayer().add(node); // Changed addToMainLayer to getMainLayer().add
      this.setupObjectInteractions(node, table);
    });

    data.seats.forEach((seatData) => {
      const seat = new SeatObject(seatData);
      this.objects.set(seat.getData().id, seat);
      const node = seat.getKonvaObject();
      this.layerManager.getMainLayer().add(node);
      this.setupObjectInteractions(node, seat);
    });

    if (data.canvas) {
      this.setZoom(data.canvas.zoom);
      this.stage.position(data.canvas.panOffset);
    }

    this.layerManager.getMainLayer().batchDraw();
    this.emit('chart:loaded', { data }); // Using string literal as planned
  }

  /**
   * Auto-label selected seats
   */
  public autoLabelSelected(config: LabelConfig): void {
    const selection = this.selectionManager.getSelection();
    if (selection.length === 0) return;

    // Generate new label map
    const updates = generateLabels(selection, config);
    if (updates.size === 0) return;

    // Capture old labels for undo
    const commandUpdates = new Map<string, { oldLabel: string; newLabel: string }>();

    updates.forEach((newLabel, id) => {
      const obj = this.objects.get(id);
      if (obj) {
        const data = obj.getData();
        commandUpdates.set(id, {
          oldLabel: data.label,
          newLabel: newLabel,
        });
      }
    });

    // Execute updates via new BatchLabelCommand
    if (commandUpdates.size > 0) {
      const command = new BatchLabelCommand(this, commandUpdates);
      command.execute(); // Apply changes first
      this.historyManager.push(command); // Then verify push to stack
    }

    this.layerManager.getMainLayer().batchDraw();
  }

  /**
   * Placeholder for exportJSON - Use toJSON instead.
   * @deprecated Use toJSON()
   */
  public exportJSON(): SeatChartData {
    return this.toJSON();
  }

  /**
   * Export the chart as an image (Data URL)
   * @param options Export options
   */
  public exportAsImage(
    options: { pixelRatio?: number; mimeType?: string; quality?: number } = {}
  ): string {
    return this.stage.toDataURL({
      pixelRatio: options.pixelRatio || 2, // Default to 2x for high DPI
      mimeType: options.mimeType || 'image/png',
      quality: options.quality || 1,
    });
  }

  /**
   * Destroy editor and cleanup
   */
  destroy(): void {
    this.stage.destroy();
  }
}
