import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HistoryManager, Command } from '../history-manager';

class MockCommand implements Command {
  execute = vi.fn();
  undo = vi.fn();
}

describe('HistoryManager', () => {
  let history: HistoryManager;

  beforeEach(() => {
    history = new HistoryManager(5); // Small size for testing
  });

  it('should push commands and manage undo availability', () => {
    const cmd = new MockCommand();
    history.push(cmd);

    expect(history.canUndo).toBe(true);
    expect(history.canRedo).toBe(false);
  });

  it('should execute command when push with executeIt=true', () => {
    const cmd = new MockCommand();
    history.push(cmd, true);
    expect(cmd.execute).toHaveBeenCalled();
  });

  it('should undo command', () => {
    const cmd = new MockCommand();
    history.push(cmd);
    history.undo();

    expect(cmd.undo).toHaveBeenCalled();
    expect(history.canUndo).toBe(false);
    expect(history.canRedo).toBe(true);
  });

  it('should redo command', () => {
    const cmd = new MockCommand();
    history.push(cmd);
    history.undo();
    history.redo();

    expect(cmd.execute).toHaveBeenCalled(); // execute is called on redo
    expect(history.canUndo).toBe(true);
    expect(history.canRedo).toBe(false);
  });

  it('should clear redo stack on new push', () => {
    const cmd1 = new MockCommand();
    const cmd2 = new MockCommand();

    history.push(cmd1);
    history.undo();
    expect(history.canRedo).toBe(true);

    history.push(cmd2);
    expect(history.canRedo).toBe(false);
  });

  it('should respect max history size', () => {
    for (let i = 0; i < 6; i++) {
      history.push(new MockCommand());
    }
    // Size is 5, so we pushed 6, should have 5
    // However, HistoryManager doesn't expose size directly, so we check canUndo
    // and ensuring the first one is gone is harder without spying on internal array.
    // We can check if undo works 5 times then stops.

    for (let i = 0; i < 5; i++) {
      expect(history.canUndo).toBe(true);
      history.undo();
    }
    expect(history.canUndo).toBe(false);
  });

  it('should clear history', () => {
    history.push(new MockCommand());
    history.clear();
    expect(history.canUndo).toBe(false);
    expect(history.canRedo).toBe(false);
  });
});
