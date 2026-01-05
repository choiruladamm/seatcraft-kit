import Konva from 'konva';

/**
 * LayerManager handles the 4-layer architecture for optimal performance:
 * 1. Background Layer - Grid, rulers (listening: false)
 * 2. Main Layer - Seats, tables (interactive)
 * 3. Drag Layer - Temporary dragging objects
 * 4. UI Layer - Selection indicators, overlays
 */
export class LayerManager {
  private stage: Konva.Stage;
  private backgroundLayer: Konva.Layer;
  private mainLayer: Konva.Layer;
  private dragLayer: Konva.Layer;
  private uiLayer: Konva.Layer;

  constructor(stage: Konva.Stage) {
    this.stage = stage;

    // Initialize layers in correct z-order
    this.backgroundLayer = new Konva.Layer({ listening: false });
    this.mainLayer = new Konva.Layer();
    this.dragLayer = new Konva.Layer();
    this.uiLayer = new Konva.Layer();

    // Add to stage in correct order
    this.stage.add(this.backgroundLayer);
    this.stage.add(this.mainLayer);
    this.stage.add(this.dragLayer);
    this.stage.add(this.uiLayer);
  }

  getBackgroundLayer(): Konva.Layer {
    return this.backgroundLayer;
  }

  getMainLayer(): Konva.Layer {
    return this.mainLayer;
  }

  getDragLayer(): Konva.Layer {
    return this.dragLayer;
  }

  getUILayer(): Konva.Layer {
    return this.uiLayer;
  }

  /**
   * Redraw all layers efficiently using batchDraw
   */
  batchDraw(): void {
    this.backgroundLayer.batchDraw();
    this.mainLayer.batchDraw();
    this.dragLayer.batchDraw();
    this.uiLayer.batchDraw();
  }

  /**
   * Clear all layers
   */
  clear(): void {
    this.backgroundLayer.destroyChildren();
    this.mainLayer.destroyChildren();
    this.dragLayer.destroyChildren();
    this.uiLayer.destroyChildren();
    this.batchDraw();
  }
}
