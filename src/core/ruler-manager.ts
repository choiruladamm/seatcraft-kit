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
    this.layer.zIndex(999); // Ensure it's on top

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

    this.hRulerGroup.destroyChildren();
    this.vRulerGroup.destroyChildren();

    const scale = this.stage.scaleX();
    const stageX = this.stage.x();
    const stageY = this.stage.y();
    const width = this.stage.width();
    const height = this.stage.height();

    const rulerSize = DEFAULTS.RULER.SIZE;

    // Backgrounds
    const hBg = new Konva.Rect({
      x: 0,
      y: 0,
      width: width,
      height: rulerSize,
      fill: DEFAULTS.RULER.BG_COLOR,
      stroke: DEFAULTS.RULER.STROKE_COLOR,
      strokeWidth: 1,
    });
    this.hRulerGroup.add(hBg);

    const vBg = new Konva.Rect({
      x: 0,
      y: 0,
      width: rulerSize,
      height: height,
      fill: DEFAULTS.RULER.BG_COLOR,
      stroke: DEFAULTS.RULER.STROKE_COLOR,
      strokeWidth: 1,
    });
    this.vRulerGroup.add(vBg);

    // Calculate start/end values in world coordinates
    // We want to draw ticks covering the visible viewport
    const startX = -stageX / scale;
    const endX = (width - stageX) / scale;
    const startY = -stageY / scale;
    const endY = (height - stageY) / scale;

    // Determine Tick Interval based on scale
    // scale 1 -> 50px
    // scale 2 -> 25px (visual) -> still 50 logical units?
    // We want "nice" numbers: 10, 50, 100, 500
    const step = this.calculateStep(scale);

    // Round start to nearest step
    const firstTickX = Math.floor(startX / step) * step;
    const firstTickY = Math.floor(startY / step) * step;

    // Draw Horizontal Ticks
    for (let x = firstTickX; x < endX; x += step) {
      const screenX = x * scale + stageX;

      // Don't draw over the corner
      if (screenX < rulerSize) continue;

      const isMajor = x % (step * 2) === 0; // Simple major logic
      const tickHeight = isMajor ? DEFAULTS.RULER.TICK_SIZE_MAJOR : DEFAULTS.RULER.TICK_SIZE_MINOR;

      const line = new Konva.Line({
        points: [screenX, rulerSize - tickHeight, screenX, rulerSize],
        stroke: DEFAULTS.RULER.STROKE_COLOR,
        strokeWidth: 1,
      });
      this.hRulerGroup.add(line);

      if (isMajor) {
        const text = new Konva.Text({
          x: screenX + 2,
          y: 0,
          text: Math.round(x).toString(),
          fontSize: DEFAULTS.RULER.FONT_SIZE,
          fontFamily: DEFAULTS.RULER.FONT_FAMILY,
          fill: DEFAULTS.RULER.TEXT_COLOR,
        });
        this.hRulerGroup.add(text);
      }
    }

    // Draw Vertical Ticks
    for (let y = firstTickY; y < endY; y += step) {
      const screenY = y * scale + stageY;

      if (screenY < rulerSize) continue;

      const isMajor = y % (step * 2) === 0;
      const tickWidth = isMajor ? DEFAULTS.RULER.TICK_SIZE_MAJOR : DEFAULTS.RULER.TICK_SIZE_MINOR;

      const line = new Konva.Line({
        points: [rulerSize - tickWidth, screenY, rulerSize, screenY],
        stroke: DEFAULTS.RULER.STROKE_COLOR,
        strokeWidth: 1,
      });
      this.vRulerGroup.add(line);

      if (isMajor) {
        const text = new Konva.Text({
          x: 2,
          y: screenY + 2,
          text: Math.round(y).toString(),
          fontSize: DEFAULTS.RULER.FONT_SIZE,
          fontFamily: DEFAULTS.RULER.FONT_FAMILY,
          fill: DEFAULTS.RULER.TEXT_COLOR,
          rotation: -90, // Rotate vertical text
        });
        this.vRulerGroup.add(text);
      }
    }

    // Corner Box
    const corner = new Konva.Rect({
      x: 0,
      y: 0,
      width: rulerSize,
      height: rulerSize,
      fill: DEFAULTS.RULER.BG_COLOR,
      stroke: DEFAULTS.RULER.STROKE_COLOR,
    });
    this.layer.add(corner);

    this.layer.batchDraw();
  }

  private calculateStep(scale: number): number {
    // Basic adaptive step
    if (scale > 2) return 10;
    if (scale > 0.8) return 50;
    if (scale > 0.4) return 100;
    return 200;
  }
}
