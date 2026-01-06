import { describe, it, expect, vi, beforeEach } from 'vitest';
import Konva from 'konva';
import { LayerManager } from '../layer-manager';

// Mock Konva
vi.mock('konva', () => {
  const Layer = vi.fn().mockImplementation(function () {
    return {
      batchDraw: vi.fn(),
      destroyChildren: vi.fn(),
    };
  });
  const Stage = vi.fn().mockImplementation(function () {
    return {
      add: vi.fn(),
    };
  });
  return {
    default: {
      Layer,
      Stage,
    },
  };
});

describe('LayerManager', () => {
  let stage: Konva.Stage;
  let layerManager: LayerManager;

  beforeEach(() => {
    stage = new Konva.Stage({ container: document.createElement('div') });
    layerManager = new LayerManager(stage);
  });

  it('should initialize four layers and add them to the stage', () => {
    expect(Konva.Layer).toHaveBeenCalledTimes(4);
    expect(stage.add).toHaveBeenCalledTimes(4);
  });

  it('should provide access to different layers', () => {
    expect(layerManager.getBackgroundLayer()).toBeDefined();
    expect(layerManager.getMainLayer()).toBeDefined();
    expect(layerManager.getDragLayer()).toBeDefined();
    expect(layerManager.getUILayer()).toBeDefined();
  });

  it('should batchDraw all layers', () => {
    const bg = layerManager.getBackgroundLayer();
    const main = layerManager.getMainLayer();
    const drag = layerManager.getDragLayer();
    const ui = layerManager.getUILayer();

    layerManager.batchDraw();

    expect(bg.batchDraw).toHaveBeenCalled();
    expect(main.batchDraw).toHaveBeenCalled();
    expect(drag.batchDraw).toHaveBeenCalled();
    expect(ui.batchDraw).toHaveBeenCalled();
  });

  it('should clear all layers', () => {
    const bg = layerManager.getBackgroundLayer();
    const main = layerManager.getMainLayer();
    const drag = layerManager.getDragLayer();
    const ui = layerManager.getUILayer();

    layerManager.clear();

    expect(bg.destroyChildren).toHaveBeenCalled();
    expect(main.destroyChildren).toHaveBeenCalled();
    expect(drag.destroyChildren).toHaveBeenCalled();
    expect(ui.destroyChildren).toHaveBeenCalled();
    // Should also call batchDraw
    expect(bg.batchDraw).toHaveBeenCalled();
  });
});
