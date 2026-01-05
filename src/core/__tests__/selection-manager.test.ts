import { describe, it, expect, vi } from 'vitest';
import { SelectionManager, SelectableObject } from '../selection-manager';
import Konva from 'konva';

describe('SelectionManager', () => {
  const mockObject = (id: string): SelectableObject => ({
    id,
    highlight: vi.fn(),
    unhighlight: vi.fn(),
    getKonvaObject: () => new Konva.Group(),
    destroy: vi.fn(),
    getData: vi.fn(),
  });

  it('should select an object', () => {
    const manager = new SelectionManager();
    const obj = mockObject('obj1');

    manager.select(obj);
    expect(manager.isSelected('obj1')).toBe(true);
    expect(manager.getSelection()).toContain(obj);
    expect(obj.highlight).toHaveBeenCalled();
  });

  it('should clear selection when selecting without multiSelect', () => {
    const manager = new SelectionManager();
    const obj1 = mockObject('obj1');
    const obj2 = mockObject('obj2');

    manager.select(obj1);
    manager.select(obj2);

    expect(manager.isSelected('obj1')).toBe(false);
    expect(manager.isSelected('obj2')).toBe(true);
    expect(obj1.unhighlight).toHaveBeenCalled();
  });

  it('should allow multi-selection', () => {
    const manager = new SelectionManager();
    const obj1 = mockObject('obj1');
    const obj2 = mockObject('obj2');

    manager.select(obj1, true);
    manager.select(obj2, true);

    expect(manager.isSelected('obj1')).toBe(true);
    expect(manager.isSelected('obj2')).toBe(true);
    expect(manager.size).toBe(2);
  });

  it('should deselect an object', () => {
    const manager = new SelectionManager();
    const obj = mockObject('obj1');

    manager.select(obj);
    manager.deselect('obj1');

    expect(manager.isSelected('obj1')).toBe(false);
    expect(obj.unhighlight).toHaveBeenCalled();
  });

  it('should toggle selection state', () => {
    const manager = new SelectionManager();
    const obj = mockObject('obj1');

    manager.toggle(obj);
    expect(manager.isSelected('obj1')).toBe(true);

    manager.toggle(obj);
    expect(manager.isSelected('obj1')).toBe(false);
  });

  it('should clear all selections', () => {
    const manager = new SelectionManager();
    const obj1 = mockObject('obj1');
    const obj2 = mockObject('obj2');

    manager.select(obj1, true);
    manager.select(obj2, true);
    manager.clear();

    expect(manager.size).toBe(0);
    expect(obj1.unhighlight).toHaveBeenCalled();
    expect(obj2.unhighlight).toHaveBeenCalled();
  });
});
