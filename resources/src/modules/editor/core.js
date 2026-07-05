import { getDefaultTemplate, getTemplate, TEMPLATES } from '../utils/templates.js';

export class Editor {
    constructor(canvas) {
        this.canvas = canvas;
        this.elements = [];
        this.selectedIndex = -1;
        this.nextId = 1;
        this.onSelectionChange = null;
    }

    init() {
        const defaultTpl = getDefaultTemplate();
        this.applyTemplate(defaultTpl);
    }

    applyTemplate(template) {
        this.reset(false);

        const bg = template.background;
        const bgContainer = this.canvas.getBackgroundContainer();

        if (bg.type === 'solid') {
            bgContainer.style.background = bg.color;
            bgContainer.style.backgroundImage = 'none';
        } else if (bg.type === 'gradient') {
            const angle = bg.gradientAngle || '135deg';
            bgContainer.style.background = `linear-gradient(${angle}, ${bg.gradientStart}, ${bg.gradientEnd})`;
        }

        template.elements.forEach(el => {
            const element = this.addElement(el.type, el.content, el.styles);
            element.x = el.x;
            element.y = el.y;
            element.width = el.width;
            element.height = el.height;
        });

        this.deselectAll();
        this.render();
    }

    addElement(type, content = '', styles = {}) {
        const el = {
            id: this.nextId++,
            type,
            content,
            x: 50,
            y: 50,
            width: 400,
            height: 80,
            rotation: 0,
            styles: {
                fontFamily: 'Inter, sans-serif',
                fontSize: '28px',
                fontWeight: '700',
                color: '#1a1a2e',
                textAlign: 'center',
                fontStyle: 'normal',
                textDecoration: 'none',
                opacity: 1,
                letterSpacing: '0px',
                lineHeight: '1.4',
                textShadow: 'none',
                ...styles
            }
        };

        this.elements.push(el);
        this.selectedIndex = this.elements.length - 1;
        this.render();
        this.notifySelectionChange();
        return el;
    }

    removeSelected() {
        if (this.selectedIndex < 0 || this.selectedIndex >= this.elements.length) return;
        this.elements.splice(this.selectedIndex, 1);
        this.selectedIndex = Math.min(this.selectedIndex, this.elements.length - 1);
        this.render();
        this.notifySelectionChange();
    }

    selectElement(index) {
        this.selectedIndex = index;
        this.render();
        this.notifySelectionChange();
    }

    deselectAll() {
        this.selectedIndex = -1;
        this.render();
        this.notifySelectionChange();
    }

    getSelectedElement() {
        if (this.selectedIndex < 0 || this.selectedIndex >= this.elements.length) return null;
        return this.elements[this.selectedIndex];
    }

    updateElementStyle(index, prop, value) {
        if (index < 0 || index >= this.elements.length) return;
        this.elements[index].styles[prop] = value;
        this.render();
    }

    updateSelectedStyle(prop, value) {
        if (this.selectedIndex < 0) return;
        this.updateElementStyle(this.selectedIndex, prop, value);
    }

    moveElement(index, x, y) {
        if (index < 0 || index >= this.elements.length) return;
        this.elements[index].x = x;
        this.elements[index].y = y;
        this.render();
    }

    resizeElement(index, width, height) {
        if (index < 0 || index >= this.elements.length) return;
        this.elements[index].width = width;
        this.elements[index].height = height;
        this.render();
    }

    notifySelectionChange() {
        if (this.onSelectionChange) {
            this.onSelectionChange(this.getSelectedElement());
        }
    }

    reset(notify = true) {
        this.elements = [];
        this.selectedIndex = -1;
        this.nextId = 1;
        const container = this.canvas.getElementContainer();
        if (container) container.innerHTML = '';
        const bg = this.canvas.getBackgroundContainer();
        if (bg) {
            bg.style.background = '';
            bg.style.backgroundImage = '';
        }
        this.canvas.setDimensions(600, 600);
        if (notify) this.notifySelectionChange();
    }

    getHandleStyle(handle) {
        const base = 'position:absolute;width:10px;height:10px;background:#e94560;border:2px solid #fff;border-radius:2px;z-index:10;';
        const positions = {
            'nw': 'top:-5px;left:-5px;cursor:nw-resize;',
            'ne': 'top:-5px;right:-5px;cursor:ne-resize;',
            'sw': 'bottom:-5px;left:-5px;cursor:sw-resize;',
            'se': 'bottom:-5px;right:-5px;cursor:se-resize;',
            'n': 'top:-5px;left:50%;margin-left:-5px;cursor:n-resize;',
            's': 'bottom:-5px;left:50%;margin-left:-5px;cursor:s-resize;',
            'e': 'top:50%;right:-5px;margin-top:-5px;cursor:e-resize;',
            'w': 'top:50%;left:-5px;margin-top:-5px;cursor:w-resize;'
        };
        return base + (positions[handle] || '');
    }

    render() {
        const container = this.canvas.getElementContainer();
        if (!container) return;

        container.innerHTML = '';

        this.elements.forEach((el, i) => {
            const div = document.createElement('div');
            div.className = 'canvas-element';
            if (i === this.selectedIndex) div.classList.add('selected');
            div.dataset.index = i;

            const textShadow = el.styles.textShadow && el.styles.textShadow !== 'none'
                ? el.styles.textShadow
                : 'none';

            div.style.cssText = `
                position: absolute;
                left: ${el.x}px;
                top: ${el.y}px;
                width: ${el.width}px;
                min-height: ${el.height}px;
                font-family: ${el.styles.fontFamily};
                font-size: ${el.styles.fontSize};
                font-weight: ${el.styles.fontWeight};
                color: ${el.styles.color};
                text-align: ${el.styles.textAlign};
                font-style: ${el.styles.fontStyle};
                text-decoration: ${el.styles.textDecoration};
                opacity: ${el.styles.opacity};
                letter-spacing: ${el.styles.letterSpacing};
                line-height: ${el.styles.lineHeight};
                text-shadow: ${textShadow};
                transform: rotate(${el.rotation}deg);
                cursor: move;
                padding: 12px 16px;
                word-wrap: break-word;
                box-sizing: border-box;
                z-index: ${i + 1};
                border: ${i === this.selectedIndex ? '2px solid #e94560' : '2px solid transparent'};
                border-radius: ${i === this.selectedIndex ? '4px' : '0'};
                transition: border-color 0.15s, box-shadow 0.15s;
            `;

            if (i === this.selectedIndex) {
                div.style.boxShadow = '0 0 0 1px rgba(233, 69, 96, 0.3)';

                const handles = ['nw', 'ne', 'sw', 'se', 'n', 's', 'e', 'w'];
                handles.forEach(h => {
                    const handle = document.createElement('div');
                    handle.className = 'resize-handle';
                    handle.dataset.handle = h;
                    handle.style.cssText = this.getHandleStyle(h);
                    div.appendChild(handle);
                });
            }

            div.textContent = el.content;
            container.appendChild(div);
        });
    }
}
