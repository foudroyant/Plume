export class Storage {
    constructor(editor) {
        this.editor = editor;
        this.currentFilePath = null;
    }

    init() {
        console.log('[Storage] Initialized');
    }

    serializeProject() {
        const bgTool = window.__bgTool;

        return {
            version: '1.0.0',
            canvas: {
                width: this.editor.canvas.width,
                height: this.editor.canvas.height
            },
            background: bgTool ? {
                type: bgTool.type,
                solidColor: bgTool.solidColor,
                gradientStart: bgTool.gradientStart,
                gradientEnd: bgTool.gradientEnd,
                gradientAngle: bgTool.gradientAngle,
                imageUrl: bgTool.imageUrl || '',
                blur: bgTool.blur || 0,
                opacity: bgTool.opacity || 1
            } : { type: 'solid', solidColor: '#ffffff' },
            elements: this.editor.elements.map(el => ({
                id: el.id,
                type: el.type,
                content: el.content,
                x: el.x,
                y: el.y,
                width: el.width,
                height: el.height,
                rotation: el.rotation || 0,
                styles: { ...el.styles }
            }))
        };
    }

    deserializeProject(data) {
        if (!data || !data.elements) return;

        this.editor.reset(false);

        if (data.canvas) {
            this.editor.canvas.setDimensions(data.canvas.width, data.canvas.height);
        }

        if (data.background) {
            const bgTool = window.__bgTool;
            if (bgTool) {
                const bg = data.background;
                if (bg.type === 'solid') {
                    bgTool.applySolidColor(bg.solidColor || '#ffffff');
                } else if (bg.type === 'gradient') {
                    bgTool.applyGradient(bg.gradientStart || '#667eea', bg.gradientEnd || '#764ba2', bg.gradientAngle || '135deg');
                } else if (bg.type === 'image' && bg.imageUrl) {
                    bgTool.applyImage(bg.imageUrl);
                }
                if (bg.blur) bgTool.setBlur(bg.blur);
                if (bg.opacity) bgTool.setOpacity(bg.opacity);
            }
        }

        data.elements.forEach(elData => {
            const el = this.editor.addElement(elData.type, elData.content, elData.styles);
            el.x = elData.x || 50;
            el.y = elData.y || 50;
            el.width = elData.width || 400;
            el.height = elData.height || 80;
            el.rotation = elData.rotation || 0;
            el.id = elData.id || this.editor.nextId++;
        });

        this.editor.deselectAll();
        this.editor.render();
    }

    async saveProject() {
        const data = this.serializeProject();
        const json = JSON.stringify(data, null, 2);

        try {
            if (window.Neutralino && Neutralino.filesystem && Neutralino.dialog) {
                const defaultName = this.currentFilePath || `plume-project-${Date.now()}.plume`;

                let filePath = this.currentFilePath;
                if (!filePath) {
                    filePath = await Neutralino.dialog.showSaveDialog('Sauvegarder le projet', {
                        defaultPath: defaultName,
                        filters: [{ name: 'Plume Project', extensions: ['plume'] }]
                    });
                }

                if (filePath) {
                    await Neutralino.filesystem.writeFile(filePath, json);
                    this.currentFilePath = filePath;
                    return true;
                }
                return false;
            } else {
                const blob = new Blob([json], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `plume-${Date.now()}.plume`;
                a.click();
                URL.revokeObjectURL(url);
                return true;
            }
        } catch (err) {
            console.error('[Storage] Save error:', err);
            alert('Erreur lors de la sauvegarde : ' + err.message);
            return false;
        }
    }

    async openProject() {
        try {
            let content = null;

            if (window.Neutralino && Neutralino.filesystem && Neutralino.dialog) {
                const filePaths = await Neutralino.dialog.showOpenDialog('Ouvrir un projet', {
                    filters: [{ name: 'Plume Project', extensions: ['plume'] }],
                    multiSelections: false
                });

                if (filePaths && filePaths.length > 0) {
                    const filePath = filePaths[0];
                    content = await Neutralino.filesystem.readFile(filePath);
                    this.currentFilePath = filePath;
                }
            } else {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.plume';
                content = await new Promise((resolve, reject) => {
                    input.onchange = (e) => {
                        const file = e.target.files[0];
                        if (!file) return resolve(null);
                        const reader = new FileReader();
                        reader.onload = () => resolve(reader.result);
                        reader.onerror = reject;
                        reader.readAsText(file);
                    };
                    input.click();
                });
            }

            if (content) {
                const data = JSON.parse(content);
                this.deserializeProject(data);
                return true;
            }
            return false;
        } catch (err) {
            console.error('[Storage] Open error:', err);
            alert('Erreur lors de l\'ouverture : ' + err.message);
            return false;
        }
    }
}
