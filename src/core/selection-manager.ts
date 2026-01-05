import Konva from 'konva';

/**
 * Interface for objects that can be selected
 */
export interface SelectableObject {
  id: string;
  highlight(color?: string): void;
  unhighlight(): void;
  getKonvaObject(): Konva.Node;
  destroy(): void;
  getData(): any;
}

/**
 * SelectionManager - Manages the collection of selected objects on the canvas
 */
export class SelectionManager {
  private selectedObjects: Map<string, SelectableObject> = new Map();

  /**
   * Add an object to the selection
   */
  select(object: SelectableObject, multiSelect: boolean = false): void {
    if (!multiSelect) {
      this.clear();
    }

    if (!this.selectedObjects.has(object.id)) {
      this.selectedObjects.set(object.id, object);
      object.highlight();
    }
  }

  /**
   * Remove an object from the selection
   */
  deselect(id: string): void {
    const object = this.selectedObjects.get(id);
    if (object) {
      object.unhighlight();
      this.selectedObjects.delete(id);
    }
  }

  /**
   * Toggle selection state of an object
   */
  toggle(object: SelectableObject): void {
    if (this.isSelected(object.id)) {
      this.deselect(object.id);
    } else {
      this.select(object, true);
    }
  }

  /**
   * Clear all selections
   */
  clear(): void {
    this.selectedObjects.forEach((obj) => obj.unhighlight());
    this.selectedObjects.clear();
  }

  /**
   * Check if an object is selected
   */
  isSelected(id: string): boolean {
    return this.selectedObjects.has(id);
  }

  /**
   * Get all currently selected objects
   */
  getSelection(): SelectableObject[] {
    return Array.from(this.selectedObjects.values());
  }

  /**
   * Get the number of selected objects
   */
  get size(): number {
    return this.selectedObjects.size;
  }
}
