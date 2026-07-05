export class Canvas {
    constructor() {
        this.canvas = document.getElementById('canvas');
        this.container = document.getElementById('canvas-container');
        this.wrapper = document.getElementById('canvas-wrapper');
        this.zoomSlider = document.getElementById('zoom-slider');
        this.zoomLabel = document.getElementById('zoom-label');
        this.resolutionSelector = document.getElementById('resolution-selector');
        this.zoom = 100;
        this.width = 600;
        this.height = 600;
        this.editor = null;
    }

    init() {
        this.resolutionSelector?.addEventListener('change', (e) => this.onResolutionChange(e));

        const customW = document.getElementById('custom-width');
        const customH = document.getElementById('custom-height');
        if (customW && customH) {
            const applyCustom = () => {
                const w = parseInt(customW.value) || 600;
                const h = parseInt(customH.value) || 600;
                this.setDimensions(w, h);
            };
            customW.addEventListener('change', applyCustom);
            customH.addEventListener('change', applyCustom);
        }
    }

    setEditor(editor) {
        this.editor = editor;
    }

    getBackgroundContainer() {
        return document.getElementById('canvas-bg');
    }

    getElementContainer() {
        return document.getElementById('canvas-elements');
    }

    onResolutionChange(e) {
        const val = e.target.value;
        const customDiv = document.getElementById('custom-resolution');

        if (val === 'custom') {
            if (customDiv) customDiv.classList.remove('hidden');
            return;
        }

        if (customDiv) customDiv.classList.add('hidden');

        const [w, h] = val.split(',').map(Number);
        if (w && h) {
            this.setDimensions(w, h);
        }
    }

    setZoom(percent) {
        this.zoom = percent;
        const scale = percent / 100;
        if (this.wrapper) {
            this.wrapper.style.transform = `scale(${scale})`;
        }
        if (this.zoomLabel) {
            this.zoomLabel.textContent = `${percent}%`;
        }
    }

    setDimensions(w, h) {
        this.width = w;
        this.height = h;
        if (this.canvas) {
            this.canvas.style.width = `${w}px`;
            this.canvas.style.height = `${h}px`;
        }
        this.fitToScreen();
    }

    fitToScreen() {
        if (!this.container || !this.wrapper) return;
        const containerRect = this.container.getBoundingClientRect();
        const padding = 80;
        const maxW = containerRect.width - padding;
        const maxH = containerRect.height - padding;
        const scaleW = maxW / this.width;
        const scaleH = maxH / this.height;
        const fitScale = Math.min(scaleW, scaleH, 2) * 100;
        this.setZoom(Math.round(fitScale));
        if (this.zoomSlider) {
            this.zoomSlider.value = this.zoom;
        }
    }

    async exportImage() {
        return new Promise((resolve, reject) => {
            this.showExportDialog((options) => {
                this.performExport(options).then(resolve).catch(reject);
            });
        });
    }

    showExportDialog(callback) {
        const existing = document.getElementById('export-dialog-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = 'export-dialog-overlay';
        overlay.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm';

        overlay.innerHTML = `
            <div class="bg-plume-panel rounded-xl border border-plume-accent/30 shadow-2xl w-[400px]">
                <div class="flex items-center justify-between p-5 border-b border-plume-accent/20">
                    <h2 class="text-lg font-bold text-plume-text">Exporter</h2>
                    <button id="close-export-dialog" class="text-plume-muted hover:text-plume-text text-xl leading-none">&times;</button>
                </div>
                <div class="p-5 flex flex-col gap-4">
                    <div class="bg-plume-dark/50 rounded-md p-3 text-center">
                        <p class="text-xs text-plume-muted mb-1">Re solution actuelle</p>
                        <p class="text-sm font-semibold text-plume-text">${this.width} x ${this.height} px</p>
                    </div>
                    <div>
                        <label class="text-xs text-plume-muted block mb-2">Format</label>
                        <select id="export-format" class="w-full bg-plume-dark border border-plume-accent/30 rounded-md p-2 text-sm text-plume-text focus:border-plume-light focus:outline-none">
                            <option value="jpeg">JPEG (haute qualite)</option>
                            <option value="png">PNG (transparence)</option>
                        </select>
                    </div>
                    <div>
                        <label class="text-xs text-plume-muted block mb-2">Qualite JPEG</label>
                        <div class="flex items-center gap-2">
                            <input type="range" id="export-quality" min="50" max="100" value="95" class="flex-1 accent-plume-light">
                            <span id="export-quality-label" class="text-xs text-plume-muted w-8 text-right">95%</span>
                        </div>
                    </div>
                    <button id="btn-do-export" class="w-full px-4 py-2.5 bg-plume-light text-white text-sm font-semibold rounded-md hover:bg-plume-light/90 transition-colors shadow-lg shadow-plume-light/20">
                        Exporter l'image
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        const close = () => overlay.remove();
        overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
        document.getElementById('close-export-dialog')?.addEventListener('click', close);

        document.getElementById('export-quality')?.addEventListener('input', (e) => {
            document.getElementById('export-quality-label').textContent = e.target.value + '%';
        });

        document.getElementById('btn-do-export')?.addEventListener('click', () => {
            const format = document.getElementById('export-format')?.value || 'jpeg';
            const quality = parseInt(document.getElementById('export-quality')?.value) || 95;
            overlay.remove();
            callback({ format, quality });
        });
    }

    async performExport(options) {
        if (typeof html2canvas === 'undefined') {
            alert('html2canvas n est pas charge. Veuillez verifier votre connexion internet.');
            return;
        }

        const exportW = this.width;
        const exportH = this.height;

        if (this.editor) {
            this.editor.deselectAll();
        }

        await new Promise(r => setTimeout(r, 150));

        try {
            const canvasEl = this.canvas;

            const imgData = await html2canvas(canvasEl, {
                width: exportW,
                height: exportH,
                scale: 1,
                useCORS: true,
                allowTaint: true,
                backgroundColor: null
            });

            const format = options.format || 'jpeg';
            const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
            const quality = (options.quality || 95) / 100;

            const blob = await new Promise(resolve => {
                imgData.toBlob(resolve, mimeType, quality);
            });

            const fileName = `plume-quote-${Date.now()}.${format}`;

            if (window.Neutralino && Neutralino.dialog && Neutralino.filesystem) {
                const result = await Neutralino.dialog.showSaveDialog('Sauvegarder votre citation', {
                    defaultPath: fileName,
                    filters: [
                        { name: format === 'png' ? 'PNG Image' : 'JPEG Image', extensions: [format] }
                    ]
                });

                if (result) {
                    const reader = new FileReader();
                    reader.onload = async () => {
                        const base64 = reader.result.split(',')[1];
                        await Neutralino.filesystem.writeBinaryFile(result, base64);
                        const status = document.getElementById('status-message');
                        if (status) status.textContent = 'Image exportee : ' + result.split(/[/\\]/).pop();
                    };
                    reader.readAsDataURL(blob);
                }
            } else {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = fileName;
                a.click();
                URL.revokeObjectURL(url);
            }
        } catch (err) {
            console.error('[Export] Error:', err);
            try {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `plume-quote-${Date.now()}.${options.format || 'jpeg'}`;
                a.click();
                URL.revokeObjectURL(url);
            } catch (fallbackErr) {
                alert('Erreur lors de l export : ' + err.message);
            }
        }
    }
}
