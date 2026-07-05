export class EditorEvents {
    constructor(editor) {
        this.editor = editor;
        this.isDragging = false;
        this.isResizing = false;
        this.dragStartX = 0;
        this.dragStartY = 0;
        this.elStartX = 0;
        this.elStartY = 0;
        this.elStartW = 0;
        this.elStartH = 0;
        this.dragIndex = -1;
        this.resizeHandle = null;
        this.editingElement = null;
    }

    init() {
        const container = this.editor.canvas.getElementContainer();
        if (!container) return;

        container.addEventListener('mousedown', (e) => this.onMouseDown(e));
        document.addEventListener('mousemove', (e) => this.onMouseMove(e));
        document.addEventListener('mouseup', () => this.onMouseUp());

        container.addEventListener('dblclick', (e) => this.onDoubleClick(e));

        document.addEventListener('keydown', (e) => {
            if (this.editingElement) return;
            if (e.key === 'Delete' || e.key === 'Backspace') {
                if (this.editor.selectedIndex >= 0) {
                    this.editor.removeSelected();
                }
            }
            if (e.key === 'Escape') {
                this.editor.deselectAll();
            }
        });

        const canvasContainer = document.getElementById('canvas-container');
        if (canvasContainer) {
            canvasContainer.addEventListener('wheel', (e) => {
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    const slider = document.getElementById('zoom-slider');
                    if (!slider) return;
                    const delta = e.deltaY > 0 ? -10 : 10;
                    let newZoom = parseInt(slider.value) + delta;
                    newZoom = Math.max(25, Math.min(200, newZoom));
                    slider.value = newZoom;
                    this.editor.canvas.setZoom(newZoom);
                }
            }, { passive: false });
        }
    }

    onDoubleClick(e) {
        const el = e.target.closest('.canvas-element');
        if (!el) return;

        const index = parseInt(el.dataset.index);
        const element = this.editor.elements[index];
        if (!element) return;

        this.editor.selectedIndex = index;
        this.editor.notifySelectionChange();

        this.editingElement = element;

        const container = this.editor.canvas.getElementContainer();
        const freshEl = container.querySelector(`.canvas-element[data-index="${index}"]`);
        if (!freshEl) return;

        freshEl.contentEditable = 'true';
        freshEl.focus();
        freshEl.classList.add('selected');
        freshEl.style.border = '2px solid #e94560';
        freshEl.style.boxShadow = '0 0 0 1px rgba(233, 69, 96, 0.3)';
        freshEl.style.borderRadius = '4px';

        const range = document.createRange();
        const sel = window.getSelection();
        range.selectNodeContents(freshEl);
        sel.removeAllRanges();
        sel.addRange(range);
    }

    finishEditing() {
        if (!this.editingElement) return;

        const container = this.editor.canvas.getElementContainer();
        if (!container) return;

        const index = this.editor.elements.indexOf(this.editingElement);
        if (index >= 0) {
            const el = container.querySelector(`.canvas-element[data-index="${index}"]`);
            if (el) {
                this.editor.elements[index].content = el.textContent || '';
                el.contentEditable = 'false';
                el.classList.remove('is-editing');
            }
        }

        this.editingElement = null;
    }

    onMouseDown(e) {
        if (this.editingElement) {
            this.finishEditing();
        }

        const handle = e.target.closest('.resize-handle');
        if (handle) {
            const el = handle.closest('.canvas-element');
            if (!el) return;
            const index = parseInt(el.dataset.index);
            this.isResizing = true;
            this.dragIndex = index;
            this.resizeHandle = handle.dataset.handle;
            this.dragStartX = e.clientX;
            this.dragStartY = e.clientY;
            this.elStartX = this.editor.elements[index].x;
            this.elStartY = this.editor.elements[index].y;
            this.elStartW = this.editor.elements[index].width;
            this.elStartH = this.editor.elements[index].height;
            e.stopPropagation();
            return;
        }

        const elRaw = e.target.closest('.canvas-element');
        if (!elRaw) {
            this.editor.deselectAll();
            return;
        }

        const index = parseInt(elRaw.dataset.index);
        this.editor.selectedIndex = index;
        this.editor.render();
        this.editor.notifySelectionChange();

        const container = this.editor.canvas.getElementContainer();
        const el = container.querySelector(`.canvas-element[data-index="${index}"]`);
        if (!el) return;

        this.isDragging = true;
        this.dragIndex = index;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.elStartX = this.editor.elements[index].x;
        this.elStartY = this.editor.elements[index].y;

        el.classList.add('dragging');
    }

    onMouseMove(e) {
        if (this.isResizing && this.dragIndex >= 0) {
            this.handleResize(e);
            return;
        }
        if (!this.isDragging || this.dragIndex < 0) return;

        const dx = e.clientX - this.dragStartX;
        const dy = e.clientY - this.dragStartY;

        const newX = Math.max(0, this.elStartX + dx);
        const newY = Math.max(0, this.elStartY + dy);

        this.editor.moveElement(this.dragIndex, newX, newY);
    }

    handleResize(e) {
        const el = this.editor.elements[this.dragIndex];
        if (!el) return;

        const dx = e.clientX - this.dragStartX;
        const dy = e.clientY - this.dragStartY;

        let newX = el.x;
        let newY = el.y;
        let newW = el.width;
        let newH = el.height;

        const handle = this.resizeHandle;

        if (handle.includes('e')) {
            newW = Math.max(60, this.elStartW + dx);
        }
        if (handle.includes('w')) {
            newW = Math.max(60, this.elStartW - dx);
            newX = this.elStartX + (this.elStartW - newW);
        }
        if (handle.includes('s')) {
            newH = Math.max(40, this.elStartH + dy);
        }
        if (handle.includes('n')) {
            newH = Math.max(40, this.elStartH - dy);
            newY = this.elStartY + (this.elStartH - newH);
        }

        el.x = Math.max(0, newX);
        el.y = Math.max(0, newY);
        el.width = newW;
        el.height = newH;
        this.editor.render();
    }

    onMouseUp() {
        if (this.isResizing) {
            this.isResizing = false;
            this.resizeHandle = null;
            this.dragIndex = -1;
            return;
        }

        if (this.isDragging && this.dragIndex >= 0) {
            const el = document.querySelector(`.canvas-element[data-index="${this.dragIndex}"]`);
            if (el) el.classList.remove('dragging');
        }
        this.isDragging = false;
        this.dragIndex = -1;
    }
}
