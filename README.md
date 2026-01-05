# 🎭 SeatCraft Kit

> **The High-Performance Seating Chart Engine for the Modern Web.**

Built with **Konva.js**, SeatCraft Kit is a specialized canvas-based library designed to handle massive seating arrangements with butter-smooth performance. Whether you're building for a local theater or a 10,000-seat stadium, we've got the math covered.

---

### ✨ Why developers love it

- **🚀 Built for Scale:** Guaranteed **60fps** even with 10k+ interactive seats.
- **🛠️ Production-Ready Core:** Native support for **Undo/Redo**, selection systems, and group manipulation.
- **📐 Smart Geometry:** Auto-arranging round and rectangular tables with customizable seat configurations.
- **🎨 Clean Architecture:** 4-layer rendering system for maximum efficiency (Background, Main, Drag, and UI).

---

### ⚡ Quick Sneak Peek

Get an editor up and running in seconds:

```javascript
import { SeatCraftEditor } from 'seatcraft-kit';

const editor = new SeatCraftEditor({
  container: 'canvas-element',
  width: 1200,
  height: 800,
});

// Create a Round Table with 8 seats instantly
editor.createRoundTable(400, 300, 8);

// Create a custom Rectangular Table
editor.createRectangularTable(100, 100, 200, 100, {
  top: 4,
  bottom: 4,
  left: 1,
  right: 1,
});
```

---

### 🗺️ Roadmap Focus

We are currently in active development focusing on:

- [x] Adaptive Ruler System
- [x] Multi-select & Bulk Operations
- [ ] Real-time Collision Detection
- [ ] Viewport Culling for Infinite Scales
- [ ] Mobile/Pinch-to-zoom support

---

Built with ❤️ for performance-obsessed event tech developers.
