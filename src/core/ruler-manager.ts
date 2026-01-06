import Konva from 'konva';
import { DEFAULTS } from '../utils/constants';

export class RulerManager {
  private layer: Konva.Layer;
  private stage: Konva.Stage;
  private isVisible: boolean = true;
  private hRulerGroup: Konva.Group;
  private vRulerGroup: Konva.Group;

  constructor(stage: Konva.Stage) {
    this.stage = stage;
    // We expect layerManager to provide a UI layer or we create one on top
    // For now, let's assume we use the UI layer from layerManager or create a new one if not provided.
    // Ideally, rulers sit on top of everything.
    // Let's create a dedicated layer to ensure it doesn't interfere with selection rectangles etc.
    this.layer = new Konva.Layer({ listening: false }); // Non-interactive
    this.stage.add(this.layer);
    this.layer.zIndex(DEFAULTS.LAYERS.RULER_Z_INDEX); // Ensure it's on top

    this.hRulerGroup = new Konva.Group();
    this.vRulerGroup = new Konva.Group();
    this.layer.add(this.hRulerGroup);
    this.layer.add(this.vRulerGroup);

    this.draw();
  }

  public toggle(): void {
    this.isVisible = !this.isVisible;
    this.layer.visible(this.isVisible);
    this.layer.batchDraw();
  }

  public draw(): void {
    if (!this.isVisible) return;

    // Fix: Destroy ALL children in the layer to prevent the "ghosting" trail
    this.layer.destroyChildren();

    // Re-create the groups since destroyChildren also removed them
    this.hRulerGroup = new Konva.Group();
    this.vRulerGroup = new Konva.Group();
    this.layer.add(this.hRulerGroup);
    this.layer.add(this.vRulerGroup);

    const scale = this.stage.scaleX();
    const stageX = this.stage.x();
    const stageY = this.stage.y();
    const width = this.stage.width();
    const height = this.stage.height();

    // The viewport origin in world coordinates
    const viewportOriginX = -stageX / scale;
    const viewportOriginY = -stageY / scale;

    // Fixed physical size for rulers, converted to world coordinates
    const rulerSize = DEFAULTS.RULER.SIZE / scale;
    const strokeWidth = 1 / scale;
    const fontSize = DEFAULTS.RULER.FONT_SIZE / scale;

    // 1. Horizontal Background
    const hBg = new Konva.Rect({
      x: viewportOriginX,
      y: viewportOriginY,
      width: width / scale,
      height: rulerSize,
      fill: DEFAULTS.RULER.BG_COLOR,
      stroke: DEFAULTS.RULER.STROKE_COLOR,
      strokeWidth: strokeWidth,
    });
    this.hRulerGroup.add(hBg);

    // 2. Vertical Background
    const vBg = new Konva.Rect({
      x: viewportOriginX,
      y: viewportOriginY,
      width: rulerSize,
      height: height / scale,
      fill: DEFAULTS.RULER.BG_COLOR,
      stroke: DEFAULTS.RULER.STROKE_COLOR,
      strokeWidth: strokeWidth,
    });
    this.vRulerGroup.add(vBg);

    // Determine Tick Interval based on scale
    const step = this.calculateStep(scale);

    // Round start to nearest step
    const firstTickX = Math.floor(viewportOriginX / step) * step;
    const firstTickY = Math.floor(viewportOriginY / step) * step;
    const endX = viewportOriginX + width / scale;
    const endY = viewportOriginY + height / scale;

    // Draw Horizontal Ticks
    this.drawTicks(
      'horizontal',
      firstTickX,
      endX,
      viewportOriginX,
      viewportOriginY,
      rulerSize,
      step,
      strokeWidth,
      fontSize,
      scale
    );

    // Draw Vertical Ticks
    this.drawTicks(
      'vertical',
      firstTickY,
      endY,
      viewportOriginX,
      viewportOriginY,
      rulerSize,
      step,
      strokeWidth,
      fontSize,
      scale
    );

    // 3. Corner Box (Intersection)
    const corner = new Konva.Rect({
      x: viewportOriginX,
      y: viewportOriginY,
      width: rulerSize,
      height: rulerSize,
      fill: DEFAULTS.RULER.BG_COLOR,
      stroke: DEFAULTS.RULER.STROKE_COLOR,
      strokeWidth: strokeWidth,
    });
    this.layer.add(corner);

    this.layer.batchDraw();
  }

  private calculateStep(scale: number): number {
    // Use adaptive step based on scale thresholds
    for (const threshold of DEFAULTS.RULER.SCALE_THRESHOLDS) {
      if (scale >= threshold.minScale) {
        return threshold.step;
      }
    }
    // Fallback to the last threshold's step
    return DEFAULTS.RULER.SCALE_THRESHOLDS[DEFAULTS.RULER.SCALE_THRESHOLDS.length - 1].step;
  }

  /**
   * Helper method to draw ruler ticks (eliminates DRY violation)
   */
  private drawTicks(
    orientation: 'horizontal' | 'vertical',
    start: number,
    end: number,
    viewportOriginX: number,
    viewportOriginY: number,
    rulerSize: number,
    step: number,
    strokeWidth: number,
    fontSize: number,
    scale: number
  ): void {
    const isHorizontal = orientation === 'horizontal';
    const targetGroup = isHorizontal ? this.hRulerGroup : this.vRulerGroup;
    const textOffset = DEFAULTS.RULER.TEXT_OFFSET / scale;

    for (let pos = start; pos < end; pos += step) {
      // Don't draw over the corner area
      const skipCondition = isHorizontal
        ? pos < viewportOriginX + rulerSize
        : pos < viewportOriginY + rulerSize;

      if (skipCondition) continue;

      const isMajor = pos % (step * 2) === 0;
      const tickSize =
        (isMajor ? DEFAULTS.RULER.TICK_SIZE_MAJOR : DEFAULTS.RULER.TICK_SIZE_MINOR) / scale;

      // Draw tick line
      const linePoints = isHorizontal
        ? [pos, viewportOriginY + rulerSize - tickSize, pos, viewportOriginY + rulerSize]
        : [viewportOriginX + rulerSize - tickSize, pos, viewportOriginX + rulerSize, pos];

      const line = new Konva.Line({
        points: linePoints,
        stroke: DEFAULTS.RULER.STROKE_COLOR,
        strokeWidth: strokeWidth,
      });
      targetGroup.add(line);

      // Draw major tick labels
      if (isMajor) {
        const textConfig: Konva.TextConfig = {
          text: Math.round(pos).toString(),
          fontSize: fontSize,
          fontFamily: DEFAULTS.RULER.FONT_FAMILY,
          fill: DEFAULTS.RULER.TEXT_COLOR,
          listening: false,
        };

        if (isHorizontal) {
          textConfig.x = pos + textOffset;
          textConfig.y = viewportOriginY;
        } else {
          textConfig.x = viewportOriginX + textOffset;
          textConfig.y = pos + textOffset;
          textConfig.rotation = -90;
        }

        const text = new Konva.Text(textConfig);
        targetGroup.add(text);
      }
    }
  }
}
