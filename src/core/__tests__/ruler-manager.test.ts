import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import Konva from 'konva';
import { RulerManager } from '../ruler-manager';

// Mock Konva
vi.mock('konva', () => {
  const KonvaMock = {
    Stage: vi.fn(),
    Layer: vi.fn(),
    Group: vi.fn(),
    Rect: vi.fn(),
    Line: vi.fn(),
    Text: vi.fn(),
  };

  // Setup prototype methods
  const NodeProto = {
    add: vi.fn(),
    destroyChildren: vi.fn(),
    batchDraw: vi.fn(),
    visible: vi.fn(),
    zIndex: vi.fn(),
    x: vi.fn().mockReturnValue(0),
    y: vi.fn().mockReturnValue(0),
    width: vi.fn().mockReturnValue(800),
    height: vi.fn().mockReturnValue(600),
    scaleX: vi.fn().mockReturnValue(1),
    scaleY: vi.fn().mockReturnValue(1),
    position: vi.fn().mockReturnValue({ x: 0, y: 0 }),
  };

  KonvaMock.Stage.prototype = { ...NodeProto, add: vi.fn() };
  KonvaMock.Layer.prototype = { ...NodeProto };
  KonvaMock.Group.prototype = { ...NodeProto };
  KonvaMock.Rect.prototype = { ...NodeProto };
  KonvaMock.Line.prototype = { ...NodeProto };
  KonvaMock.Text.prototype = { ...NodeProto };

  return { default: KonvaMock };
});

describe('RulerManager', () => {
  let stage: Konva.Stage;
  // @ts-ignore
  let rulerManager: RulerManager;

  beforeEach(() => {
    // @ts-ignore
    stage = new Konva.Stage({ container: document.createElement('div') });
    rulerManager = new RulerManager(stage);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize correctly', () => {
    expect(Konva.Layer).toHaveBeenCalled();
    expect(stage.add).toHaveBeenCalled(); // Should add layer to stage
  });

  it('should create ruler groups', () => {
    expect(Konva.Group).toHaveBeenCalledTimes(4); // 2 in constructor + 2 in initial draw()
  });

  it('should toggle visibility', () => {
    // Initial state is visible
    rulerManager.toggle();
    // @ts-ignore
    expect(rulerManager.layer.visible).toHaveBeenCalledWith(false);

    rulerManager.toggle();
    // @ts-ignore
    expect(rulerManager.layer.visible).toHaveBeenCalledWith(true);
  });

  it('should draw rulers', () => {
    rulerManager.draw();
    // Verify that shapes are added to groups
    // Since everything is mocked, we check if Konva.Line and Konva.Text were instantiated
    expect(Konva.Line).toHaveBeenCalled();
    expect(Konva.Text).toHaveBeenCalled();
  });
});
