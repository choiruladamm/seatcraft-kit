import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { SeatCraftEditor } from '../seatcraft-editor';
import { OBJECT_TYPES } from '../../utils/constants';
import { RoundTable as RoundTableData } from '../../types/objects';

// Mock Konva classes
vi.mock('konva', () => {
  return {
    default: {
      Stage: class {
        _container: any;
        constructor() {
          this._container = { style: { cursor: '' } };
        }
        container() {
          return this._container;
        }
        add() {}
        on(_evt: string, _cb: Function) {}
        destroy() {}
        scale() {}
        scaleX() {
          return 1;
        }
        scaleY() {
          return 1;
        }
        position() {
          return { x: 0, y: 0 };
        }
        batchDraw() {}
        draggable() {}
        dragBoundFunc() {}
        zIndex() {}
        getPointerPosition() {
          return { x: 0, y: 0 };
        }
        toDataURL() {
          return 'data:image/png;base64,mock';
        }
        width(_val?: number) {
          return 800;
        }
        height(_val?: number) {
          return 600;
        }
        x() {
          return 0;
        }
        y() {
          return 0;
        }
      },
      Layer: class {
        add() {}
        batchDraw() {}
        destroy() {}
        zIndex() {}
        destroyChildren() {}
      },
      Group: class {
        on() {}
        add() {}
        destroy() {}
        getClientRect() {
          return { x: 0, y: 0, width: 10, height: 10 };
        }
        moveTo() {}
        x(val?: number) {
          return val !== undefined ? this : 0;
        }
        y(val?: number) {
          return val !== undefined ? this : 0;
        }
        rotation(val?: number) {
          return val !== undefined ? this : 0;
        }
        getStage() {}
        name() {}
        setAttrs() {}
        getLayer() {
          return { batchDraw: vi.fn() };
        }
      },
      Circle: class {
        on() {}
        destroy() {}
        setAttrs() {}
        fill() {}
        stroke() {}
        strokeWidth() {}
        shadowColor() {}
        shadowBlur() {}
        shadowOffset() {}
        shadowOpacity() {}
        perfectDrawEnabled() {}
        cache() {}
      },
      Rect: class {
        on() {}
        destroy() {}
        setAttrs() {}
        visible() {
          return false;
        }
        getClientRect() {
          return { x: 0, y: 0, width: 10, height: 10 };
        }
        cache() {}
        fillPatternImage() {}
        fillPatternScale() {}
        fillPatternOffset() {}
        listening() {}
      },
      Text: class {
        on() {}
        destroy() {}
        setAttrs() {}
        text(val?: string) {
          return val !== undefined ? this : '';
        }
        width() {
          return 20;
        }
        height() {
          return 10;
        }
        offsetX(_val?: number) {
          return this;
        }
        offsetY(_val?: number) {
          return this;
        }
        x(val?: number) {
          return val !== undefined ? this : 0;
        }
        y(val?: number) {
          return val !== undefined ? this : 0;
        }
        fill() {}
        listening() {}
      },
      Line: class {
        destroy() {}
      },
    },
  };
});

describe('SeatCraftEditor', () => {
  let editor: SeatCraftEditor;
  let container: HTMLDivElement;

  beforeEach(() => {
    // Setup a mock container
    container = document.createElement('div');
    container.id = 'editor-container';
    document.body.appendChild(container);

    editor = new SeatCraftEditor({
      container: 'editor-container',
      width: 800,
      height: 600,
    });
  });

  afterEach(() => {
    document.body.removeChild(container);
    vi.clearAllMocks();
  });

  it('should initialize correctly', () => {
    expect(editor).toBeDefined();
    expect(editor.getZoom()).toBe(1);
  });

  it('should create and update a seat object', () => {
    const seat = editor.createSeat(100, 100, 'Regular');
    const id = seat.getData().id;

    expect(seat.getData().x).toBe(100);
    expect(seat.getData().y).toBe(100);

    const updateSpy = vi.fn();
    editor.on('object:modified', updateSpy);

    editor.updateObject(id, { x: 200, label: 'VIP-1' });

    expect(seat.getData().x).toBe(200);
    expect(seat.getData().label).toBe('VIP-1');
    expect(updateSpy).toHaveBeenCalled();
  });

  it('should export state to JSON', () => {
    editor.createSeat(50, 50, 'A');
    editor.createRoundTable(200, 200, 4);

    const json = editor.toJSON();

    expect(json.version).toBeDefined();
    expect(json.seats.length).toBe(1);
    expect(json.tables.length).toBe(1);
    expect(json.tables[0].type).toBe(OBJECT_TYPES.ROUND_TABLE);
  });

  it('should load state from JSON', () => {
    const mockData = {
      version: '1.0.0',
      metadata: { title: 'Test', venue: 'Venue', capacity: 10, createdAt: '', updatedAt: '' },
      canvas: { width: 800, height: 600, zoom: 1, panOffset: { x: 0, y: 0 } },
      categories: [],
      seats: [
        {
          id: 's1',
          type: 'seat',
          x: 10,
          y: 10,
          label: 'S1',
          category: 'Standard',
          status: 'available',
        },
      ],
      tables: [],
    } as any;

    editor.loadJSON(mockData);

    const json = editor.toJSON();
    expect(json.seats.length).toBe(1);
    expect(json.seats[0].id).toBe('s1');
  });

  it('should perform full round-trip persistence (Tables + Seats)', () => {
    // 1. Setup initial state with mixed objects
    editor.createSeat(50, 50, 'Standard');
    editor.createRoundTable(200, 200, 4); // Creates 1 table + 4 seats
    editor.createRectangularTable(400, 400); // Creates 1 table + seats (default config)

    // 2. Export
    const initialExport = editor.toJSON();
    const initialSeatCount = initialExport.seats.length;
    const initialTableCount = initialExport.tables.length;

    expect(initialTableCount).toBe(2);
    // 1 independent seat. Table seats are nested in tables array.
    expect(initialSeatCount).toBe(1);

    // Verify table seats are inside table data
    const initialRoundTable = initialExport.tables.find(
      (t) => t.type === OBJECT_TYPES.ROUND_TABLE
    ) as RoundTableData;
    expect(initialRoundTable.seats.length).toBe(4);

    // 3. Clear and Load (simulate fresh start)
    editor.loadJSON(initialExport);

    // 4. Verify Re-hydrated state
    const rehydratedExport = editor.toJSON();

    expect(rehydratedExport.tables.length).toBe(initialTableCount);
    expect(rehydratedExport.seats.length).toBe(initialSeatCount);

    // Use type assertions or checks to verify specific properties if needed
    const finalRoundTable = rehydratedExport.tables.find(
      (t) => t.type === OBJECT_TYPES.ROUND_TABLE
    );
    expect(finalRoundTable).toBeDefined();
    expect(finalRoundTable?.x).toBe(200);
  });

  it('should export as image data URL', () => {
    const dataUrl = editor.exportAsImage({ pixelRatio: 2 });
    expect(dataUrl).toContain('data:image/png');
  });

  describe('Resize Functionality', () => {
    it('should resize with explicit dimensions', () => {
      const stage = (editor as any).stage;
      const stageWidthSpy = vi.spyOn(stage, 'width');
      const stageHeightSpy = vi.spyOn(stage, 'height');

      editor.resize(1200, 900);

      expect(stageWidthSpy).toHaveBeenCalledWith(1200);
      expect(stageHeightSpy).toHaveBeenCalledWith(900);
      expect(editor.toJSON().canvas.width).toBe(1200);
    });

    it('should resize using container dimensions if no arguments provided', () => {
      const stage = (editor as any).stage;
      const containerNode = stage.container();

      // Mock clientWidth/Height
      Object.defineProperties(containerNode, {
        clientWidth: { value: 1024, configurable: true },
        clientHeight: { value: 768, configurable: true },
      });

      const stageWidthSpy = vi.spyOn(stage, 'width');
      const stageHeightSpy = vi.spyOn(stage, 'height');

      editor.resize();

      expect(stageWidthSpy).toHaveBeenCalledWith(1024);
      expect(stageHeightSpy).toHaveBeenCalledWith(768);
    });
  });
});
