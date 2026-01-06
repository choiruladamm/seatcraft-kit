import { describe, it, expect, beforeEach } from 'vitest';
import { SeatCraftEditor } from '../seatcraft-editor';
import { EVENTS } from '../../utils/constants';

describe('SeatCraftEditor Integration (Selection)', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    container.id = 'editor-container';
    document.body.appendChild(container);
  });

  it('should register and select a new seat', () => {
    const editor = new SeatCraftEditor({ container: 'editor-container' });
    const seat = editor.createSeat(100, 100);

    // Verify it's in the objects map (internal check via interaction)
    // We can't easily trigger DOM events in this environment without complex mocking,
    // but we can check if the editor emits selection events.

    // Let's mock a click on the seat
    const node = seat.getKonvaObject();
    node.fire('click', { evt: { shiftKey: false } }, true);

    // Use a listener to verify selection changed
    let selectedIds: string[] = [];
    editor.on(EVENTS.SELECTION_CHANGED, ({ selection }: any) => {
      selectedIds = selection.map((obj: any) => obj.id);
    });

    node.fire('click', { evt: { shiftKey: false } }, true);
    expect(selectedIds).toContain(seat.getData().id);
  });

  it('should handle multi-selection via Shift+Click', () => {
    const editor = new SeatCraftEditor({ container: 'editor-container' });
    const seat1 = editor.createSeat(100, 100);
    const seat2 = editor.createSeat(200, 200);

    let currentSelectionSize = 0;
    editor.on(EVENTS.SELECTION_CHANGED, ({ selection }: any) => {
      currentSelectionSize = selection.length;
    });

    // Click first seat
    seat1.getKonvaObject().fire('click', { evt: { shiftKey: false } }, true);
    expect(currentSelectionSize).toBe(1);

    // Shift+Click second seat
    seat2.getKonvaObject().fire('click', { evt: { shiftKey: true } }, true);
    expect(currentSelectionSize).toBe(2);

    // Shift+Click first seat again (toggle off)
    seat1.getKonvaObject().fire('click', { evt: { shiftKey: true } }, true);
    expect(currentSelectionSize).toBe(1);
  });

  it('should delete selected objects on Backspace/Delete', () => {
    const editor = new SeatCraftEditor({ container: 'editor-container' });
    const seat = editor.createSeat(100, 100);

    // Select the seat
    seat.getKonvaObject().fire('click', { evt: { shiftKey: false } }, true);

    // Listen for deletion event
    let deletedId = '';
    editor.on(EVENTS.OBJECT_DELETED, ({ id }: any) => {
      deletedId = id;
    });

    // Simulate Backspace on window
    const event = new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true });
    window.dispatchEvent(event);

    expect(deletedId).toBe(seat.getData().id);
  });
});
