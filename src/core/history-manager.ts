/**
 * Command interface for the Undo/Redo system
 */
export interface Command {
  execute(): void;
  undo(): void;
}

/**
 * HistoryManager handles the stack of commands for undo/redo functionality
 */
export class HistoryManager {
  private undoStack: Command[] = [];
  private redoStack: Command[] = [];
  private readonly maxHistorySize: number;

  constructor(maxHistorySize: number = 50) {
    this.maxHistorySize = maxHistorySize;
  }

  /**
   * Pushes a new command onto the history stack and clears the redo stack.
   * Executes the command if the executeIt flag is true.
   */
  push(command: Command, executeIt: boolean = false): void {
    if (executeIt) {
      command.execute();
    }
    this.undoStack.push(command);
    if (this.undoStack.length > this.maxHistorySize) {
      this.undoStack.shift();
    }
    this.redoStack = [];
  }

  /**
   * Undoes the last command.
   */
  undo(): void {
    const command = this.undoStack.pop();
    if (command) {
      command.undo();
      this.redoStack.push(command);
    }
  }

  /**
   * Redoes the last undone command.
   */
  redo(): void {
    const command = this.redoStack.pop();
    if (command) {
      command.execute();
      this.undoStack.push(command);
    }
  }

  /**
   * Clears all history.
   */
  clear(): void {
    this.undoStack = [];
    this.redoStack = [];
  }

  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  get canRedo(): boolean {
    return this.redoStack.length > 0;
  }
}
