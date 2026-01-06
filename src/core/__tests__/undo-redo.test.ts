import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { SeatCraftEditor } from '../seatcraft-editor';

// Mock Konva (using the same mock as seat-craft-editor.test.ts)
// In a real project we might extract this to a setup file
vi.mock('konva', () => {
  // Simplified Mock for this test context
  // Helper to store attributes safely

  return {
    default: {
      Stage: class {
        constructor(attrs: any) {
          (this as any)._attrs = attrs;
        }
        container() {
          return { style: { cursor: '' } };
        }
        add() {}
        on() {}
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
        x() {
          return (this as any)._attrs?.x || 0;
        }
        y() {
          return (this as any)._attrs?.y || 0;
        }
        width() {
          return 100;
        }
        height() {
          return 100;
        }
        toDataURL() {
          return '';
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
        constructor(attrs: any) {
          (this as any)._attrs = attrs;
        }
        on() {}
        add() {}
        destroy() {}
        moveTo() {}
        x(val?: number) {
          if (val !== undefined) {
            (this as any)._attrs = { ...(this as any)._attrs, x: val };
            return this;
          }
          return (this as any)._attrs?.x || 0;
        }
        y(val?: number) {
          if (val !== undefined) {
            (this as any)._attrs = { ...(this as any)._attrs, y: val };
            return this;
          }
          return (this as any)._attrs?.y || 0;
        }
        rotation(_val?: number) {
          return 0;
        }
        getLayer() {
          return { batchDraw: vi.fn() };
        }
        getStage() {
          return { getPointerPosition: () => ({ x: 0, y: 0 }) };
        }
        setAttrs(attrs: any) {
          (this as any)._attrs = { ...(this as any)._attrs, ...attrs };
        }
        scaleX() {
          return 1;
        }
        visible() {
          return true;
        }
        getClientRect() {
          return { x: 0, y: 0, width: 0, height: 0 };
        }
      },
      Circle: class {
        constructor(attrs: any) {
          (this as any)._attrs = attrs;
        }
        on() {}
        destroy() {}
        setAttrs(attrs: any) {
          (this as any)._attrs = { ...(this as any)._attrs, ...attrs };
        }
        fill() {}
        stroke() {}
        strokeWidth() {}
        cache() {}
        shadowColor() {}
        shadowBlur() {}
        shadowOffset() {}
        shadowOpacity() {}
        perfectDrawEnabled() {}
      },
      Rect: class {
        constructor(attrs: any) {
          (this as any)._attrs = attrs;
        }
        on() {}
        destroy() {}
        setAttrs(attrs: any) {
          (this as any)._attrs = { ...(this as any)._attrs, ...attrs };
        }
        stroke() {}
        strokeWidth() {}
        cache() {}
        width(_val?: number) {
          return 10;
        }
        height(_val?: number) {
          return 10;
        }
        fill() {}
        cornerRadius() {}
        shadowColor() {}
        shadowBlur() {}
        shadowOffset() {}
        shadowOpacity() {}
        perfectDrawEnabled() {}
        visible() {
          return false;
        }
        getClientRect() {
          return { x: 0, y: 0, width: 0, height: 0 };
        }
        fillPatternImage() {}
        fillPatternScale() {}
        fillPatternOffset() {}
        listening() {}
      },
      Text: class {
        constructor(attrs: any) {
          (this as any)._attrs = attrs;
        }
        on() {}
        destroy() {}
        setAttrs(attrs: any) {
          (this as any)._attrs = { ...(this as any)._attrs, ...attrs };
        }
        text(_val?: string) {
          return '';
        }
        width() {
          return 10;
        }
        height() {
          return 10;
        }
        offsetX() {}
        offsetY() {}
        x() {}
        y() {}
        fill() {}
        listening() {}
        perfectDrawEnabled() {}
      },
      Line: class {
        destroy() {}
      },
    },
  };
});

describe('SeatCraftEditor Undo/Redo', () => {
  let editor: SeatCraftEditor;
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    container.id = 'test-container';
    document.body.appendChild(container);

    editor = new SeatCraftEditor({
      container: 'test-container',
      width: 800,
      height: 600,
    });
  });

  afterEach(() => {
    document.body.removeChild(container);
  });

  it('should undo and redo object creation', () => {
    // 1. Create a seat
    const seat = editor.createSeat(100, 100);
    const id = seat.getData().id;

    expect(editor.getObject(id)).toBeDefined();

    // 2. Undo
    editor.undo();
    expect(editor.getObject(id)).toBeUndefined();

    // 3. Redo
    editor.redo();
    const redoneSeat = editor.getObject(id);
    expect(redoneSeat).toBeDefined();
    expect(redoneSeat?.getData().x).toBe(100);
  });

  it('should undo and redo property updates', () => {
    const seat = editor.createSeat(100, 100);
    const id = seat.getData().id;

    // 1. Update
    editor.updateObject(id, { x: 200, label: 'Changed' });
    expect(editor.getObject(id)?.getData().x).toBe(200);
    expect(editor.getObject(id)?.getData().label).toBe('Changed');

    // 2. Undo
    editor.undo();
    expect(editor.getObject(id)?.getData().x).toBe(100);
    expect(editor.getObject(id)?.getData().label).not.toBe('Changed'); // Should be default (empty or generated)

    // 3. Redo
    editor.redo();
    expect(editor.getObject(id)?.getData().x).toBe(200);
    expect(editor.getObject(id)?.getData().label).toBe('Changed');
  });

  it('should undo and redo deletion', () => {
    const seat = editor.createSeat(100, 100);
    const id = seat.getData().id;

    // 1. Delete
    editor.deleteObject(id);
    expect(editor.getObject(id)).toBeUndefined();

    // 2. Undo
    editor.undo();
    expect(editor.getObject(id)).toBeDefined();

    // 3. Redo
    editor.redo();
    expect(editor.getObject(id)).toBeUndefined();
  });

  it('should handle circular history correctly', () => {
    // Create -> Undo -> Create New
    // The first creation should be lost from redo stack

    const s1 = editor.createSeat(10, 10);
    const id1 = s1.getData().id;
    editor.undo(); // s1 gone

    const s2 = editor.createSeat(20, 20);
    const id2 = s2.getData().id;

    expect(editor.getObject(id1)).toBeUndefined();
    expect(editor.getObject(id2)).toBeDefined();

    editor.redo(); // Should do nothing, because stack cleared
    expect(editor.getObject(id1)).toBeUndefined();
  });

  it('should preserve seat IDs when undoing/redoing table creation', () => {
    const table = editor.createRoundTable(200, 200);
    const tableId = table.id;
    const seatId = table.getSeats()[0].id;

    // Undo creation
    editor.undo();
    expect(editor.getObject(tableId)).toBeUndefined();

    // Redo creation
    editor.redo();

    const restoredTable = editor.getObject(tableId) as any;
    expect(restoredTable).toBeDefined();

    // Check if the seat ID is preserved
    const restoredSeatId = restoredTable.getSeats()[0].id;
    expect(restoredSeatId).toBe(seatId);

    // Check if label is preserved
    // Access the private label or checking the konva objects
    // Since we can't access private members easily in tests without any casts or getters
    // checking data.label is a proxy.
    const restoredSeatData = restoredTable.getSeats()[0].getData();
    expect(restoredSeatData.label).toBeDefined();
    expect(restoredSeatData.label).not.toBe('');
  });

  it('should preserve seat IDs when undoing/redoing rectangular table creation', () => {
    const table = editor.createRectangularTable(200, 200);
    const tableId = table.id;
    const seatId = table.getData().seats[0].id;

    // Undo
    editor.undo();
    expect(editor.getObject(tableId)).toBeUndefined();

    // Redo
    editor.redo();

    const restoredTable = editor.getObject(tableId) as any;
    expect(restoredTable).toBeDefined();

    // Check ID
    const restoredSeatId = restoredTable.getData().seats[0].id;
    expect(restoredSeatId).toBe(seatId);
  });

  it('should undo and redo seat property changes within a table', () => {
    const table = editor.createRoundTable(100, 100);
    const tableId = table.id;
    const seatIndex = 0;
    const initialLabel = table.getSeats()[seatIndex].getData().label;
    const newLabel = 'VIP-Seat';

    // Update Seat
    editor.updateTableSeat(tableId, seatIndex, { label: newLabel });

    // Verify Update
    expect(table.getSeats()[seatIndex].getData().label).toBe(newLabel);

    // Undo
    editor.undo();
    expect(table.getSeats()[seatIndex].getData().label).toBe(initialLabel);

    // Redo
    editor.redo();
    expect(table.getSeats()[seatIndex].getData().label).toBe(newLabel);
  });

  it('should undo and redo seat movement within a table', () => {
    const table = editor.createRoundTable(100, 100);
    const tableId = table.id;
    const seatIndex = 0;
    const seat = table.getSeats()[seatIndex];
    const initialPos = { x: seat.getData().x, y: seat.getData().y };
    const newPos = { x: initialPos.x + 10, y: initialPos.y + 10 };

    // Simulate movement via updateTableSeat (which is what dragend calls)
    editor.updateTableSeat(tableId, seatIndex, newPos);

    // Verify Movement
    expect(seat.getData().x).toBe(newPos.x);
    expect(seat.getData().y).toBe(newPos.y);

    // Undo
    editor.undo();
    expect(seat.getData().x).toBe(initialPos.x);
    expect(seat.getData().y).toBe(initialPos.y);

    // Redo
    editor.redo();
    expect(seat.getData().x).toBe(newPos.x);
    expect(seat.getData().y).toBe(newPos.y);
  });
});
