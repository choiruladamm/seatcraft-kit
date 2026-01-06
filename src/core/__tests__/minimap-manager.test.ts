import { describe, it, expect, vi, beforeEach } from 'vitest';
import Konva from 'konva';
import { MinimapManager } from '../minimap-manager';

// Mock Konva
vi.mock('konva', () => {
  const createMockNode = () => ({
    add: vi.fn(),
    on: vi.fn(),
    destroy: vi.fn(),
    destroyChildren: vi.fn(),
    batchDraw: vi.fn(),
    setAttrs: vi.fn(),
    position: vi.fn().mockReturnValue({ x: 0, y: 0 }),
    x: vi.fn().mockImplementation((v) => (v !== undefined ? {} : 0)),
    y: vi.fn().mockImplementation((v) => (v !== undefined ? {} : 0)),
    width: vi.fn().mockImplementation((v) => (v !== undefined ? {} : 100)),
    height: vi.fn().mockImplementation((v) => (v !== undefined ? {} : 100)),
    scaleX: vi.fn().mockReturnValue(1),
    scaleY: vi.fn().mockReturnValue(1),
    moveToBottom: vi.fn(),
    fire: vi.fn(),
  });

  function StageMock() {
    return { ...createMockNode(), getPointerPosition: vi.fn().mockReturnValue({ x: 50, y: 50 }) };
  }
  function LayerMock() {
    return createMockNode();
  }
  function RectMock() {
    return createMockNode();
  }
  function CircleMock() {
    return createMockNode();
  }

  const Stage = vi.fn().mockImplementation(StageMock);
  const Layer = vi.fn().mockImplementation(LayerMock);
  const Rect = vi.fn().mockImplementation(RectMock);
  const Circle = vi.fn().mockImplementation(CircleMock);

  return {
    default: {
      Stage,
      Layer,
      Rect,
      Circle,
    },
  };
});

describe('MinimapManager', () => {
  let mainStage: Konva.Stage;
  let minimapManager: MinimapManager;
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    mainStage = new Konva.Stage({
      container: document.createElement('div'),
      width: 1000,
      height: 1000,
    });

    minimapManager = new MinimapManager(
      mainStage,
      { container, width: 200, height: 200 },
      () => [] // empty objects for now
    );
  });

  it('should initialize correctly', () => {
    expect(Konva.Stage).toHaveBeenCalled();
    expect(Konva.Layer).toHaveBeenCalled();
    expect(Konva.Rect).toHaveBeenCalled();
  });

  it('should synchronize with main stage during draw()', () => {
    // Reset mocks to track calls during draw()
    vi.clearAllMocks();

    minimapManager.draw();

    // Should call mainStage methods to get current state
    expect(mainStage.scaleX).toHaveBeenCalled();
    expect(mainStage.x).toHaveBeenCalled();
    expect(mainStage.y).toHaveBeenCalled();
  });

  it('should handle viewport rect dragging', () => {
    // This is tricky to test purely with mocks without internal access,
    // but we can verify that interaction listeners are attached.
    const viewportRect = (minimapManager as any).viewportRect;
    expect(viewportRect.on).toHaveBeenCalledWith('dragmove', expect.any(Function));
    expect(viewportRect.on).toHaveBeenCalledWith('dragend', expect.any(Function));
  });

  it('should handle clicking on minimap stage', () => {
    const miniStage = (minimapManager as any).miniStage;
    expect(miniStage.on).toHaveBeenCalledWith('mousedown', expect.any(Function));
  });

  it('should render objects in minimap', () => {
    const mockObjects = [
      { getData: () => ({ type: 'seat', x: 100, y: 100, category: 'regular' }) },
      { getData: () => ({ type: 'round_table', x: 500, y: 500, width: 100, height: 100 }) },
    ];

    minimapManager = new MinimapManager(
      mainStage,
      { container, width: 200, height: 200 },
      () => mockObjects
    );

    minimapManager.draw();

    // Circle should be called for both seat and round table
    expect(Konva.Circle).toHaveBeenCalled();
  });
});
