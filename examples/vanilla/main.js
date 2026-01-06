import { SeatCraftEditor, EVENTS } from '../../src/index.ts';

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
  minimap: {
    enabled: true,
    container: 'minimap',
    width: 180,
    height: 130,
  },
});

// Use ResizeObserver for more reliable layout synchronization
const resizeObserver = new ResizeObserver((entries) => {
  for (const entry of entries) {
    if (entry.target === container) {
      editor.resize(); // editor.resize() now handles internal measurement
    }
  }
});
resizeObserver.observe(container);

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

// ========================
// NEW: Undo / Redo Buttons
// ========================
document.getElementById('undoBtn').addEventListener('click', () => {
  editor.undo();
  console.log('↩️ Undo triggered');
});

document.getElementById('redoBtn').addEventListener('click', () => {
  editor.redo();
  console.log('↪️ Redo triggered');
});

// ========================
// NEW: Delete Selected
// ========================
let currentSelection = [];

document.getElementById('deleteSelected').addEventListener('click', () => {
  if (currentSelection.length === 0) {
    console.log('⚠️ No objects selected to delete');
    return;
  }
  currentSelection.forEach((obj) => {
    editor.deleteObject(obj.id);
  });
  console.log('🗑️ Deleted', currentSelection.length, 'object(s)');
  currentSelection = [];
  updateSelectionPanel([]);
});

// ========================
// NEW: Export Image
// ========================
document.getElementById('exportImage').addEventListener('click', () => {
  const dataUrl = editor.exportAsImage({ pixelRatio: 2 });
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `seating-chart-${Date.now()}.png`;
  a.click();
  console.log('🖼️ Image exported');
});

// ========================
// NEW: Import JSON
// ========================
document.getElementById('importJSON').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = JSON.parse(event.target.result);
      editor.loadJSON(data);
      console.log('📂 JSON imported successfully:', data);
    } catch (err) {
      console.error('❌ Failed to parse JSON:', err);
      alert('Invalid JSON file');
    }
  };
  reader.readAsText(file);
  e.target.value = ''; // Reset input for re-import
});

// ========================
// NEW: Selection Info Panel
// ========================
const selectionPanel = document.getElementById('selectionPanel');

function updateSelectionPanel(selection) {
  currentSelection = selection;

  if (selection.length === 0) {
    selectionPanel.innerHTML = '<em>No selection</em>';
    return;
  }

  const items = selection.map((obj) => {
    const data = obj.getData();
    return `<div style="margin-bottom: 0.5rem; padding-bottom: 0.5rem; border-bottom: 1px dashed var(--border-color);">
      <strong>${data.type}</strong><br/>
      <small>ID: ${data.id}</small><br/>
      <small>Label: ${data.label || '(none)'}</small>
    </div>`;
  });

  selectionPanel.innerHTML = `
    <div style="margin-bottom: 0.5rem; font-weight: 600;">${selection.length} selected</div>
    ${items.join('')}
  `;
}

// Listen to events
editor.on(EVENTS.OBJECT_CREATED, (obj) => {
  console.log('🎉 Event: Object created', obj);
});

editor.on(EVENTS.OBJECT_MODIFIED, (obj) => {
  console.log('✏️  Event: Object modified', obj);
});

editor.on(EVENTS.OBJECT_DELETED, (id) => {
  console.log('🗑️ Event: Object deleted', id);
});

editor.on(EVENTS.ZOOM_CHANGED, (zoom) => {
  console.log('🔍 Event: Zoom changed to', zoom.toFixed(2));
});

editor.on(EVENTS.SELECTION_CHANGED, (selection) => {
  console.log('🎯 Event: Selection changed', selection.length, 'items');
  updateSelectionPanel(selection);
});

console.log('🚀 SeatCraft Kit initialized successfully!');
console.log('💡 All features are now wired and ready to test');
