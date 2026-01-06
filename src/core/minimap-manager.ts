import Konva from 'konva';
import { DEFAULTS, COLORS, OBJECT_TYPES } from '../utils/constants';
import { MinimapConfig } from '../types';

export class MinimapManager {
  private miniStage: Konva.Stage;
  private contentLayer: Konva.Layer;
  private miniLayer: Konva.Layer;
  private viewportRect: Konva.Rect;
  private mainStage: Konva.Stage;
  private config: Required<MinimapConfig>;
  private getObjects: () => any[];

  private isDragging: boolean = false;

  constructor(mainStage: Konva.Stage, config: MinimapConfig, getObjects: () => any[]) {
    this.mainStage = mainStage;
    this.getObjects = getObjects;
    this.config = {
      container: config.container,
      width: config.width || DEFAULTS.MINIMAP.WIDTH,
      height: config.height || DEFAULTS.MINIMAP.HEIGHT,
      padding: config.padding || DEFAULTS.MINIMAP.PADDING,
    };

    this.miniStage = new Konva.Stage({
      container: this.config.container as HTMLDivElement,
      width: this.config.width,
      height: this.config.height,
    });

    this.contentLayer = new Konva.Layer();
    this.miniLayer = new Konva.Layer();

    this.miniStage.add(this.contentLayer);
    this.miniStage.add(this.miniLayer);

    // Viewport Indicator
    this.viewportRect = new Konva.Rect({
      stroke: COLORS.UI.SELECTION_STROKE,
      strokeWidth: DEFAULTS.MINIMAP.VIEWPORT_STROKE_WIDTH,
      fill: `rgba(59, 130, 246, ${DEFAULTS.MINIMAP.VIEWPORT_FILL_OPACITY})`, // Softer fill
      draggable: true,
      name: 'viewport-indicator',
    });

    this.miniLayer.add(this.viewportRect);

    // World Background in Minimap (Boundary only, no fill to avoid "gray" look)
    const worldRect = new Konva.Rect({
      x: this.config.padding,
      y: this.config.padding,
      width: this.config.width - this.config.padding * 2,
      height: this.config.height - this.config.padding * 2,
      stroke: COLORS.UI.GRID,
      strokeWidth: DEFAULTS.MINIMAP.VIEWPORT_STROKE_WIDTH,
      dash: [...DEFAULTS.MINIMAP.BOUNDARY_DASH], // Dashed to indicate it's a boundary
      listening: false,
    });
    this.miniLayer.add(worldRect);
    worldRect.moveToBottom();

    this.setupInteractions();
    this.draw();
  }

  private setupInteractions(): void {
    // When dragging the minimap rectangle, pan the main stage
    this.viewportRect.on('dragmove', () => {
      this.isDragging = true;
      const scale = this.calculateMinimapScale();

      // Calculate new main stage position based on minimap rect position
      // minimap_x = main_world_x * scale + offset
      const newMainX = -this.viewportRect.x() / scale;
      const newMainY = -this.viewportRect.y() / scale;

      // We need to account for the fact that main stage pos is in screen coordinates
      // stageX = -worldX * mainScale
      const mainScale = this.mainStage.scaleX();

      // Emit an event or call a method on editor to set position?
      // For now, let's try direct manipulation (though clamping might be needed)
      // The editor will handle clamping if we trigger its logic.
      // But MinimapManager doesn't have reference to Editor, only Stage.

      const newPos = {
        x: newMainX * mainScale,
        y: newMainY * mainScale,
      };

      this.mainStage.position(newPos);
      this.mainStage.batchDraw();

      // Trigger other managers (like Ruler)
      this.mainStage.fire('dragmove');
    });

    this.viewportRect.on('dragend', () => {
      this.isDragging = false;
    });

    // Click on minimap to jump to position
    this.miniStage.on('mousedown', (e) => {
      if (e.target === this.viewportRect) return;

      const pos = this.miniStage.getPointerPosition();
      if (!pos) return;

      // Center the viewport rect on click
      const rectWidth = this.viewportRect.width();
      const rectHeight = this.viewportRect.height();

      const newX = pos.x - rectWidth / 2;
      const newY = pos.y - rectHeight / 2;

      this.viewportRect.position({ x: newX, y: newY });
      this.viewportRect.fire('dragmove');
      this.miniLayer.batchDraw();
    });
  }

  /**
   * Calculate the scale ratio between the world and the minimap stage
   */
  private calculateMinimapScale(): number {
    const worldSize = DEFAULTS.WORLD.SIZE;
    const padding = DEFAULTS.WORLD.PADDING * 2;
    const totalSize = worldSize + padding;

    // Use the smaller dimension to fit the entire world
    const scaleX = (this.config.width - this.config.padding * 2) / totalSize;
    const scaleY = (this.config.height - this.config.padding * 2) / totalSize;
    return Math.min(scaleX, scaleY);
  }

  /**
   * Synchronize the minimap with the main stage state
   */
  public draw(): void {
    if (this.isDragging) return;

    const mainScale = this.mainStage.scaleX();
    const mainX = this.mainStage.x();
    const mainY = this.mainStage.y();
    const mainWidth = this.mainStage.width();
    const mainHeight = this.mainStage.height();

    const miniScale = this.calculateMinimapScale();
    const padding = this.config.padding;

    // 1. Update Viewport Rect
    // logical coordinates in main stage
    const viewWorldX = -mainX / mainScale;
    const viewWorldY = -mainY / mainScale;
    const viewWorldW = mainWidth / mainScale;
    const viewWorldH = mainHeight / mainScale;

    // Offset by world padding to center logically
    const worldPadding = DEFAULTS.WORLD.PADDING;

    this.viewportRect.setAttrs({
      x: (viewWorldX + worldPadding) * miniScale + padding,
      y: (viewWorldY + worldPadding) * miniScale + padding,
      width: viewWorldW * miniScale,
      height: viewWorldH * miniScale,
    });

    // 2. Redraw Objects
    this.contentLayer.destroyChildren();
    const objects = this.getObjects();

    objects.forEach((obj) => {
      const data = obj.getData();
      const objX = (data.x + worldPadding) * miniScale + padding;
      const objY = (data.y + worldPadding) * miniScale + padding;

      if (data.type === OBJECT_TYPES.SEAT) {
        const radius = DEFAULTS.MINIMAP.SEAT_RADIUS_MULTIPLIER * miniScale;
        this.contentLayer.add(
          new Konva.Circle({
            x: objX,
            y: objY,
            radius: Math.max(radius, DEFAULTS.MINIMAP.MIN_SEAT_RADIUS),
            fill: data.category === 'vip' ? COLORS.CATEGORY.VIP : COLORS.CATEGORY.REGULAR,
            listening: false,
          })
        );
      } else if (data.type === OBJECT_TYPES.ROUND_TABLE || data.type === OBJECT_TYPES.RECT_TABLE) {
        const w = (data.width || DEFAULTS.MINIMAP.DEFAULT_OBJECT_SIZE) * miniScale;
        const h = (data.height || DEFAULTS.MINIMAP.DEFAULT_OBJECT_SIZE) * miniScale;

        if (data.type === OBJECT_TYPES.ROUND_TABLE) {
          this.contentLayer.add(
            new Konva.Circle({
              x: objX,
              y: objY,
              radius: Math.max(w / 2, DEFAULTS.MINIMAP.MIN_TABLE_RADIUS),
              fill: COLORS.TABLE.SURFACE,
              stroke: COLORS.TABLE.BORDER,
              strokeWidth: 1,
              listening: false,
            })
          );
        } else {
          this.contentLayer.add(
            new Konva.Rect({
              x: objX - w / 2,
              y: objY - h / 2,
              width: w,
              height: h,
              fill: COLORS.TABLE.SURFACE,
              stroke: COLORS.TABLE.BORDER,
              strokeWidth: 1,
              listening: false,
            })
          );
        }
      }
    });

    this.contentLayer.batchDraw();
    this.miniLayer.batchDraw();
  }
}
