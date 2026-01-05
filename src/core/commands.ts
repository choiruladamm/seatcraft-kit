import { Command } from './history-manager';
import { SeatCraftEditor } from './seat-craft-editor';
import { SeatObject } from '../objects/seat';
import { RectangularTableObject } from '../objects/rectangular-table';
import { RoundTableObject } from '../objects/round-table';
import { OBJECT_TYPES } from '../utils/constants';

type ChartObject = SeatObject | RectangularTableObject | RoundTableObject;

/**
 * Command to move an object
 */
export class MoveObjectCommand implements Command {
  constructor(
    private editor: SeatCraftEditor,
    private objectId: string,
    private oldPos: { x: number; y: number },
    private newPos: { x: number; y: number }
  ) {}

  execute(): void {
    this.editor.updateObject(this.objectId, this.newPos, false);
  }

  undo(): void {
    this.editor.updateObject(this.objectId, this.oldPos, false);
  }
}

/**
 * Command to update object properties
 */
export class UpdateObjectCommand implements Command {
  constructor(
    private editor: SeatCraftEditor,
    private objectId: string,
    private oldConfig: Record<string, any>,
    private newConfig: Record<string, any>
  ) {}

  execute(): void {
    this.editor.updateObject(this.objectId, this.newConfig, false);
  }

  undo(): void {
    this.editor.updateObject(this.objectId, this.oldConfig, false);
  }
}

/**
 * Command to add an object
 * Note: We store the data required to recreate the object,
 * rather than the object instance itself, to ensure clean state.
 */
export class AddObjectCommand implements Command {
  private createdId: string | null = null;
  private objectData: any;

  constructor(
    private editor: SeatCraftEditor,
    object: ChartObject
  ) {
    this.objectData = object.getData();
    this.createdId = this.objectData.id;
  }

  execute(): void {
    // If we're re-executing (redo), we need to recreate the object
    // For the initial execution, the object is already created by the editor usually
    // BUT, the standard pattern for Command is that execute() performs the action.
    // So 'push' might be called after the fact.
    // We'll handle restoration logic here.

    // Check if object exists, if not create it
    const exists = this.editor.getObject(this.createdId!);
    if (!exists) {
      let obj: ChartObject | null = null;
      if (this.objectData.type === OBJECT_TYPES.SEAT) {
        obj = new SeatObject(this.objectData);
      } else if (this.objectData.type === OBJECT_TYPES.ROUND_TABLE) {
        obj = new RoundTableObject(this.objectData);
      } else if (this.objectData.type === OBJECT_TYPES.RECT_TABLE) {
        obj = new RectangularTableObject(this.objectData);
      }

      if (obj) {
        this.editor.addObject(obj, false);
      }
    }
  }

  undo(): void {
    if (this.createdId) {
      this.editor.deleteObject(this.createdId, false);
    }
  }
}

/**
 * Command to delete an object
 */
export class DeleteObjectCommand implements Command {
  constructor(
    private editor: SeatCraftEditor,
    private object: ChartObject
  ) {}

  execute(): void {
    this.editor.deleteObject(this.object.id, false);
  }

  undo(): void {
    const data = this.object.getData();
    let obj: ChartObject | null = null;

    if (data.type === OBJECT_TYPES.SEAT) {
      obj = new SeatObject(data);
    } else if (data.type === OBJECT_TYPES.ROUND_TABLE) {
      obj = new RoundTableObject(data);
    } else if (data.type === OBJECT_TYPES.RECT_TABLE) {
      obj = new RectangularTableObject(data);
    }

    if (obj) {
      this.editor.addObject(obj, false);
    }
  }
}

/**
 * Command to update a specific seat property within a table
 */
export class UpdateTableSeatCommand implements Command {
  constructor(
    private editor: SeatCraftEditor,
    private tableId: string,
    private seatIndex: number,
    private oldConfig: Record<string, any>,
    private newConfig: Record<string, any>
  ) {}

  execute(): void {
    this.editor.updateTableSeat(this.tableId, this.seatIndex, this.newConfig, false);
  }

  undo(): void {
    this.editor.updateTableSeat(this.tableId, this.seatIndex, this.oldConfig, false);
  }
}

/**
 * Command to batch update labels for multiple objects
 */
export class BatchLabelCommand implements Command {
  constructor(
    private editor: SeatCraftEditor,
    private updates: Map<string, { oldLabel: string; newLabel: string }>
  ) {}

  execute(): void {
    this.updates.forEach(({ newLabel }, id) => {
      this.editor.updateObject(id, { label: newLabel }, false);
    });
  }

  undo(): void {
    this.updates.forEach(({ oldLabel }, id) => {
      this.editor.updateObject(id, { label: oldLabel }, false);
    });
  }
}
