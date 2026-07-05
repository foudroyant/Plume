# Plume - Agent Guide

## Context
Plume est une application de bureau moderne créée avec Neutralinojs par **Stéphane Bamby**, fondateur de **Bambyno**.
Son objectif est de permettre la création facile de citations visuelles destinées aux réseaux sociaux et leur export en JPG de haute qualité.
L'application est légère, rapide, multiplateforme (Windows, Linux, macOS) et fonctionne entièrement en local.

- **Créateur** : Stéphane Bamby (Bambyno)
- **Contact** : stephanebazebibouta@gmail.com
- **Application ID** : com.bambyno.plume

## Project Overview
- **Type**: Desktop Application (Neutralinojs)
- **Frontend**: HTML, CSS (Tailwind CSS via CDN), Vanilla JavaScript (ES6 Modules)
- **UI Style**: Moderne, minimaliste et élégante, inspirée de Canva/Figma
- **Architecture**: Application modulaire Vanilla JS, pas de framework
- **Build Tool**: None (CDN-based approach for maximum lightness)

## Target Stack
- **Runtime**: Neutralinojs (cross-platform, lightweight, native API access)
- **Styling**: Tailwind CSS (Utility-first CSS, via CDN for zero build step)
- **Scripting**: Vanilla JavaScript (ES6+), fully modular architecture
- **Graphics Engine**: DOM-based editor (simulating a canvas), rendered via html2canvas-like techniques for export
- **Build Tool**: None - Zero-dependency approach for maximum compatibility

## Key Principles
1. **Lightweight**: The app must remain extremely light and fast.
2. **Modular**: The code is split into ES6 modules (UI, Editor, Utils, etc.) for maintainability.
3. **Zero Build Step**: No Node.js or complex build tools. Tailwind is included via CDN.
4. **Native Integration**: Utilize Neutralino's APIs (`Neutralino.filesystem`, `Neutralino.dialog`, etc.) for file I/O and system dialogs.
5. **Responsive UI**: The interface must adapt smoothly to window resizing, maintaining a central editing area.

## Project Structure
plume-app/
├── AGENTS.md                    # This file: project context for AI agents
├── neutralino.config.json       # Neutralino app configuration
├── bin/                         # Neutralino binaries (auto-generated)
└── resources/                   # Web root for the Neutralino app
    ├── index.html               # Main entry point
    ├── styles.css               # Global application scale styles & custom CSS
    ├── src/                     # Source files for the Vanilla JS application
    │   ├── app.js               # Main application entry point (orchestrator)
    │   ├── modules/
    │   │   ├── ui/              # UI & Layout Management
    │   │   │   ├── layout.js         # Main split-panel layout logic
    │   │   │   ├── topBar.js         # Top action bar (New, Open, Save, Export)
    │   │   │   ├── sidebar.js        # Left sidebar tools
    │   │   │   └── canvas.js         # Central editor canvas container
    │   │   ├── editor/          # Core editor logic
    │   │   │   ├── core.js           # DOM rendering and element management
    │   │   │   ├── events.js         # Mouse interactions (move, resize, rotate)
    │   │   │   └── customization.js  # Text/Image styles & adjustment logic
    │   │   ├── tools/           # Specific tools logic
    │   │   │   ├── text.js           # Text type options
    │   │   │   ├── background.js     # Background type & management
    │   │   │   └── export.js         # Export settings (resolution, format)
    │   │   └── utils/           # Utility modules
    │   │       ├── storage.js       # Project saving/loading (JSON)
    │   │       ├── fonts.js         # Font loading & management
    │   │       └── helpers.js       # DOM & generic helpers
    │   └── neutralino.js        # Neutralino client library
    └── icons/                    # Icons & logo assets

## Core Functionalities & Rules

### 1. Main Window Layout
The application is a 4-zone dashboard:
- **Top Bar**: Title ("Plume") and action buttons (New, Open, Save, Export).
- **Left Sidebar**: Navigation tabs (Quote, Background, Typography, Effects, Watermark).
- **Center Canvas**: The main design area, visually separated and zoomable. Elements are placed via absolute positioning.
- **Right Sidebar**: Contextual tools & properties based on the selected element or active tool.

### 2. Real-time Rendering
- The editor canvas is a DOM container simulating a real canvas.
- All transformations (move, rotate, scale) are applied to DOM elements in real-time.
- The preview is the actual DOM structure, allowing for complex CSS styling.

### 3. Export & Resolution
- Clicking "Export" triggers the native save dialog (via Neutralino API).
- User can select a specific resolution (e.g., 1080x1080, 1920x1080).
- The application captures the DOM state of the canvas and renders it to an image blob (e.g., using html2canvas or a similar DOM-to-image technique).
- The image is then saved as a high-quality JPG (e.g., 90% quality).

### 4. Saving Projects
- "Save" action serializes the current DOM state (element positions, styles, text content, etc.) into a JSON structure.
- This JSON is saved as a `.plume` file on the disk via `Neutralino.filesystem`.
- "Open" action reads a `.plume` file and rehydrates the canvas.

## Specific UI Behaviors & Constraints
1. **Left Sidebar Tabs**: Clicking a tab (e.g., "Typography") changes the content of the **Right Sidebar** to show typography options (font, size, color, alignment, spacing).
2. **Canvas Interaction**:
   - Clicking an element on the canvas selects it (blue border, with handles).
   - Dragging moves the element.
   - Dragging handles resizes the element.
   - Double-clicking allows in-place text editing.
3. **UI Components**: The application implements its own lightweight UI components (buttons, inputs, color pickers, dropdowns) styled with Tailwind CSS, located within the Left/Right sidebars.
   - No external heavy component libraries are used.
4. **Zoom/Pan**: The central canvas might feature a zoom slider or a "Fit to screen" / "100%" toggle.
5. **Right Sidebar Context**: The Right Sidebar content is purely dynamic. If no tool is selected, it displays "Select an element or a tool to edit properties.".

## Coding Conventions
- **Language**: ES6+ JavaScript (strict mode).
- **Modules**: Use `import` and `export`. Never use `require()` or `module.exports`.
- **Naming**:
  - `camelCase` for variables and functions.
  - `PascalCase` for class names.
  - `lowercase-hyphen` for HTML element IDs.
- **Styling**: Primarily use Tailwind classes. Custom CSS should be minimal and placed in `styles.css` for complex animations or global resets.
- **DOM Access**: Prefer `document.getElementById()` or `document.createElement()` for creating UI dynamically. Avoid heavy template literal HTML injection for complex structures if performance is a concern, though `innerHTML` is acceptable for static parts of a component.
