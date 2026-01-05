# SeatCraft Kit - Product Requirements Document (PRD)

**Version:** 1.0  
**Last Updated:** January 2026  
**Project Type:** Frontend-Only Canvas Library  
**Target Timeline:** 4-5 Weeks MVP

---

## 📋 Executive Summary

SeatCraft Kit is a high-performance, frontend-only JavaScript library for creating interactive seating chart editors. Built on Konva.js, it provides drag-and-drop seat/table management, collision detection, auto-labeling, and JSON-based data persistence. The library targets event organizers, venue managers, and SaaS applications requiring visual seating arrangements.

**Key Differentiators:**
- 60fps guaranteed performance with 10k+ seats
- Zero backend dependencies (pure frontend)
- Separate Editor & Viewer components
- Export/Import via JSON schema

---

## 🎯 Project Goals

### Primary Objectives
1. **Performance First:** Handle large-scale venues (10k+ seats) at 60fps
2. **Developer Experience:** Clean API, minimal setup, React/Vue compatible
3. **Production Ready:** Collision detection, undo/redo, mobile responsive

### Success Metrics
- ✅ Render 500 objects without frame drops (<16ms per frame)
- ✅ Export/Import JSON in <100ms for 1000 seats
- ✅ Mobile touch gestures with <50ms latency
- ✅ Bundle size <150KB (gzipped)

---

## 🏗️ Technical Architecture

### Tech Stack

**Core Library:**
```javascript
- Konva.js v9.x (Canvas Rendering Engine)
- TypeScript 5.x (Type Safety)
- Vite (Build Tool)
```

**Why Konva.js over Fabric.js:**
1. **Performance Optimization Tools:**
   - Layer system (background/main/drag)
   - Built-in caching: `shape.cache()`
   - `perfectDrawEnabled: false` for fast rendering
   - `listening: false` for non-interactive objects

2. **Native Group Dragging:**
   ```javascript
   const table = new Konva.Group({ draggable: true });
   table.add(seat1, seat2, seat3); // Drag table → seats follow
   ```

3. **Documentation Quality:**
   - 5493 code snippets vs Fabric's 3478
   - Benchmark Score: 89.2 vs 75.9
   - Official React/Vue bindings

4. **JSON Serialization:**
   ```javascript
   const json = stage.toJSON(); // Built-in export
   ```

### Layer Architecture

```
┌─────────────────────────────────────┐
│         Stage (Main Container)       │
├─────────────────────────────────────┤
│  Layer 1: Background                │  ← listening: false
│  - Grid lines                       │
│  - Ruler marks                      │
├─────────────────────────────────────┤
│  Layer 2: Main Objects              │  ← Interactive layer
│  - Seats (cached)                   │
│  - Tables (cached groups)           │
│  - Labels                           │
├─────────────────────────────────────┤
│  Layer 3: Drag Layer                │  ← Temporary during drag
│  - Active dragging object           │
├─────────────────────────────────────┤
│  Layer 4: UI Overlays               │
│  - Selection rectangle              │
│  - Collision indicators             │
│  - Tooltips                         │
└─────────────────────────────────────┘
```

**Performance Rationale:**
- Background layer: No events = zero hit detection overhead
- Main layer: Batch draw updates
- Drag layer: Isolate dragging to prevent redrawing 1000s of static objects
- UI layer: Separate to avoid cache invalidation

### Component Structure

```typescript
SeatCraftKit/
├── Editor          // Full editing capabilities
│   ├── Canvas      // Pan, zoom, grid
│   ├── Toolbar     // Create, delete, settings
│   └── Inspector   // Properties panel
│
└── Viewer          // Read-only + selection mode
    ├── Canvas      // Display only
    └── Selector    // Click to select seats
```

---

## 🚀 Feature Requirements

### P0: Must-Have (Launch Blockers)

#### 1. Canvas Engine

**Pan Controls:**
```javascript
// Mouse drag on empty space
stage.on('mousedown', (e) => {
  if (e.target === stage) startPan();
});

// Spacebar + drag shortcut
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') enablePanMode();
});

// Momentum scrolling (inertia)
stage.on('dragend', () => {
  applyMomentum(velocity);
});
```

**Zoom Controls:**
```javascript
// Range: 25% - 400%
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 4.0;

// Mouse wheel zoom (zoom to cursor position)
stage.on('wheel', (e) => {
  const pointer = stage.getPointerPosition();
  zoomToPoint(pointer, e.deltaY > 0 ? 0.9 : 1.1);
});

// Pinch gesture (mobile)
stage.on('touchmove', handlePinchZoom);

// Zoom controls UI
<ZoomControls onZoomIn={...} onZoomOut={...} onReset={...} />
```

**Grid System:**
```javascript
// Toggleable snap-to-grid
const GRID_SIZES = [10, 20, 50]; // pixels
let gridEnabled = true;
let gridSize = 20;

// Snap function
function snapToGrid(x, y) {
  if (!gridEnabled) return { x, y };
  return {
    x: Math.round(x / gridSize) * gridSize,
    y: Math.round(y / gridSize) * gridSize
  };
}

// Visual grid rendering (background layer)
function drawGrid(layer, width, height) {
  for (let i = 0; i < width; i += gridSize) {
    layer.add(new Konva.Line({
      points: [i, 0, i, height],
      stroke: '#ddd',
      strokeWidth: 1,
      listening: false // Critical for performance
    }));
  }
}
```

**Ruler System:**
```javascript
// Optional horizontal/vertical rulers
<Ruler 
  orientation="horizontal" 
  zoom={currentZoom}
  offset={panOffset}
/>
```

#### 2. Objects

**Seat Object:**
```typescript
interface Seat {
  id: string;
  type: 'seat';
  x: number;
  y: number;
  rotation: number; // degrees
  label: string; // e.g., "A-1"
  category: string; // "VIP", "Regular", "Wheelchair"
  metadata?: {
    price?: number;
    reserved?: boolean;
    [key: string]: any;
  };
}

// Konva implementation
const seat = new Konva.Circle({
  x: 100,
  y: 100,
  radius: 15,
  fill: getCategoryColor(category),
  stroke: 'black',
  strokeWidth: 2,
  draggable: true,
  perfectDrawEnabled: false, // Performance boost
  name: 'seat' // For selection queries
});

// Cache for performance
seat.cache();

// Label
const label = new Konva.Text({
  x: seat.x() - 10,
  y: seat.y() - 5,
  text: 'A-1',
  fontSize: 12,
  listening: false // Labels don't need events
});
```

**Round Table:**
```typescript
interface RoundTable {
  id: string;
  type: 'round_table';
  x: number; // center point
  y: number;
  radius: number;
  seatCount: 4 | 6 | 8 | 10;
  rotation: number;
  label: string; // e.g., "Table 1"
  seats: Seat[]; // Auto-generated
}

// Auto-arrange seats around circle
function createRoundTable(config: RoundTable) {
  const group = new Konva.Group({ draggable: true });
  
  // Table circle
  const table = new Konva.Circle({
    radius: config.radius,
    fill: '#8B4513',
    stroke: 'black',
    strokeWidth: 3
  });
  group.add(table);
  
  // Auto-arrange seats
  const angleStep = (2 * Math.PI) / config.seatCount;
  const seatRadius = config.radius + 20; // Offset from table edge
  
  for (let i = 0; i < config.seatCount; i++) {
    const angle = i * angleStep;
    const seat = new Konva.Circle({
      x: Math.cos(angle) * seatRadius,
      y: Math.sin(angle) * seatRadius,
      radius: 15,
      fill: '#4CAF50',
      stroke: 'black',
      strokeWidth: 2
    });
    group.add(seat);
  }
  
  return group;
}
```

**Rectangular Table:**
```typescript
interface RectangularTable {
  id: string;
  type: 'rect_table';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  seatConfig: {
    top: number;    // Seats on top edge
    right: number;  // Seats on right edge
    bottom: number; // Seats on bottom edge
    left: number;   // Seats on left edge
  };
  label: string;
  seats: Seat[];
}

// Preset configurations
const PRESETS = {
  '2x2': { top: 2, right: 0, bottom: 2, left: 0 },
  '2x3': { top: 3, right: 0, bottom: 3, left: 0 },
  '2x4': { top: 4, right: 0, bottom: 4, left: 0 }
};
```

**Table Behaviors:**
```javascript
// Drag table → seats follow
group.on('dragmove', () => {
  // Seats are children of group, auto-follow parent transform
});

// Rotation handle
const rotationHandle = new Konva.Circle({
  x: table.width() / 2,
  y: -30, // Above table
  radius: 10,
  fill: 'blue',
  draggable: true
});

rotationHandle.on('dragmove', (e) => {
  const angle = calculateAngle(group.position(), e.target.position());
  group.rotation(angle);
});

// Resize handle
const resizeHandle = new Konva.Circle({
  x: table.width(),
  y: table.height(),
  radius: 10,
  fill: 'green',
  draggable: true
});

resizeHandle.on('dragmove', (e) => {
  const newWidth = e.target.x();
  const newHeight = e.target.y();
  table.size({ width: newWidth, height: newHeight });
  repositionSeats(); // Recalculate seat positions
});
```

#### 3. Interaction

**Drag & Drop (60fps Guarantee):**
```javascript
// Ghost dragging technique (move to drag layer)
seat.on('dragstart', (e) => {
  const node = e.target;
  node.moveTo(dragLayer); // Isolate from main layer
  dragLayer.draw();
});

seat.on('dragend', (e) => {
  const node = e.target;
  node.moveTo(mainLayer); // Return to main layer
  mainLayer.batchDraw(); // Batch update
});

// Snap to grid during drag
seat.on('dragmove', (e) => {
  const pos = snapToGrid(e.target.x(), e.target.y());
  e.target.position(pos);
});
```

**Multi-Select:**
```javascript
const selectedNodes = [];

// Shift + Click
stage.on('click', (e) => {
  if (!e.evt.shiftKey) return;
  
  const node = e.target;
  if (node.name() === 'seat' || node.name() === 'table') {
    toggleSelection(node);
  }
});

// Drag rectangle selection
let selectionRect = null;
let selectionStart = null;

stage.on('mousedown', (e) => {
  if (e.target !== stage) return;
  
  selectionStart = stage.getPointerPosition();
  selectionRect = new Konva.Rect({
    x: selectionStart.x,
    y: selectionStart.y,
    width: 0,
    height: 0,
    stroke: 'blue',
    strokeWidth: 2,
    dash: [4, 4],
    listening: false
  });
  overlayLayer.add(selectionRect);
});

stage.on('mousemove', (e) => {
  if (!selectionRect) return;
  
  const pos = stage.getPointerPosition();
  selectionRect.size({
    width: pos.x - selectionStart.x,
    height: pos.y - selectionStart.y
  });
  overlayLayer.batchDraw();
});

stage.on('mouseup', () => {
  if (!selectionRect) return;
  
  // Find intersecting nodes
  const box = selectionRect.getClientRect();
  const intersecting = mainLayer.getChildren((node) => {
    if (node.name() !== 'seat' && node.name() !== 'table') return false;
    return haveIntersection(box, node.getClientRect());
  });
  
  selectNodes(intersecting);
  selectionRect.destroy();
  selectionRect = null;
});

// Ctrl + A (select all)
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.key === 'a') {
    e.preventDefault();
    selectAll();
  }
});
```

**Bulk Operations:**
```javascript
// Delete selected
function deleteSelected() {
  selectedNodes.forEach(node => node.destroy());
  selectedNodes = [];
  mainLayer.batchDraw();
}

// Move selected
function moveSelected(dx, dy) {
  selectedNodes.forEach(node => {
    node.move({ x: dx, y: dy });
  });
  mainLayer.batchDraw();
}

// Rotate selected
function rotateSelected(angle) {
  selectedNodes.forEach(node => {
    node.rotate(angle);
  });
  mainLayer.batchDraw();
}

// Duplicate (Ctrl + D)
function duplicateSelected() {
  const duplicates = selectedNodes.map(node => {
    const clone = node.clone({
      x: node.x() + 20, // Offset
      y: node.y() + 20
    });
    mainLayer.add(clone);
    return clone;
  });
  
  selectedNodes = duplicates;
  mainLayer.batchDraw();
}
```

**Collision Detection:**
```javascript
// Check collisions during drag
seat.on('dragmove', (e) => {
  const node = e.target;
  const hasCollision = checkCollision(node);
  
  // Visual feedback
  node.stroke(hasCollision ? 'red' : 'black');
  node.strokeWidth(hasCollision ? 4 : 2);
});

function checkCollision(node) {
  const box = node.getClientRect();
  
  // Check against all other nodes
  const others = mainLayer.getChildren((n) => {
    return n !== node && (n.name() === 'seat' || n.name() === 'table');
  });
  
  return others.some(other => {
    return haveIntersection(box, other.getClientRect());
  });
}

// Bounding box intersection
function haveIntersection(r1, r2) {
  return !(
    r2.x > r1.x + r1.width ||
    r2.x + r2.width < r1.x ||
    r2.y > r1.y + r1.height ||
    r2.y + r2.height < r1.y
  );
}
```

#### 4. Data Management

**Auto-Labeling:**
```javascript
// Auto-number selected seats
function autoLabel(selectedSeats, config) {
  const { prefix = 'A', startNumber = 1 } = config;
  
  // Sort by position (left-to-right, top-to-bottom)
  const sorted = selectedSeats.sort((a, b) => {
    if (Math.abs(a.y() - b.y()) < 20) {
      return a.x() - b.x(); // Same row, sort by x
    }
    return a.y() - b.y(); // Different row, sort by y
  });
  
  sorted.forEach((seat, index) => {
    const label = `${prefix}-${startNumber + index}`;
    seat.setAttr('label', label);
    updateSeatLabel(seat, label);
  });
}

// Auto-number table seats
function autoLabelTable(table, tableNumber) {
  const seats = table.find('.seat');
  seats.forEach((seat, index) => {
    const label = `T${tableNumber}-${index + 1}`;
    seat.setAttr('label', label);
    updateSeatLabel(seat, label);
  });
}
```

**Manual Label Edit:**
```javascript
// Double-click to edit
seat.on('dblclick', (e) => {
  const node = e.target;
  const currentLabel = node.getAttr('label');
  
  // Show inline input
  const input = createInlineInput(node.x(), node.y(), currentLabel);
  
  input.addEventListener('blur', () => {
    const newLabel = input.value;
    node.setAttr('label', newLabel);
    updateSeatLabel(node, newLabel);
    input.remove();
  });
  
  input.focus();
});
```

**Categories:**
```typescript
interface Category {
  id: string;
  name: string;
  color: string;
  price?: number;
  metadata?: Record<string, any>;
}

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'vip', name: 'VIP', color: '#FFD700' },
  { id: 'regular', name: 'Regular', color: '#4CAF50' },
  { id: 'wheelchair', name: 'Wheelchair', color: '#2196F3' }
];

// Add/Edit categories
function addCategory(category: Category) {
  categories.push(category);
  updateCategoryPanel();
}

// Assign category to seat
function assignCategory(seat, categoryId) {
  const category = categories.find(c => c.id === categoryId);
  seat.setAttr('category', categoryId);
  seat.fill(category.color);
  mainLayer.batchDraw();
}
```

**Export/Import:**
```typescript
// Export Schema
interface SeatChartData {
  version: string; // "1.0"
  metadata: {
    title: string;
    venue: string;
    capacity: number;
    createdAt: string;
    updatedAt: string;
  };
  canvas: {
    width: number;
    height: number;
    zoom: number;
    panOffset: { x: number; y: number };
  };
  categories: Category[];
  seats: Seat[];
  tables: (RoundTable | RectangularTable)[];
}

// Export function
function exportJSON(): SeatChartData {
  return {
    version: '1.0',
    metadata: {
      title: chartTitle,
      venue: venueName,
      capacity: countSeats(),
      createdAt: createdTimestamp,
      updatedAt: new Date().toISOString()
    },
    canvas: {
      width: stage.width(),
      height: stage.height(),
      zoom: currentZoom,
      panOffset: { x: stage.x(), y: stage.y() }
    },
    categories: categories,
    seats: extractSeatsData(),
    tables: extractTablesData()
  };
}

// Import function
function importJSON(data: SeatChartData) {
  // Validate schema version
  if (data.version !== '1.0') {
    throw new Error('Incompatible schema version');
  }
  
  // Clear existing
  clearCanvas();
  
  // Restore canvas state
  stage.size({ width: data.canvas.width, height: data.canvas.height });
  stage.scale({ x: data.canvas.zoom, y: data.canvas.zoom });
  stage.position(data.canvas.panOffset);
  
  // Restore categories
  categories = data.categories;
  
  // Restore seats
  data.seats.forEach(seatData => {
    const seat = createSeat(seatData);
    mainLayer.add(seat);
  });
  
  // Restore tables
  data.tables.forEach(tableData => {
    const table = createTable(tableData);
    mainLayer.add(table);
  });
  
  mainLayer.batchDraw();
}

// Download as file
function downloadJSON() {
  const data = exportJSON();
  const blob = new Blob([JSON.stringify(data, null, 2)], { 
    type: 'application/json' 
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${data.metadata.title || 'seating-chart'}.json`;
  a.click();
}
```

**Viewer Component:**
```typescript
interface ViewerProps {
  data: SeatChartData;
  mode: 'readonly' | 'select'; // Select mode for booking
  onSeatSelect?: (seatId: string) => void;
  selectedSeats?: string[];
}

function Viewer({ data, mode, onSeatSelect, selectedSeats }: ViewerProps) {
  const stage = new Konva.Stage({
    container: 'viewer-container',
    width: data.canvas.width,
    height: data.canvas.height,
    draggable: mode === 'readonly' // Pan only in readonly mode
  });
  
  const layer = new Konva.Layer();
  stage.add(layer);
  
  // Render seats
  data.seats.forEach(seatData => {
    const seat = createSeat(seatData);
    seat.draggable(false); // Disable drag
    
    if (mode === 'select') {
      seat.on('click', () => {
        onSeatSelect?.(seatData.id);
      });
      
      // Highlight selected
      const isSelected = selectedSeats?.includes(seatData.id);
      seat.stroke(isSelected ? 'blue' : 'black');
      seat.strokeWidth(isSelected ? 4 : 2);
    }
    
    layer.add(seat);
  });
  
  // Render tables
  data.tables.forEach(tableData => {
    const table = createTable(tableData);
    table.draggable(false);
    layer.add(table);
  });
  
  layer.draw();
}
```

#### 5. Performance Requirements

**Virtual Rendering:**
```javascript
// Only render visible objects (viewport culling)
function getVisibleNodes() {
  const viewport = {
    x: -stage.x() / stage.scaleX(),
    y: -stage.y() / stage.scaleY(),
    width: stage.width() / stage.scaleX(),
    height: stage.height() / stage.scaleY()
  };
  
  return allNodes.filter(node => {
    const box = node.getClientRect();
    return haveIntersection(viewport, box);
  });
}

// Update on pan/zoom
stage.on('dragend', updateVisibleNodes);
stage.on('wheel', updateVisibleNodes);

function updateVisibleNodes() {
  const visible = getVisibleNodes();
  
  // Hide invisible nodes
  allNodes.forEach(node => {
    node.visible(visible.includes(node));
  });
  
  mainLayer.batchDraw();
}
```

**60fps Benchmark:**
```javascript
// Performance monitoring
let frameCount = 0;
let lastTime = performance.now();

function measureFPS() {
  frameCount++;
  const currentTime = performance.now();
  const elapsed = currentTime - lastTime;
  
  if (elapsed >= 1000) {
    const fps = (frameCount / elapsed) * 1000;
    console.log(`FPS: ${fps.toFixed(1)}`);
    
    // Alert if below 60fps
    if (fps < 60) {
      console.warn('Performance degradation detected');
    }
    
    frameCount = 0;
    lastTime = currentTime;
  }
  
  requestAnimationFrame(measureFPS);
}

// Benchmark test
function runBenchmark(objectCount = 500) {
  console.log(`Running benchmark with ${objectCount} objects...`);
  
  for (let i = 0; i < objectCount; i++) {
    const seat = new Konva.Circle({
      x: Math.random() * stage.width(),
      y: Math.random() * stage.height(),
      radius: 15,
      fill: '#4CAF50',
      draggable: true,
      perfectDrawEnabled: false
    });
    seat.cache(); // Critical for performance
    mainLayer.add(seat);
  }
  
  mainLayer.batchDraw();
  measureFPS();
}
```

**Mobile Responsive:**
```javascript
// Touch gestures
let lastDist = 0;

stage.on('touchstart', (e) => {
  if (e.evt.touches.length === 2) {
    // Pinch zoom
    const touch1 = e.evt.touches[0];
    const touch2 = e.evt.touches[1];
    lastDist = getDistance(touch1, touch2);
  }
});

stage.on('touchmove', (e) => {
  if (e.evt.touches.length === 2) {
    e.evt.preventDefault();
    
    const touch1 = e.evt.touches[0];
    const touch2 = e.evt.touches[1];
    const dist = getDistance(touch1, touch2);
    
    const scale = dist / lastDist;
    const oldScale = stage.scaleX();
    const newScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, oldScale * scale));
    
    stage.scale({ x: newScale, y: newScale });
    stage.batchDraw();
    
    lastDist = dist;
  }
});

// Tap to select
stage.on('tap', (e) => {
  const node = e.target;
  if (node.name() === 'seat' || node.name() === 'table') {
    toggleSelection(node);
  }
});

function getDistance(p1, p2) {
  return Math.sqrt(
    Math.pow(p2.clientX - p1.clientX, 2) + 
    Math.pow(p2.clientY - p1.clientY, 2)
  );
}
```

---

### ⭐ P1: Nice-to-Have (Post-MVP)

#### Undo/Redo System
```typescript
interface HistoryState {
  data: SeatChartData;
  timestamp: number;
}

class HistoryManager {
  private history: HistoryState[] = [];
  private currentIndex = -1;
  private maxSteps = 50;
  
  push(state: SeatChartData) {
    // Remove future states if we're not at the end
    this.history = this.history.slice(0, this.currentIndex + 1);
    
    // Add new state
    this.history.push({
      data: JSON.parse(JSON.stringify(state)), // Deep clone
      timestamp: Date.now()
    });
    
    // Limit history size
    if (this.history.length > this.maxSteps) {
      this.history.shift();
    } else {
      this.currentIndex++;
    }
  }
  
  undo(): SeatChartData | null {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      return this.history[this.currentIndex].data;
    }
    return null;
  }
  
  redo(): SeatChartData | null {
    if (this.currentIndex < this.history.length - 1) {
      this.currentIndex++;
      return this.history[this.currentIndex].data;
    }
    return null;
  }
}

// Usage
const history = new HistoryManager();

// Save state after each action
seat.on('dragend', () => {
  history.push(exportJSON());
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.key === 'z') {
    const state = history.undo();
    if (state) importJSON(state);
  }
  if (e.ctrlKey && e.key === 'y') {
    const state = history.redo();
    if (state) importJSON(state);
  }
});
```

#### Keyboard Shortcuts
```typescript
const SHORTCUTS = {
  'Delete': deleteSelected,
  'Escape': clearSelection,
  'Ctrl+A': selectAll,
  'Ctrl+D': duplicateSelected,
  'Ctrl+Z': undo,
  'Ctrl+Y': redo,
  'Ctrl+C': copySelected,
  'Ctrl+V': pasteSelected,
  'ArrowUp': () => moveSelected(0, -10),
  'ArrowDown': () => moveSelected(0, 10),
  'ArrowLeft': () => moveSelected(-10, 0),
  'ArrowRight': () => moveSelected(10, 0),
};

document.addEventListener('keydown', (e) => {
  const key = e.ctrlKey ? `Ctrl+${e.key}` : e.key;
  const handler = SHORTCUTS[key];
  if (handler) {
    e.preventDefault();
    handler();
  }
});
```

#### Template Library
```typescript
const TEMPLATES = {
  theater: {
    name: 'Theater Style',
    rows: 20,
    seatsPerRow: 30,
    aisleEvery: 10,
    rowSpacing: 40,
    seatSpacing: 35
  },
  banquet: {
    name: 'Banquet Hall',
    tables: [
      { type: 'round', count: 12, seats: 8 },
      { type: 'rect', count: 4, seats: 10 }
    ],
    spacing: 100
  },
  classroom: {
    name: 'Classroom',
    rows: 6,
    columns: 5,
    tableSize: { width: 120, height: 60 },
    spacing: 50
  }
};

function applyTemplate(templateId: string) {
  const template = TEMPLATES[templateId];
  clearCanvas();
  generateFromTemplate(template);
}
```

#### Smart Guides
```javascript
// Show alignment guides
const guides = {
  horizontal: [],
  vertical: []
};

seat.on('dragmove', (e) => {
  const node = e.target;
  const threshold = 5; // pixels
  
  // Check alignment with other nodes
  const others = mainLayer.find('.seat, .table');
  
  others.forEach(other => {
    if (other === node) return;
    
    // Horizontal alignment
    if (Math.abs(node.y() - other.y()) < threshold) {
      drawGuide('horizontal', other.y());
      node.y(other.y()); // Snap
    }
    
    // Vertical alignment
    if (Math.abs(node.x() - other.x()) < threshold) {
      drawGuide('vertical', other.x());
      node.x(other.x()); // Snap
    }
  });
});

seat.on('dragend', () => {
  clearGuides();
});
```

---

## 📊 Data Schema Specification

### JSON Schema v1.0

```typescript
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "SeatChart",
  "type": "object",
  "required": ["version", "metadata", "canvas", "categories", "seats", "tables"],
  "properties": {
    "version": {
      "type": "string",
      "const": "1.0"
    },
    "metadata": {
      "type": "object",
      "properties": {
        "title": { "type": "string" },
        "venue": { "type": "string" },
        "capacity": { "type": "number" },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      }
    },
    "canvas": {
      "type": "object",
      "properties": {
        "width": { "type": "number" },
        "height": { "type": "number" },
        "zoom": { "type": "number", "minimum": 0.25, "maximum": 4.0 },
        "panOffset": {
          "type": "object",
          "properties": {
            "x": { "type": "number" },
            "y": { "type": "number" }
          }
        }
      }
    },
    "categories": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": { "type": "string" },
          "name": { "type": "string" },
          "color": { "type": "string", "pattern": "^#[0-9A-F]{6}$" },
          "price": { "type": "number" },
          "metadata": { "type": "object" }
        }
      }
    },
    "seats": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": { "type": "string" },
          "type": { "const": "seat" },
          "x": { "type": "number" },
          "y": { "type": "number" },
          "rotation": { "type": "number" },
          "label": { "type": "string" },
          "category": { "type": "string" },
          "metadata": { "type": "object" }
        }
      }
    },
    "tables": {
      "type": "array",
      "items": {
        "oneOf": [
          {
            "type": "object",
            "properties": {
              "id": { "type": "string" },
              "type": { "const": "round_table" },
              "x": { "type": "number" },
              "y": { "type": "number" },
              "radius": { "type": "number" },
              "seatCount": { "enum": [4, 6, 8, 10] },
              "rotation": { "type": "number" },
              "label": { "type": "string" },
              "seats": { "type": "array" }
            }
          },
          {
            "type": "object",
            "properties": {
              "id": { "type": "string" },
              "type": { "const": "rect_table" },
              "x": { "type": "number" },
              "y": { "type": "number" },
              "width": { "type": "number" },
              "height": { "type": "number" },
              "rotation": { "type": "number" },
              "seatConfig": {
                "type": "object",
                "properties": {
                  "top": { "type": "number" },
                  "right": { "type": "number" },
                  "bottom": { "type": "number" },
                  "left": { "type": "number" }
                }
              },
              "label": { "type": "string" },
              "seats": { "type": "array" }
            }
          }
        ]
      }
    }
  }
}
```

---

## 🔌 API Documentation

### Editor API

```typescript
class SeatCraftEditor {
  constructor(config: EditorConfig);
  
  // Canvas methods
  setZoom(level: number): void;
  getZoom(): number;
  pan(dx: number, dy: number): void;
  resetView(): void;
  
  // Object creation
  createSeat(x: number, y: number, category?: string): Seat;
  createRoundTable(x: number, y: number, seatCount: number): RoundTable;
  createRectTable(x: number, y: number, config: SeatConfig): RectangularTable;
  
  // Selection
  selectAll(): void;
  clearSelection(): void;
  getSelected(): (Seat | Table)[];
  
  // Operations
  deleteSelected(): void;
  duplicateSelected(): void;
  moveSelected(dx: number, dy: number): void;
  rotateSelected(angle: number): void;
  
  // Labels
  autoLabel(config: LabelConfig): void;
  setLabel(objectId: string, label: string): void;
  
  // Categories
  addCategory(category: Category): void;
  updateCategory(id: string, updates: Partial<Category>): void;
  deleteCategory(id: string): void;
  assignCategory(objectId: string, categoryId: string): void;
  
  // Data
  exportJSON(): SeatChartData;
  importJSON(data: SeatChartData): void;
  
  // Events
  on(event: string, handler: Function): void;
  off(event: string, handler: Function): void;
  
  // Destroy
  destroy(): void;
}

// Events
editor.on('object:created', (obj) => {});
editor.on('object:deleted', (obj) => {});
editor.on('object:modified', (obj) => {});
editor.on('selection:changed', (selected) => {});
editor.on('collision:detected', (objects) => {});
```

### Viewer API

```typescript
class SeatCraftViewer {
  constructor(config: ViewerConfig);
  
  // Display
  loadData(data: SeatChartData): void;
  setZoom(level: number): void;
  pan(dx: number, dy: number): void;
  
  // Selection (if mode = 'select')
  selectSeat(seatId: string): void;
  deselectSeat(seatId: string): void;
  getSelectedSeats(): string[];
  
  // Query
  getSeatInfo(seatId: string): Seat | null;
  getTableInfo(tableId: string): Table | null;
  
  // Events
  on(event: string, handler: Function): void;
  
  // Destroy
  destroy(): void;
}

// Events
viewer.on('seat:click', (seatId) => {});
viewer.on('seat:hover', (seatId) => {});
```

---

## 🎨 UI/UX Guidelines

### Editor Interface

```
┌─────────────────────────────────────────────────────────────┐
│  Toolbar                                                     │
│  [Pan] [Seat] [Round Table] [Rect Table] [Delete] [Undo]   │
│  Zoom: [−] 100% [+]    Grid: [✓] 20px                      │
└─────────────────────────────────────────────────────────────┘
┌────────┬──────────────────────────────────┬────────────────┐
│        │                                  │                │
│ Object │         Canvas                   │  Properties    │
│ Tree   │                                  │                │
│        │   ┌───────────────┐              │  Label: A-1    │
│ └ Seats│   │ ○ ○ ○ ○ ○   │              │  Category: VIP │
│   ├ A-1│   │ ○ ○ ○ ○ ○   │              │  Color: Gold   │
│   ├ A-2│   │             │              │                │
│   └ A-3│   │   ┌─────┐   │              │  [Delete]      │
│        │   │   │TABLE│   │              │  [Duplicate]   │
│ └ Tables│  │   └─────┘   │              │                │
│   ├ T-1│   │             │              │                │
│   └ T-2│   └───────────────┘              │                │
│        │                                  │                │
└────────┴──────────────────────────────────┴────────────────┘
```

### Viewer Interface

```
┌─────────────────────────────────────────────────────────────┐
│  Controls: Zoom [−] 100% [+]                               │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│              ┌───────────────────┐                          │
│              │  ○ ○ ○ ○ ○       │                          │
│              │  ○ ○ ○ ○ ○       │  ← Click to select      │
│              │                   │                          │
│              │    ┌─────┐        │                          │
│              │    │TABLE│        │                          │
│              │    └─────┘        │                          │
│              └───────────────────┘                          │
│                                                             │
│  Legend:                                                    │
│  ○ VIP ($100)  ○ Regular ($50)  ○ Wheelchair ($50)        │
└─────────────────────────────────────────────────────────────┘
```

---

## 🧪 Testing Strategy

### Unit Tests
- Object creation (seats, tables)
- Selection logic
- Collision detection
- Label generation
- JSON export/import

### Performance Tests
```javascript
describe('Performance Benchmarks', () => {
  it('should render 500 seats in <100ms', () => {
    const start = performance.now();
    for (let i = 0; i < 500; i++) {
      editor.createSeat(Math.random() * 800, Math.random() * 600);
    }
    const duration = performance.now() - start;
    expect(duration).toBeLessThan(100);
  });
  
  it('should maintain 60fps during drag with 500 objects', () => {
    // Create 500 objects
    for (let i = 0; i < 500; i++) {
      editor.createSeat(Math.random() * 800, Math.random() * 600);
    }
    
    // Simulate drag
    const fps = measureFPSDuringDrag();
    expect(fps).toBeGreaterThanOrEqual(60);
  });
  
  it('should export 1000 seats to JSON in <100ms', () => {
    // Create 1000 seats
    for (let i = 0; i < 1000; i++) {
      editor.createSeat(Math.random() * 800, Math.random() * 600);
    }
    
    const start = performance.now();
    const json = editor.exportJSON();
    const duration = performance.now() - start;
    
    expect(duration).toBeLessThan(100);
    expect(json.seats.length).toBe(1000);
  });
});
```

### Integration Tests
- End-to-end workflows
- Multi-select + bulk operations
- Undo/redo consistency
- Import → Edit → Export data integrity

### Browser Compatibility
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Android)

---

## 📦 Deliverables

### MVP Deliverables (Week 4-5)
1. **Core Library**
   - `seatcraft-kit.js` (minified + gzipped <150KB)
   - TypeScript definitions

2. **Documentation**
   - API Reference
   - Getting Started Guide
   - Code Examples

3. **Demo**
   - Interactive playground
   - Sample templates

### Post-MVP (Week 6+)
1. React/Vue wrapper components
2. Plugin system
3. Advanced templates
4. Collaboration features (optional)

---

## 🚧 Known Limitations

1. **Browser Constraints:**
   - Canvas size limited to ~8192x8192 px (browser dependent)
   - Memory usage scales with object count

2. **Mobile Performance:**
   - Touch responsiveness may degrade with >2000 objects
   - Consider disabling animations on mobile

3. **Accessibility:**
   - Canvas-based rendering has limited screen reader support
   - Provide keyboard navigation alternatives

4. **Scalability:**
   - Virtual rendering required for >5000 objects
   - Consider server-side rendering for massive venues

---

## 📈 Success Criteria

### Performance Metrics
- ✅ 60fps with 500 objects (drag, zoom, pan)
- ✅ <100ms JSON export for 1000 seats
- ✅ <16ms per frame during interactions

### Functionality Metrics
- ✅ All P0 features implemented
- ✅ Zero critical bugs
- ✅ <5% crash rate in supported browsers

### Developer Experience
- ✅ <10 lines of code to get started
- ✅ TypeScript support
- ✅ Comprehensive documentation

### User Experience
- ✅ Intuitive drag & drop
- ✅ Mobile responsive
- ✅ Collision detection accuracy >95%

---

## 🗓️ Timeline Breakdown

### Week 1-2: Foundation
- ✅ Konva.js setup
- ✅ Layer architecture
- ✅ Basic seat/table creation
- ✅ Pan/zoom controls

### Week 2-3: Interactions
- ✅ Drag & drop optimization
- ✅ Multi-select
- ✅ Collision detection
- ✅ Bulk operations

### Week 3-4: Data & UI
- ✅ Auto-labeling
- ✅ Categories
- ✅ JSON export/import
- ✅ Viewer component

### Week 4-5: Polish
- ✅ Performance optimization
- ✅ Mobile gestures
- ✅ Documentation
- ✅ Demo/playground

---

## 🔗 References

- [Konva.js Documentation](https://konvajs.org/docs/)
- [Performance Optimization Guide](https://konvajs.org/docs/performance/)
- [React Konva](https://konvajs.org/docs/react/)
- [Canvas API Specification](https://html.spec.whatwg.org/multipage/canvas.html)

---

**Document Status:** Draft v1.0  
**Next Review:** After Week 2 Implementation  
**Maintainer:** Development Team