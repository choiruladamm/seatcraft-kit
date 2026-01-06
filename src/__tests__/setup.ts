// Minimal canvas mock for Vitest + Konva to allow tests to run in JSDOM
if (typeof window !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = ((contextId: string) => {
    if (contextId !== '2d') return null;

    return {
      fillRect: () => {},
      clearRect: () => {},
      getImageData: (_x: number, _y: number, w: number, h: number) => ({
        data: new Uint8ClampedArray(w * h * 4),
        width: w,
        height: h,
      }),
      putImageData: () => {},
      createImageData: (w: number, h: number) => ({
        data: new Uint8ClampedArray(w * h * 4),
        width: w,
        height: h,
      }),
      setTransform: () => {},
      drawImage: () => {},
      save: () => {},
      fillText: () => {},
      restore: () => {},
      beginPath: () => {},
      moveTo: () => {},
      lineTo: () => {},
      closePath: () => {},
      stroke: () => {},
      translate: () => {},
      scale: () => {},
      rotate: () => {},
      arc: () => {},
      fill: () => {},
      measureText: (text: string) => ({
        width: (text || '').length * 10,
      }),
      createPattern: () => ({}),
      transform: () => {},
      rect: () => {},
      clip: () => {},
      setLineDash: () => {},
      getLineDash: () => [],
      arcTo: () => {},
      bezierCurveTo: () => {},
      quadraticCurveTo: () => {},
    } as unknown as CanvasRenderingContext2D;
  }) as any;
}
