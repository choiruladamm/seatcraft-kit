# SeatCraft Kit - Setup & Development Guide

**Version:** 1.0  
**Last Updated:** January 2026  
**Estimated Setup Time:** 30 minutes

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Project Structure](#project-structure)
3. [Installation](#installation)
4. [Initial Configuration](#initial-configuration)
5. [Core Implementation](#core-implementation)
6. [Development Workflow](#development-workflow)
7. [Build & Distribution](#build--distribution)
8. [Testing Setup](#testing-setup)
9. [Deployment](#deployment)

---

## 🔧 Prerequisites

### Required Software

```bash
# Node.js (v18+ recommended)
node --version  # Should be >= 18.0.0

# npm or pnpm
npm --version   # >= 9.0.0
pnpm --version  # >= 8.0.0 (optional, faster)

# Git
git --version   # Any recent version
```

### Recommended Tools

- **Code Editor:** VS Code with extensions:
  - ESLint
  - Prettier
  - TypeScript and JavaScript Language Features
  - Error Lens
  
- **Browser DevTools:** Chrome/Firefox with:
  - React DevTools (optional)
  - Performance profiling tools

---

## 📁 Project Structure

```
seatcraft-kit/
├── src/
│   ├── core/                      # Core library code
│   │   ├── SeatCraftEditor.ts     # Main editor class
│   │   ├── SeatCraftViewer.ts     # Viewer component
│   │   ├── Stage.ts               # Stage management
│   │   ├── LayerManager.ts        # Layer system
│   │   └── PerformanceMonitor.ts  # FPS tracking
│   │
│   ├── objects/                   # Canvas objects
│   │   ├── Seat.ts                # Seat implementation
│   │   ├── RoundTable.ts          # Round table
│   │   ├── RectangularTable.ts    # Rectangular table
│   │   └── BaseObject.ts          # Shared object logic
│   │
│   ├── features/                  # Feature modules
│   │   ├── DragDrop.ts            # Drag & drop logic
│   │   ├── MultiSelect.ts         # Selection system
│   │   ├── Collision.ts           # Collision detection
│   │   ├── AutoLabel.ts           # Auto-labeling
│   │   ├── Categories.ts          # Category management
│   │   └── Grid.ts                # Grid & snap system
│   │
│   ├── ui/                        # UI components (optional)
│   │   ├── Toolbar.ts
│   │   ├── PropertiesPanel.ts
│   │   └── ZoomControls.ts
│   │
│   ├── utils/                     # Utility functions
│   │   ├── geometry.ts            # Math helpers
│   │   ├── validation.ts          # Data validation
│   │   └── constants.ts           # Constants
│   │
│   ├── types/                     # TypeScript types
│   │   ├── index.ts               # Main type exports
│   │   ├── objects.ts             # Object interfaces
│   │   └── data.ts                # Data schema types
│   │
│   └── index.ts                   # Library entry point
│
├── examples/                      # Demo applications
│   ├── vanilla/                   # Vanilla JS example
│   │   ├── index.html
│   │   └── main.js
│   ├── react/                     # React example
│   │   └── App.tsx
│   └── vue/                       # Vue example
│       └── App.vue
│
├── tests/                         # Test files
│   ├── unit/
│   │   ├── Seat.test.ts
│   │   ├── Table.test.ts
│   │   └── Collision.test.ts
│   ├── integration/
│   │   └── workflow.test.ts
│   └── performance/
│       └── benchmark.test.ts
│
├── docs/                          # Documentation
│   ├── api/
│   │   ├── editor.md
│   │   └── viewer.md
│   ├── guides/
│   │   ├── getting-started.md
│   │   └── performance.md
│   └── examples/
│       └── code-samples.md
│
├── scripts/                       # Build scripts
│   ├── build.js
│   └── version.js
│
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .eslintrc.json
├── .prettierrc
├── .gitignore
└── README.md
```

---

## 🚀 Installation

### Step 1: Initialize Project

```bash
# Create project directory
mkdir seatcraft-kit
cd seatcraft-kit

# Initialize npm project
npm init -y

# Or with pnpm (recommended for faster installs)
pnpm init
```

### Step 2: Install Dependencies

```bash
# Core dependencies
npm install konva

# Development dependencies
npm install -D \
  typescript \
  vite \
  @types/node \
  vitest \
  @vitest/ui \
  eslint \
  @typescript-eslint/parser \
  @typescript-eslint/eslint-plugin \
  prettier \
  eslint-config-prettier

# Optional: React/Vue bindings
npm install -D react react-dom react-konva @types/react @types/react-dom
npm install -D vue vue-konva
```

### Step 3: Create Configuration Files

#### `package.json`

```json
{
  "name": "seatcraft-kit",
  "version": "0.1.0",
  "description": "High-performance seating chart editor library",
  "type": "module",
  "main": "./dist/seatcraft-kit.umd.cjs",
  "module": "./dist/seatcraft-kit.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/seatcraft-kit.js",
      "require": "./dist/seatcraft-kit.umd.cjs",
      "types": "./dist/index.d.ts"
    }
  },
  "files": [
    "dist",
    "README.md",
    "LICENSE"
  ],
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "lint": "eslint src --ext .ts,.tsx",
    "format": "prettier --write \"src/**/*.{ts,tsx}\"",
    "typecheck": "tsc --noEmit"
  },
  "keywords": [
    "seating-chart",
    "canvas",
    "konva",
    "editor",
    "drag-drop"
  ],
  "author": "Your Name",
  "license": "MIT",
  "dependencies": {
    "konva": "^9.3.0"
  },
  "devDependencies": {
    "@types/node": "^20.10.0",
    "@typescript-eslint/eslint-plugin": "^6.13.0",
    "@typescript-eslint/parser": "^6.13.0",
    "@vitest/ui": "^1.0.0",
    "eslint": "^8.54.0",
    "eslint-config-prettier": "^9.0.0",
    "prettier": "^3.1.0",
    "typescript": "^5.3.0",
    "vite": "^5.0.0",
    "vitest": "^1.0.0"
  },
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-dom": ">=18.0.0"
  },
  "peerDependenciesMeta": {
    "react": {
      "optional": true
    },
    "react-dom": {
      "optional": true
    }
  }
}
```

#### `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "declaration": true,
    "declarationDir": "./dist",
    "emitDeclarationOnly": false,

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noImplicitReturns": true,
    "esModuleInterop": true,

    /* Path mapping */
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@core/*": ["src/core/*"],
      "@objects/*": ["src/objects/*"],
      "@features/*": ["src/features/*"],
      "@utils/*": ["src/utils/*"],
      "@types/*": ["src/types/*"]
    }
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist", "examples", "tests"]
}
```

#### `vite.config.ts`

```typescript
import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'SeatCraftKit',
      formats: ['es', 'umd'],
      fileName: (format) => `seatcraft-kit.${format === 'es' ? 'js' : 'umd.cjs'}`
    },
    rollupOptions: {
      external: ['konva', 'react', 'react-dom'],
      output: {
        globals: {
          konva: 'Konva',
          react: 'React',
          'react-dom': 'ReactDOM'
        }
      }
    },
    sourcemap: true,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@core': resolve(__dirname, 'src/core'),
      '@objects': resolve(__dirname, 'src/objects'),
      '@features': resolve(__dirname, 'src/features'),
      '@utils': resolve(__dirname, 'src/utils'),
      '@types': resolve(__dirname, 'src/types')
    }
  },
  test: {
    globals: true,
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html']
    }
  }
});
```

#### `.eslintrc.json`

```json
{
  "parser": "@typescript-eslint/parser",
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "prettier"
  ],
  "plugins": ["@typescript-eslint"],
  "env": {
    "browser": true,
    "es2021": true,
    "node": true
  },
  "rules": {
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/explicit-module-boundary-types": "off",
    "no-console": ["warn", { "allow": ["warn", "error"] }]
  }
}
```

#### `.prettierrc`

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false
}
```

#### `.gitignore`

```
# Dependencies
node_modules/
.pnpm-store/

# Build output
dist/
*.tsbuildinfo

# Environment
.env
.env.local

# Editor
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Testing
coverage/
.nyc_output/

# Logs
logs/
*.log
npm-debug.log*
```

---

## 🏗️ Initial Configuration

### Step 1: Create Type Definitions

**`src/types/objects.ts`**

```typescript
export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Seat {
  id: string;
  type: 'seat';
  x: number;
  y: number;
  rotation: number;
  label: string;
  category: string;
  metadata?: Record<string, unknown>;
}

export interface RoundTable {
  id: string;
  type: 'round_table';
  x: number;
  y: number;
  radius: number;
  seatCount: 4 | 6 | 8 | 10;
  rotation: number;
  label: string;
  seats: Seat[];
}

export interface RectangularTable {
  id: string;
  type: 'rect_table';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  seatConfig: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  label: string;
  seats: Seat[];
}

export type Table = RoundTable | RectangularTable;
export type ChartObject = Seat | Table;
```

**`src/types/data.ts`**

```typescript
import { Seat, Table } from './objects';

export interface Category {
  id: string;
  name: string;
  color: string;
  price?: number;
  metadata?: Record<string, unknown>;
}

export interface CanvasState {
  width: number;
  height: number;
  zoom: number;
  panOffset: {
    x: number;
    y: number;
  };
}

export interface ChartMetadata {
  title: string;
  venue: string;
  capacity: number;
  createdAt: string;
  updatedAt: string;
}

export interface SeatChartData {
  version: string;
  metadata: ChartMetadata;
  canvas: CanvasState;
  categories: Category[];
  seats: Seat[];
  tables: Table[];
}
```

**`src/types/index.ts`**

```typescript
export * from './objects';
export * from './data';

export interface EditorConfig {
  container: string | HTMLElement;
  width?: number;
  height?: number;
  zoom?: number;
  grid?: {
    enabled?: boolean;
    size?: number;
    color?: string;
  };
}

export interface ViewerConfig {
  container: string | HTMLElement;
  data: SeatChartData;
  mode?: 'readonly' | 'select';
  width?: number;
  height?: number;
}
```

### Step 2: Create Constants

**`src/utils/constants.ts`**

```typescript
export const DEFAULTS = {
  ZOOM: {
    MIN: 0.25,
    MAX: 4.0,
    DEFAULT: 1.0,
    STEP: 0.1,
  },
  GRID: {
    SIZE: 20,
    COLOR: '#e0e0e0',
    SIZES: [10, 20, 50],
  },
  SEAT: {
    RADIUS: 15,
    STROKE_WIDTH: 2,
    STROKE_COLOR: '#000000',
  },
  TABLE: {
    ROUND: {
      RADIUS: 80,
      SEAT_OFFSET: 20,
    },
    RECT: {
      MIN_WIDTH: 100,
      MIN_HEIGHT: 60,
    },
  },
  PERFORMANCE: {
    TARGET_FPS: 60,
    BATCH_DRAW_DELAY: 16, // ~60fps
  },
  CATEGORIES: [
    { id: 'vip', name: 'VIP', color: '#FFD700' },
    { id: 'regular', name: 'Regular', color: '#4CAF50' },
    { id: 'wheelchair', name: 'Wheelchair', color: '#2196F3' },
  ],
} as const;

export const EVENTS = {
  OBJECT_CREATED: 'object:created',
  OBJECT_DELETED: 'object:deleted',
  OBJECT_MODIFIED: 'object:modified',
  SELECTION_CHANGED: 'selection:changed',
  COLLISION_DETECTED: 'collision:detected',
  ZOOM_CHANGED: 'zoom:changed',
} as const;
```

### Step 3: Create Utility Functions

**`src/utils/geometry.ts`**

```typescript
import { Position, Size } from '@types/objects';

export interface BoundingBox extends Position, Size {}

/**
 * Check if two bounding boxes intersect
 */
export function haveIntersection(box1: BoundingBox, box2: BoundingBox): boolean {
  return !(
    box2.x > box1.x + box1.width ||
    box2.x + box2.width < box1.x ||
    box2.y > box1.y + box1.height ||
    box2.y + box2.height < box1.y
  );
}

/**
 * Snap position to grid
 */
export function snapToGrid(x: number, y: number, gridSize: number): Position {
  return {
    x: Math.round(x / gridSize) * gridSize,
    y: Math.round(y / gridSize) * gridSize,
  };
}

/**
 * Calculate distance between two points
 */
export function distance(p1: Position, p2: Position): number {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
}

/**
 * Calculate angle between two points (in degrees)
 */
export function angleBetween(p1: Position, p2: Position): number {
  return (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
}

/**
 * Generate unique ID
 */
export function generateId(prefix: string = 'obj'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
```

---

## 💻 Core Implementation

### Step 1: Layer Manager

**`src/core/LayerManager.ts`**

```typescript
import Konva from 'konva';

export class LayerManager {
  private stage: Konva.Stage;
  private backgroundLayer: Konva.Layer;
  private mainLayer: Konva.Layer;
  private dragLayer: Konva.Layer;
  private uiLayer: Konva.Layer;

  constructor(stage: Konva.Stage) {
    this.stage = stage;

    // Initialize layers
    this.backgroundLayer = new Konva.Layer({ listening: false });
    this.mainLayer = new Konva.Layer();
    this.dragLayer = new Konva.Layer();
    this.uiLayer = new Konva.Layer();

    // Add to stage in correct order
    this.stage.add(this.backgroundLayer);
    this.stage.add(this.mainLayer);
    this.stage.add(this.dragLayer);
    this.stage.add(this.uiLayer);
  }

  getBackgroundLayer(): Konva.Layer {
    return this.backgroundLayer;
  }

  getMainLayer(): Konva.Layer {
    return this.mainLayer;
  }

  getDragLayer(): Konva.Layer {
    return this.dragLayer;
  }

  getUILayer(): Konva.Layer {
    return this.uiLayer;
  }

  /**
   * Redraw all layers efficiently
   */
  batchDraw(): void {
    this.backgroundLayer.batchDraw();
    this.mainLayer.batchDraw();
    this.dragLayer.batchDraw();
    this.uiLayer.batchDraw();
  }

  /**
   * Clear all layers
   */
  clear(): void {
    this.backgroundLayer.destroyChildren();
    this.mainLayer.destroyChildren();
    this.dragLayer.destroyChildren();
    this.uiLayer.destroyChildren();
    this.batchDraw();
  }
}
```

### Step 2: Seat Object

**`src/objects/Seat.ts`**

```typescript
import Konva from 'konva';
import { Seat as SeatData } from '@types/objects';
import { DEFAULTS } from '@utils/constants';
import { generateId } from '@utils/geometry';

export class SeatObject {
  private group: Konva.Group;
  private circle: Konva.Circle;
  private label: Konva.Text;
  private data: SeatData;

  constructor(data: Partial<SeatData>) {
    this.data = {
      id: data.id || generateId('seat'),
      type: 'seat',
      x: data.x || 0,
      y: data.y || 0,
      rotation: data.rotation || 0,
      label: data.label || '',
      category: data.category || 'regular',
      metadata: data.metadata || {},
    };

    this.group = new Konva.Group({
      x: this.data.x,
      y: this.data.y,
      rotation: this.data.rotation,
      draggable: true,
      name: 'seat',
    });

    // Create circle
    this.circle = new Konva.Circle({
      radius: DEFAULTS.SEAT.RADIUS,
      fill: this.getCategoryColor(),
      stroke: DEFAULTS.SEAT.STROKE_COLOR,
      strokeWidth: DEFAULTS.SEAT.STROKE_WIDTH,
      perfectDrawEnabled: false, // Performance boost
    });

    // Create label
    this.label = new Konva.Text({
      text: this.data.label,
      fontSize: 12,
      fill: '#000',
      align: 'center',
      verticalAlign: 'middle',
      offsetX: 0,
      offsetY: 6,
      listening: false, // Labels don't need events
    });

    this.group.add(this.circle);
    this.group.add(this.label);

    // Cache for performance
    this.cache();

    this.setupEvents();
  }

  private getCategoryColor(): string {
    const category = DEFAULTS.CATEGORIES.find((c) => c.id === this.data.category);
    return category?.color || '#4CAF50';
  }

  private cache(): void {
    this.circle.cache();
  }

  private setupEvents(): void {
    // Update data on drag
    this.group.on('dragmove', () => {
      this.data.x = this.group.x();
      this.data.y = this.group.y();
    });
  }

  getNode(): Konva.Group {
    return this.group;
  }

  getData(): SeatData {
    return { ...this.data };
  }

  setLabel(label: string): void {
    this.data.label = label;
    this.label.text(label);
    this.group.getLayer()?.batchDraw();
  }

  setCategory(categoryId: string): void {
    this.data.category = categoryId;
    this.circle.fill(this.getCategoryColor());
    this.cache(); // Re-cache after color change
    this.group.getLayer()?.batchDraw();
  }

  highlight(color: string = 'red'): void {
    this.circle.stroke(color);
    this.circle.strokeWidth(4);
    this.group.getLayer()?.batchDraw();
  }

  unhighlight(): void {
    this.circle.stroke(DEFAULTS.SEAT.STROKE_COLOR);
    this.circle.strokeWidth(DEFAULTS.SEAT.STROKE_WIDTH);
    this.group.getLayer()?.batchDraw();
  }

  destroy(): void {
    this.group.destroy();
  }
}
```

### Step 3: Editor Core

**`src/core/SeatCraftEditor.ts`**

```typescript
import Konva from 'konva';
import { LayerManager } from './LayerManager';
import { SeatObject } from '@objects/Seat';
import { EditorConfig, SeatChartData } from '@types';
import { DEFAULTS } from '@utils/constants';

export class SeatCraftEditor {
  private stage: Konva.Stage;
  private layerManager: LayerManager;
  private config: Required<EditorConfig>;
  private selectedObjects: SeatObject[] = [];
  private eventHandlers: Map<string, Function[]> = new Map();

  constructor(config: EditorConfig) {
    // Merge with defaults
    this.config = {
      container: config.container,
      width: config.width || 800,
      height: config.height || 600,
      zoom: config.zoom || DEFAULTS.ZOOM.DEFAULT,
      grid: {
        enabled: config.grid?.enabled ?? true,
        size: config.grid?.size || DEFAULTS.GRID.SIZE,
        color: config.grid?.color || DEFAULTS.GRID.COLOR,
      },
    };

    this.initializeStage();
    this.layerManager = new LayerManager(this.stage);
    this.setupInteractions();
    this.renderGrid();
  }

  private initializeStage(): void {
    const container =
      typeof this.config.container === 'string'
        ? document.getElementById(this.config.container)
        : this.config.container;

    if (!container) {
      throw new Error('Container not found');
    }

    this.stage = new Konva.Stage({
      container,
      width: this.config.width,
      height: this.config.height,
      draggable: true, // Enable panning
    });

    this.stage.scale({
      x: this.config.zoom,
      y: this.config.zoom,
    });
  }

  private setupInteractions(): void {
    // Pan with mouse
    this.stage.on('mousedown', (e) => {
      if (e.target === this.stage) {
        this.stage.container().style.cursor = 'grab';
      }
    });

    this.stage.on('dragend', () => {
      this.stage.container().style.cursor = 'default';
    });

    // Zoom with wheel
    this.stage.on('wheel', (e) => {
      e.evt.preventDefault();

      const oldScale = this.stage.scaleX();
      const pointer = this.stage.getPointerPosition();

      if (!pointer) return;

      const mousePointTo = {
        x: (pointer.x - this.stage.x()) / oldScale,
        y: (pointer.y - this.stage.y()) / oldScale,
      };

      const direction = e.evt.deltaY > 0 ? -1 : 1;
      const newScale = Math.max(
        DEFAULTS.ZOOM.MIN,
        Math.min(DEFAULTS.ZOOM.MAX, oldScale * (1 + direction * DEFAULTS.ZOOM.STEP))
      );

      this.stage.scale({ x: newScale, y: newScale });

      const newPos = {
        x: pointer.x - mousePointTo.x * newScale,
        y: pointer.y - mousePointTo.y * newScale,
      };

      this.stage.position(newPos);
      this.stage.batchDraw();

      this.emit('zoom:changed', newScale);
    });
  }

  private renderGrid(): void {
    if (!this.config.grid.enabled) return;

    const backgroundLayer = this.layerManager.getBackgroundLayer();
    const gridSize = this.config.grid.size;
    const color = this.config.grid.color;

    // Vertical lines
    for (let i = 0; i < this.config.width; i += gridSize) {
      backgroundLayer.add(
        new Konva.Line({
          points: [i, 0, i, this.config.height],
          stroke: color,
          strokeWidth: 1,
          listening: false,
        })
      );
    }

    // Horizontal lines
    for (let i = 0; i < this.config.height; i += gridSize) {
      backgroundLayer.add(
        new Konva.Line({
          points: [0, i, this.config.width, i],
          stroke: color,
          strokeWidth: 1,
          listening: false,
        })
      );
    }

    backgroundLayer.batchDraw();
  }

  /**
   * Create a new seat
   */
  createSeat(x: number, y: number, category?: string): SeatObject {
    const seat = new SeatObject({ x, y, category });
    const node = seat.getNode();

    // Setup drag optimization
    node.on('dragstart', () => {
      node.moveTo(this.layerManager.getDragLayer());
      this.layerManager.getDragLayer().batchDraw();
    });

    node.on('dragend', () => {
      node.moveTo(this.layerManager.getMainLayer());
      this.layerManager.getMainLayer().batchDraw();
      this.emit('object:modified', seat);
    });

    this.layerManager.getMainLayer().add(node);
    this.layerManager.getMainLayer().batchDraw();

    this.emit('object:created', seat);
    return seat;
  }

  /**
   * Event system
   */
  on(event: string, handler: Function): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event)!.push(handler);
  }

  off(event: string, handler: Function): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  private emit(event: string, data?: unknown): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach((handler) => handler(data));
    }
  }

  /**
   * Export to JSON
   */
  exportJSON(): SeatChartData {
    // Implementation will be completed in next steps
    return {} as SeatChartData;
  }

  /**
   * Destroy editor
   */
  destroy(): void {
    this.stage.destroy();
  }
}
```

### Step 4: Entry Point

**`src/index.ts`**

```typescript
// Core classes
export { SeatCraftEditor } from '@core/SeatCraftEditor';
export { SeatCraftViewer } from '@core/SeatCraftViewer';

// Objects
export { SeatObject } from '@objects/Seat';

// Types
export * from '@types';

// Constants
export { DEFAULTS, EVENTS } from '@utils/constants';

// Utils
export * from '@utils/geometry';

// Default export for convenience
import { SeatCraftEditor } from '@core/SeatCraftEditor';
export default SeatCraftEditor;
```

---

## 🔄 Development Workflow

### Local Development

```bash
# Start dev server with hot reload
npm run dev

# In another terminal, run tests in watch mode
npm run test

# Type checking
npm run typecheck

# Lint code
npm run lint

# Format code
npm run format
```

### Example Usage

**`examples/vanilla/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SeatCraft Kit - Demo</title>
  <style>
    body {
      margin: 0;
      padding: 20px;
      font-family: system-ui, -apple-system, sans-serif;
    }
    #container {
      border: 1px solid #ccc;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .controls {
      margin-bottom: 20px;
    }
    button {
      padding: 8px 16px;
      margin-right: 8px;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <h1>SeatCraft Kit Demo</h1>
  
  <div class="controls">
    <button id="createSeat">Create Seat</button>
    <button id="exportJSON">Export JSON</button>
  </div>
  
  <div id="container"></div>
  
  <script type="module" src="./main.js"></script>
</body>
</html>
```

**`examples/vanilla/main.js`**

```javascript
import { SeatCraftEditor } from '../../src/index.ts';

// Initialize editor
const editor = new SeatCraftEditor({
  container: 'container',
  width: 1000,
  height: 700,
  grid: {
    enabled: true,
    size: 20
  }
});

// Create seat button
document.getElementById('createSeat').addEventListener('click', () => {
  const x = Math.random() * 800 + 100;
  const y = Math.random() * 500 + 100;
  editor.createSeat(x, y);
});

// Export button
document.getElementById('exportJSON').addEventListener('click', () => {
  const data = editor.exportJSON();
  console.log('Exported data:', data);
  
  // Download
  const blob = new Blob([JSON.stringify(data, null, 2)], { 
    type: 'application/json' 
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'seating-chart.json';
  a.click();
});

// Listen to events
editor.on('object:created', (seat) => {
  console.log('Seat created:', seat);
});
```

---

## 📦 Build & Distribution

### Build Process

```bash
# Build for production
npm run build

# Output:
# dist/
#   ├── seatcraft-kit.js          (ES module)
#   ├── seatcraft-kit.umd.cjs     (UMD for browsers)
#   ├── index.d.ts                (TypeScript types)
#   └── ...
```

### Package Publishing

```bash
# Test build locally
npm pack

# Publish to npm
npm login
npm publish

# Or publish beta
npm publish --tag beta
```

### CDN Usage

```html
<!-- Via CDN (after publishing) -->
<script src="https://unpkg.com/seatcraft-kit@latest/dist/seatcraft-kit.umd.cjs"></script>
<script>
  const editor = new SeatCraftKit.SeatCraftEditor({
    container: 'container',
    width: 800,
    height: 600
  });
</script>
```

---

## 🧪 Testing Setup

### Unit Test Example

**`tests/unit/Seat.test.ts`**

```typescript
import { describe, it, expect } from 'vitest';
import { SeatObject } from '@objects/Seat';

describe('SeatObject', () => {
  it('should create a seat with default values', () => {
    const seat = new SeatObject({ x: 100, y: 200 });
    const data = seat.getData();

    expect(data.x).toBe(100);
    expect(data.y).toBe(200);
    expect(data.type).toBe('seat');
    expect(data.category).toBe('regular');
  });

  it('should update label', () => {
    const seat = new SeatObject({ x: 0, y: 0 });
    seat.setLabel('A-1');

    expect(seat.getData().label).toBe('A-1');
  });

  it('should change category', () => {
    const seat = new SeatObject({ x: 0, y: 0 });
    seat.setCategory('vip');

    expect(seat.getData().category).toBe('vip');
  });
});
```

### Performance Test

**`tests/performance/benchmark.test.ts`**

```typescript
import { describe, it, expect } from 'vitest';
import { SeatCraftEditor } from '@core/SeatCraftEditor';

describe('Performance Benchmarks', () => {
  it('should create 500 seats in under 100ms', () => {
    const editor = new SeatCraftEditor({
      container: document.createElement('div'),
      width: 800,
      height: 600
    });

    const start = performance.now();
    
    for (let i = 0; i < 500; i++) {
      editor.createSeat(
        Math.random() * 800,
        Math.random() * 600
      );
    }
    
    const duration = performance.now() - start;
    
    expect(duration).toBeLessThan(100);
    
    editor.destroy();
  });
});
```

### Run Tests

```bash
# Run all tests
npm test

# Run with UI
npm run test:ui

# Run with coverage
npm test -- --coverage
```

---

## 🚀 Deployment

### GitHub Actions CI/CD

**`.github/workflows/ci.yml`**

```yaml
name: CI

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run linter
        run: npm run lint
        
      - name: Type check
        run: npm run typecheck
        
      - name: Run tests
        run: npm test
        
      - name: Build
        run: npm run build

  publish:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          registry-url: 'https://registry.npmjs.org'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Build
        run: npm run build
        
      - name: Publish to npm
        run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

---

## 📚 Next Steps

### Week 1-2 Tasks

1. **Complete Core Objects:**
   - [ ] Implement RoundTable class
   - [ ] Implement RectangularTable class
   - [ ] Add rotation handles
   - [ ] Add resize handles

2. **Features:**
   - [ ] Multi-select system
   - [ ] Collision detection
   - [ ] Auto-labeling logic
   - [ ] Category management

3. **Testing:**
   - [ ] Add unit tests for all objects
   - [ ] Add integration tests
   - [ ] Performance benchmarks

### Week 2-3 Tasks

1. **Data Management:**
   - [ ] Complete exportJSON implementation
   - [ ] Implement importJSON
   - [ ] Data validation

2. **Viewer Component:**
   - [ ] SeatCraftViewer class
   - [ ] Selection mode
   - [ ] Event system

3. **Documentation:**
   - [ ] API reference
   - [ ] Getting started guide
   - [ ] Code examples

---

## 🆘 Troubleshooting

### Common Issues

**Issue: Konva not rendering**
```typescript
// Make sure container exists before initializing
const container = document.getElementById('container');
if (!container) {
  throw new Error('Container not found');
}
```

**Issue: Poor performance**
```typescript
// Enable caching
seat.cache();

// Use perfectDrawEnabled: false
new Konva.Circle({ perfectDrawEnabled: false });

// Use listening: false for non-interactive objects
new Konva.Line({ listening: false });
```

**Issue: TypeScript errors**
```bash
# Clear TypeScript cache
rm -rf node_modules/.cache

# Rebuild
npm run build
```

---

## 📞 Support

- **GitHub Issues:** [github.com/yourusername/seatcraft-kit/issues]
- **Documentation:** [docs.seatcraft-kit.com]
- **Discord:** [discord.gg/seatcraft-kit]

---

**Setup Guide Status:** Draft v1.0  
**Last Updated:** January 2026  
**Maintainer:** Development Team