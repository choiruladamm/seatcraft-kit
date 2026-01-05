import { SeatCraftEditor, EVENTS } from '../../src/index.ts';

// Initialize editor
const container = document.getElementById('container');
const editor = new SeatCraftEditor({
  container: 'container',
  width: container.clientWidth,
  height: container.clientHeight,
  grid: {
    enabled: true,
    size: 20,
    color: '#e2e8f0', // Explicit grid color matching CSS vars
  },
});

// Handle window resize
window.addEventListener('resize', () => {
  // We'll need a way to resize the editor, currently simpler to just reload or if editor supports resize?
  // Checking SeatCraftEditor interface... it doesn't seem to have a public resize() yet but we can update stage width/height
  // For now, let's just log or ignore, or we can assume the user will reload for layout changes.
  // Actually, let's try to update stage if accessible or just leave it initialized once.
  // Dynamic resizing usually requires an updateSize() method on the editor.
  if (editor.stage) {
    editor.stage.width(container.clientWidth);
    editor.stage.height(container.clientHeight);
    // Re-render grid if necessary? renderGrid calls batchDraw
    // But renderGrid loops based on config.width... which is internal private config.
    // So comprehensive resize needs a PR to Editor.
    // For this step, we just center 'initialization' correctly.
  }
});

let seatCounter = 1;

// Create seat button
document.getElementById('createSeat').addEventListener('click', () => {
  const x = Math.random() * 1000 + 100;
  const y = Math.random() * 500 + 100;
  const seat = editor.createSeat(x, y, 'regular');
  seat.setLabel(`A-${seatCounter++}`);
  console.log('✅ Seat created:', seat.getData());
});

// Create VIP seat button
document.getElementById('createVIPSeat').addEventListener('click', () => {
  const x = Math.random() * 1000 + 100;
  const y = Math.random() * 500 + 100;
  const seat = editor.createSeat(x, y, 'vip');
  seat.setLabel(`VIP-${seatCounter++}`);
  console.log('⭐ VIP Seat created:', seat.getData());
});

let tableCounter = 1;

// Create Round Table
document.getElementById('createRoundTable').addEventListener('click', () => {
  const x = Math.random() * 800 + 200;
  const y = Math.random() * 400 + 100;
  const table = editor.createRoundTable(x, y, 6);
  table.setLabel(`Table ${tableCounter++}`);
  console.log('⭕ Round Table created:', table.getData());
});

// Create Rect Table
document.getElementById('createRectTable').addEventListener('click', () => {
  const x = Math.random() * 800 + 200;
  const y = Math.random() * 400 + 100;
  const table = editor.createRectangularTable(x, y, 200, 100);
  table.setLabel(`Table ${tableCounter++}`);
  console.log('⬛ Rect Table created:', table.getData());
});

// Auto-Label button
document.getElementById('autoLabel').addEventListener('click', () => {
  const prefixInput = document.getElementById('labelPrefix');
  const startInput = document.getElementById('labelStart');

  const prefix = prefixInput.value || '';
  const startNumber = parseInt(startInput.value || '1', 10);

  editor.autoLabelSelected({
    prefix: prefix,
    startNumber: startNumber,
  });
  console.log('🏷️ Auto-label applied:', { prefix, startNumber });
});

// Export button
document.getElementById('exportJSON').addEventListener('click', () => {
  const data = editor.exportJSON();
  console.log('📦 Exported data:', data);

  // Download as file
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `seating-chart-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

// Toggle Rulers
document.getElementById('toggleRulers').addEventListener('click', () => {
  editor.toggleRulers();
  console.log('📏 Rulers toggled');
});

// Zoom controls
document.getElementById('zoomIn').addEventListener('click', () => {
  const currentZoom = editor.getZoom();
  editor.setZoom(currentZoom + 0.2);
  console.log('🔍 Zoom in:', editor.getZoom());
});

document.getElementById('zoomOut').addEventListener('click', () => {
  const currentZoom = editor.getZoom();
  editor.setZoom(currentZoom - 0.2);
  console.log('🔍 Zoom out:', editor.getZoom());
});

document.getElementById('resetZoom').addEventListener('click', () => {
  editor.setZoom(1.0);
  console.log('🔄 Zoom reset to 1.0');
});

// Listen to events
editor.on(EVENTS.OBJECT_CREATED, (seat) => {
  console.log('🎉 Event: Object created', seat);
});

editor.on(EVENTS.OBJECT_MODIFIED, (seat) => {
  console.log('✏️  Event: Object modified', seat);
});

editor.on(EVENTS.ZOOM_CHANGED, (zoom) => {
  console.log('🔍 Event: Zoom changed to', zoom.toFixed(2));
});

console.log('🚀 SeatCraft Kit initialized successfully!');
console.log('💡 Try creating seats and dragging them around');
