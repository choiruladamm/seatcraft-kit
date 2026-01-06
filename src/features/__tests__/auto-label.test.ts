import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { SeatCraftEditor } from '../../core/seatcraft-editor';
import { sortSeatsSpatially, LabelConfig } from '../auto-label';
import { SeatObject } from '../../objects/seat';

// Reuse the same Konva Mock pattern
vi.mock('konva', () => {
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
          return 0;
        }
        y() {
          return 0;
        }
        width() {
          return 800;
        }
        height() {
          return 600;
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
          return val !== undefined ? ((this as any)._attrs.x = val) : (this as any)._attrs?.x || 0;
        }
        y(val?: number) {
          return val !== undefined ? ((this as any)._attrs.y = val) : (this as any)._attrs?.y || 0;
        }
        position() {
          return { x: this.x(), y: this.y() };
        }
        rotation() {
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
        getClientRect() {
          return { x: this.x(), y: this.y(), width: 10, height: 10 };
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
        text() {}
        width() {
          return 10;
        }
        height() {
          return 10;
        }
        offsetX() {
          return 0;
        }
        offsetY() {
          return 0;
        }
        x(val?: number) {
          return val !== undefined ? ((this as any)._attrs.x = val) : (this as any)._attrs?.x || 0;
        }
        y(val?: number) {
          return val !== undefined ? ((this as any)._attrs.y = val) : (this as any)._attrs?.y || 0;
        }
        listening() {}
      },
      Line: class {
        destroy() {}
      },
      Rect: class {
        constructor(attrs: any) {
          (this as any)._attrs = attrs;
        }
        destroy() {}
        setAttrs(attrs: any) {
          (this as any)._attrs = { ...(this as any)._attrs, ...attrs };
        }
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
    },
  };
});

describe('Auto-Labeling Feature', () => {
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

  it('should sort seats spatially (Left-to-Right, Top-to-Bottom)', () => {
    // Create seats in random order
    const s1 = new SeatObject({ x: 100, y: 100 }); // Row 1 Col 2
    const s2 = new SeatObject({ x: 50, y: 100 }); // Row 1 Col 1
    const s3 = new SeatObject({ x: 50, y: 200 }); // Row 2 Col 1

    const sorted = sortSeatsSpatially([s1, s3, s2]);

    expect(sorted[0]).toBe(s2); // 50, 100
    expect(sorted[1]).toBe(s1); // 100, 100
    expect(sorted[2]).toBe(s3); // 50, 200
  });

  it('should apply batch labels to selected seats', () => {
    const s1 = editor.createSeat(50, 100);
    const s2 = editor.createSeat(100, 100);
    const s3 = editor.createSeat(150, 100);

    // Select all
    // We need to access selection manager to mock selection
    // Since it's private, we simulate selection by...
    // Wait, we can't easily access private selectionManager.
    // But we can trigger selection via interaction or if we expose a method.
    // OR we can use the public `select` method if we had one on the manager, but it's internal to editor.
    // However, we can use `setupObjectInteractions`'s click handler logic if we could trigger it.
    // Better way: Cast to any to access selectionManager for testing purposes.
    (editor as any).selectionManager.select(s1);
    (editor as any).selectionManager.select(s2, true); // multiselect
    (editor as any).selectionManager.select(s3, true);

    const config: LabelConfig = {
      prefix: 'A-',
      startNumber: 1,
    };

    editor.autoLabelSelected(config);

    expect(s1.getData().label).toBe('A-1');
    expect(s2.getData().label).toBe('A-2');
    expect(s3.getData().label).toBe('A-3');
  });

  it('should undo and redo batch labeling', () => {
    const s1 = editor.createSeat(50, 100);
    const s2 = editor.createSeat(100, 100);

    // Set initial labels
    editor.updateObject(s1.id, { label: 'Old-1' });
    editor.updateObject(s2.id, { label: 'Old-2' });

    // Select and Batch Label
    (editor as any).selectionManager.select(s1);
    (editor as any).selectionManager.select(s2, true);

    editor.autoLabelSelected({ prefix: 'New-', startNumber: 1 });

    expect(s1.getData().label).toBe('New-1');
    expect(s2.getData().label).toBe('New-2');

    // Undo
    editor.undo();
    expect(s1.getData().label).toBe('Old-1');
    expect(s2.getData().label).toBe('Old-2');

    // Redo
    editor.redo();
    expect(s1.getData().label).toBe('New-1');
    expect(s2.getData().label).toBe('New-2');
  });

  it('should ignore non-seat objects (tables) during auto-labeling', () => {
    const seat = editor.createSeat(100, 100);
    const table = editor.createRoundTable(200, 200);

    (editor as any).selectionManager.select(seat);
    (editor as any).selectionManager.select(table, true);

    editor.autoLabelSelected({ prefix: 'X-', startNumber: 1 });

    expect(seat.getData().label).toBe('X-1');
    // Table should stay untouched (or at least not labelled as X-2)
    // The current implementation of generateLabels filters for OBJECT_TYPES.SEAT
    // So table is ignored.
    expect(table.getData().label).not.toBe('X-2');
  });
});
