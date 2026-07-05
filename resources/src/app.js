import { Layout } from './modules/ui/layout.js';
import { TopBar } from './modules/ui/topBar.js';
import { Sidebar } from './modules/ui/sidebar.js';
import { Canvas } from './modules/ui/canvas.js';
import { Editor } from './modules/editor/core.js';
import { EditorEvents } from './modules/editor/events.js';
import { TextTool } from './modules/tools/text.js';
import { BackgroundTool } from './modules/tools/background.js';
import { FontManager } from './modules/utils/fonts.js';
import { Storage } from './modules/utils/storage.js';
import { TEMPLATES } from './modules/utils/templates.js';
import { $ } from './modules/utils/helpers.js';

class App {
    constructor() {
        this.modules = {};
        this.currentPanel = null;
        this.pendingPanel = null;
    }

    async init() {
        FontManager.init();

        this.modules.layout = new Layout();
        this.modules.topBar = new TopBar();
        this.modules.sidebar = new Sidebar();
        this.modules.canvas = new Canvas();
        this.modules.editor = new Editor(this.modules.canvas);
        this.modules.editorEvents = new EditorEvents(this.modules.editor);
        this.modules.textTool = new TextTool(this.modules.editor);
        this.modules.bgTool = new BackgroundTool(this.modules.canvas);

        this.modules.layout.init();
        this.modules.topBar.init();
        this.modules.canvas.setEditor(this.modules.editor);
        this.modules.canvas.init();
        this.modules.editor.init();
        this.modules.editorEvents.init();
        this.modules.textTool.init();
        this.modules.bgTool.init();

        this.modules.editor.onSelectionChange = (el) => this.onSelectionChanged(el);

        this.registerSidebarTools();
        this.modules.sidebar.init();

        Neutralino.init();
        Neutralino.events.on('windowClose', () => Neutralino.app.exit());

        window.__bgTool = this.modules.bgTool;

        this.modules.storage = new Storage(this.modules.editor);
        this.modules.storage.init();

        this.setupEventListeners();
        this.updateStatus('Pr\u00eat');

        setTimeout(() => this.modules.canvas.fitToScreen(), 200);
    }

    onSelectionChanged(element) {
        const activeLabel = document.getElementById('active-tool-label');
        const panelTitle = document.getElementById('panel-title');

        if (element) {
            const typeLabel = element.type === 'quote' ? 'Citation' : element.type === 'author' ? 'Auteur' : 'Source';
            if (activeLabel) activeLabel.textContent = typeLabel;
            if (panelTitle) panelTitle.textContent = 'Propri\u00e9t\u00e9s du texte';
            this.showTextProperties(element);
        } else {
            if (panelTitle) panelTitle.textContent = 'Propri\u00e9t\u00e9s';
            const activeTool = document.querySelector('[data-tool].bg-plume-accent\\/30');
            if (activeTool && activeTool.dataset.tool) {
                const handler = this.modules.sidebar.toolHandlers[activeTool.dataset.tool];
                const area = document.getElementById('properties-content');
                if (handler && area) handler(area);
            } else {
                this.showNoSelection();
            }
        }
    }

    showTextProperties(element) {
        const area = document.getElementById('properties-content');
        if (!area) return;

        const s = element.styles;
        area.innerHTML = `
            <div class="flex flex-col gap-3">
                <div>
                    <label class="text-xs text-plume-muted block mb-1.5">Contenu</label>
                    <textarea id="prop-content" rows="2" class="w-full bg-plume-dark border border-plume-accent/30 rounded-md p-2 text-sm text-plume-text resize-none focus:border-plume-light focus:outline-none">${element.content}</textarea>
                </div>
                <div class="border-t border-plume-accent/20 pt-2">
                    <label class="text-xs text-plume-muted block mb-1.5">Police</label>
                    ${FontManager.renderFontSelector(s.fontFamily)}
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="text-xs text-plume-muted block mb-1.5">Taille</label>
                        <input type="number" id="prop-font-size" value="${parseInt(s.fontSize)}" min="8" max="200" class="w-full bg-plume-dark border border-plume-accent/30 rounded-md p-1.5 text-sm text-plume-text focus:border-plume-light focus:outline-none">
                    </div>
                    <div>
                        <label class="text-xs text-plume-muted block mb-1.5">Graisse</label>
                        <select id="prop-font-weight" class="w-full bg-plume-dark border border-plume-accent/30 rounded-md p-1.5 text-sm text-plume-text focus:border-plume-light focus:outline-none">
                            <option value="300" ${s.fontWeight === '300' ? 'selected' : ''}>Light (300)</option>
                            <option value="400" ${s.fontWeight === '400' ? 'selected' : ''}>Normal (400)</option>
                            <option value="500" ${s.fontWeight === '500' ? 'selected' : ''}>Medium (500)</option>
                            <option value="600" ${s.fontWeight === '600' ? 'selected' : ''}>Semi-bold (600)</option>
                            <option value="700" ${s.fontWeight === '700' ? 'selected' : ''}>Bold (700)</option>
                            <option value="800" ${s.fontWeight === '800' ? 'selected' : ''}>Extra-bold (800)</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label class="text-xs text-plume-muted block mb-1.5">Couleur</label>
                    <div class="flex gap-2 items-center">
                        <input type="color" id="prop-color" value="${s.color}" class="w-10 h-10 rounded-md cursor-pointer bg-transparent border border-plume-accent/30 shrink-0">
                        <input type="text" id="prop-color-text" value="${s.color}" class="flex-1 bg-plume-dark border border-plume-accent/30 rounded-md p-1.5 text-sm text-plume-text focus:border-plume-light focus:outline-none">
                    </div>
                </div>
                <div>
                    <label class="text-xs text-plume-muted block mb-1.5">Alignement</label>
                    <div class="flex gap-1">
                        <button data-align="left" class="align-btn flex-1 px-2 py-1.5 text-xs rounded-md border ${s.textAlign === 'left' ? 'bg-plume-accent/30 text-plume-text border-plume-accent/30' : 'text-plume-muted border-plume-accent/20 hover:bg-plume-accent/20'}">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="18" y2="18"/></svg>
                        </button>
                        <button data-align="center" class="align-btn flex-1 px-2 py-1.5 text-xs rounded-md border ${s.textAlign === 'center' ? 'bg-plume-accent/30 text-plume-text border-plume-accent/30' : 'text-plume-muted border-plume-accent/20 hover:bg-plume-accent/20'}">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="6" y1="12" x2="18" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
                        </button>
                        <button data-align="right" class="align-btn flex-1 px-2 py-1.5 text-xs rounded-md border ${s.textAlign === 'right' ? 'bg-plume-accent/30 text-plume-text border-plume-accent/30' : 'text-plume-muted border-plume-accent/20 hover:bg-plume-accent/20'}">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="9" y1="12" x2="21" y2="12"/><line x1="6" y1="18" x2="21" y2="18"/></svg>
                        </button>
                    </div>
                </div>
                <div class="border-t border-plume-accent/20 pt-3 mt-1">
                    <label class="text-xs text-plume-muted block mb-1.5">Espacement & Style</label>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="text-[10px] text-plume-muted block mb-1">Interlettre</label>
                            <input type="number" id="prop-letter-spacing" value="${parseInt(s.letterSpacing) || 0}" min="0" max="20" class="w-full bg-plume-dark border border-plume-accent/30 rounded-md p-1.5 text-sm text-plume-text focus:border-plume-light focus:outline-none">
                        </div>
                        <div>
                            <label class="text-[10px] text-plume-muted block mb-1">Opacité</label>
                            <input type="range" id="prop-opacity" min="0.1" max="1" step="0.05" value="${s.opacity}" class="w-full accent-plume-light">
                        </div>
                    </div>
                </div>
                <div class="border-t border-plume-accent/20 pt-3 mt-1">
                    <label class="text-xs text-plume-muted block mb-1.5">Ombre portée</label>
                    <div class="flex gap-2">
                        <input type="text" id="prop-shadow" value="${s.textShadow === 'none' ? '' : s.textShadow}" placeholder="ex: 2px 2px 4px rgba(0,0,0,0.3)" class="flex-1 bg-plume-dark border border-plume-accent/30 rounded-md p-1.5 text-xs text-plume-text focus:border-plume-light focus:outline-none">
                        <button id="btn-shadow-preset" class="px-2 py-1 text-xs text-plume-muted border border-plume-accent/30 rounded-md hover:bg-plume-accent/20">...</button>
                    </div>
                    <div id="shadow-presets" class="hidden grid grid-cols-4 gap-1 mt-2">
                        <button data-shadow="none" class="shadow-preset px-1 py-1 text-[10px] text-plume-muted border border-plume-accent/20 rounded hover:bg-plume-accent/20">Aucune</button>
                        <button data-shadow="2px 2px 4px rgba(0,0,0,0.3)" class="shadow-preset px-1 py-1 text-[10px] text-plume-muted border border-plume-accent/20 rounded hover:bg-plume-accent/20">Légère</button>
                        <button data-shadow="0 4px 15px rgba(0,0,0,0.3)" class="shadow-preset px-1 py-1 text-[10px] text-plume-muted border border-plume-accent/20 rounded hover:bg-plume-accent/20">Floue</button>
                        <button data-shadow="3px 3px 0px rgba(0,0,0,0.2)" class="shadow-preset px-1 py-1 text-[10px] text-plume-muted border border-plume-accent/20 rounded hover:bg-plume-accent/20">Dure</button>
                    </div>
                </div>
            </div>
        `;

        this.bindTextPropertyEvents();
    }

    bindTextPropertyEvents() {
        const self = this;
        const edit = (id, prop, transform) => {
            const input = document.getElementById(id);
            if (!input) return;
            input.addEventListener('input', () => {
                const val = transform ? transform(input.value) : input.value;
                this.modules.editor.updateSelectedStyle(prop, val);
            });
        };

        const contentField = document.getElementById('prop-content');
        if (contentField) {
            contentField.addEventListener('input', function () {
                const idx = self.modules.editor.selectedIndex;
                if (idx >= 0) {
                    self.modules.editor.elements[idx].content = this.value;
                    self.modules.editor.render();
                }
            });
        }

        edit('prop-font-size', 'fontSize', v => v + 'px');
        edit('prop-font-weight', 'fontWeight');
        edit('prop-letter-spacing', 'letterSpacing', v => v + 'px');
        edit('prop-color', 'color');
        edit('prop-shadow', 'textShadow');

        const colorText = document.getElementById('prop-color-text');
        const colorPicker = document.getElementById('prop-color');
        if (colorText && colorPicker) {
            colorText.addEventListener('input', () => {
                colorPicker.value = colorText.value;
                this.modules.editor.updateSelectedStyle('color', colorText.value);
            });
            colorPicker.addEventListener('input', () => {
                colorText.value = colorPicker.value;
                this.modules.editor.updateSelectedStyle('color', colorPicker.value);
            });
        }

        const opacitySlider = document.getElementById('prop-opacity');
        if (opacitySlider) {
            opacitySlider.addEventListener('input', () => {
                this.modules.editor.updateSelectedStyle('opacity', parseFloat(opacitySlider.value));
            });
        }

        document.getElementById('font-family')?.addEventListener('change', (e) => {
            this.modules.editor.updateSelectedStyle('fontFamily', e.target.value);
        });

        document.querySelectorAll('.align-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.align-btn').forEach(b => {
                    b.classList.remove('bg-plume-accent/30', 'text-plume-text', 'border-plume-accent/30');
                    b.classList.add('text-plume-muted', 'border-plume-accent/20');
                });
                btn.classList.add('bg-plume-accent/30', 'text-plume-text', 'border-plume-accent/30');
                btn.classList.remove('text-plume-muted', 'border-plume-accent/20');
                this.modules.editor.updateSelectedStyle('textAlign', btn.dataset.align);
            });
        });

        document.getElementById('btn-shadow-preset')?.addEventListener('click', () => {
            const presets = document.getElementById('shadow-presets');
            if (presets) presets.classList.toggle('hidden');
        });

        document.querySelectorAll('.shadow-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                const val = btn.dataset.shadow;
                const input = document.getElementById('prop-shadow');
                if (input) input.value = val;
                this.modules.editor.updateSelectedStyle('textShadow', val);
                const presets = document.getElementById('shadow-presets');
                if (presets) presets.classList.add('hidden');
            });
        });
    }

    showNoSelection() {
        const area = document.getElementById('properties-content');
        if (!area) return;
        area.innerHTML = `
            <div id="no-selection-msg" class="flex flex-col items-center justify-center h-full text-plume-muted text-center">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="mb-3 opacity-50">
                    <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/>
                </svg>
                <p class="text-sm leading-relaxed px-2">S\u00e9lectionnez un \u00e9l\u00e9ment ou un outil pour modifier ses propri\u00e9t\u00e9s.</p>
            </div>`;
    }

    showTemplatePicker() {
        const existing = document.getElementById('template-picker-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = 'template-picker-overlay';
        overlay.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm';

        overlay.innerHTML = `
            <div class="bg-plume-panel rounded-xl border border-plume-accent/30 shadow-2xl w-[700px] max-h-[80vh] overflow-y-auto">
                <div class="flex items-center justify-between p-5 border-b border-plume-accent/20">
                    <h2 class="text-lg font-bold text-plume-text">Choisir un modèle</h2>
                    <button id="close-template-picker" class="text-plume-muted hover:text-plume-text text-xl leading-none">&times;</button>
                </div>
                <div class="p-5 grid grid-cols-2 gap-4">
                    ${TEMPLATES.map(t => `
                        <div data-template-id="${t.id}" class="template-card cursor-pointer rounded-lg border border-plume-accent/20 p-4 hover:border-plume-light/50 transition-all hover:bg-plume-accent/10">
                            <div class="h-24 rounded-md mb-3 flex items-center justify-center text-xs font-medium" style="background: ${t.background.type === 'gradient' ? `linear-gradient(${t.background.gradientAngle || '135deg'}, ${t.background.gradientStart}, ${t.background.gradientEnd})` : t.background.color}; color: ${t.background.type === 'gradient' || t.background.color === '#1a1a2e' || t.background.color === '#0f0c29' || t.background.color === '#ffffff' ? '#ffffff' : '#1a1a2e'}">
                                <span style="font-family: ${t.elements[0].styles.fontFamily}; font-size: 16px;">${t.elements[0].content}</span>
                            </div>
                            <h3 class="text-sm font-semibold text-plume-text">${t.name}</h3>
                            <p class="text-xs text-plume-muted mt-0.5">${t.description}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) overlay.remove();
        });

        document.getElementById('close-template-picker')?.addEventListener('click', () => overlay.remove());

        overlay.querySelectorAll('.template-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = card.dataset.templateId;
                const template = TEMPLATES.find(t => t.id === id);
                if (template) {
                    this.modules.editor.applyTemplate(template);
                    this.updateStatus('Modèle appliqué : ' + template.name);
                }
                overlay.remove();
            });
        });
    }

    showAboutDialog() {
        const existing = document.getElementById('about-dialog');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = 'about-dialog';
        overlay.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm';

        overlay.innerHTML = `
            <div class="bg-plume-panel rounded-xl border border-plume-accent/30 shadow-2xl w-[420px] overflow-hidden" onclick="event.stopPropagation()">
                <div class="p-8 text-center">
                    <div class="w-16 h-16 mx-auto mb-4 rounded-xl bg-plume-light/10 flex items-center justify-center">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="text-plume-light">
                            <path d="M12 19l7-7 3 3-7 7-3-3z"/>
                            <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L18 13z"/>
                            <path d="M2 2l7.586 7.586"/>
                        </svg>
                    </div>
                    <h2 class="text-2xl font-bold text-plume-text mb-1">Plume</h2>
                    <p class="text-sm text-plume-muted mb-4">Version 1.0.0</p>
                    <p class="text-sm text-plume-text/80 leading-relaxed mb-6">
                        Générateur de citations visuelles pour réseaux sociaux.<br>
                        Application de bureau légère, rapide et multiplateforme.
                    </p>
                    <div class="border-t border-plume-accent/20 pt-5">
                        <p class="text-sm font-medium text-plume-text">Stéphane Bamby</p>
                        <p class="text-xs text-plume-muted">Fondateur de <span class="text-plume-light">Bambyno</span></p>
                        <a href="mailto:stephanebazebibouta@gmail.com" class="inline-block mt-2 text-xs text-plume-light hover:underline">stephanebazebibouta@gmail.com</a>
                    </div>
                    <div class="mt-6 border-t border-plume-accent/20 pt-4">
                        <p class="text-[11px] text-plume-muted">&copy; 2026 Bambyno. Tous droits réservés.</p>
                    </div>
                </div>
                <div class="px-8 pb-6">
                    <button id="close-about" class="w-full px-4 py-2 text-sm font-medium bg-plume-accent/30 text-plume-text rounded-md hover:bg-plume-accent/50 transition-colors">Fermer</button>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        overlay.addEventListener('click', () => overlay.remove());
        document.getElementById('close-about')?.addEventListener('click', () => overlay.remove());
    }

    registerSidebarTools() {
        const self = this;

        this.modules.sidebar.registerTool('quote', (area) => {
            if (!area) return;
            area.innerHTML = `
                <div class="flex flex-col gap-3">
                    <label class="text-xs text-plume-muted">Texte de la citation</label>
                    <textarea id="input-quote" rows="3" class="w-full bg-plume-dark border border-plume-accent/30 rounded-md p-2 text-sm text-plume-text resize-none focus:border-plume-light focus:outline-none" placeholder="Saisissez votre citation..."></textarea>
                    <label class="text-xs text-plume-muted">Auteur</label>
                    <input id="input-author" type="text" class="w-full bg-plume-dark border border-plume-accent/30 rounded-md p-2 text-sm text-plume-text focus:border-plume-light focus:outline-none" placeholder="Nom de l'auteur">
                    <label class="text-xs text-plume-muted">Source (optionnel)</label>
                    <input id="input-source" type="text" class="w-full bg-plume-dark border border-plume-accent/30 rounded-md p-2 text-sm text-plume-text focus:border-plume-light focus:outline-none" placeholder="Source ou référence">
                    <button id="btn-create-quote" class="mt-2 px-4 py-2 bg-plume-light text-white text-sm font-medium rounded-md hover:bg-plume-light/90 transition-colors">Créer la citation</button>
                </div>
            `;
            document.getElementById('btn-create-quote')?.addEventListener('click', () => {
                const quote = document.getElementById('input-quote')?.value || '';
                const author = document.getElementById('input-author')?.value || '';
                const source = document.getElementById('input-source')?.value || '';
                if (quote.trim()) {
                    self.modules.textTool.createQuoteFromInput(quote, author, source);
                    self.updateStatus('Citation ajoutée');
                }
            });
        });

        this.modules.sidebar.registerTool('background', (area) => {
            if (!area) return;
            area.innerHTML = `
                <div class="flex flex-col gap-4">
                    <div>
                        <label class="text-xs text-plume-muted block mb-2">Type d'arrière-plan</label>
                        <div class="flex gap-2">
                            <button data-bg="solid" class="bg-btn flex-1 px-3 py-2 bg-plume-accent/30 text-plume-text text-xs font-medium rounded-md border border-plume-accent/30">Uni</button>
                            <button data-bg="gradient" class="bg-btn flex-1 px-3 py-2 text-plume-muted text-xs font-medium rounded-md border border-plume-accent/30 hover:bg-plume-accent/20">Dégradé</button>
                            <button data-bg="image" class="bg-btn flex-1 px-3 py-2 text-plume-muted text-xs font-medium rounded-md border border-plume-accent/30 hover:bg-plume-accent/20">Image</button>
                        </div>
                    </div>
                    <div id="bg-controls">
                        <label class="text-xs text-plume-muted block mb-2">Couleur</label>
                        <input id="bg-color" type="color" value="${self.modules.bgTool.solidColor}" class="w-full h-10 rounded-md cursor-pointer bg-transparent border border-plume-accent/30">
                    </div>
                    <p class="text-xs text-plume-muted">Couleurs rapides</p>
                    <div class="grid grid-cols-6 gap-2">
                        ${['#ffffff','#f8f9fa','#ff6b6b','#ffa502','#2ed573','#1e90ff','#3742fa','#a55eea','#1a1a2e','#2f3542','#57606f','#000000'].map(c =>
                            `<div class="w-full aspect-square rounded-md cursor-pointer border border-plume-accent/20 hover:scale-105 transition-transform" style="background:${c}" data-color="${c}"></div>`
                        ).join('')}
                    </div>
                </div>
            `;

            area.querySelectorAll('.bg-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    area.querySelectorAll('.bg-btn').forEach(b => {
                        b.classList.remove('bg-plume-accent/30', 'text-plume-text');
                        b.classList.add('text-plume-muted');
                    });
                    btn.classList.add('bg-plume-accent/30', 'text-plume-text');
                    btn.classList.remove('text-plume-muted');

                    const controls = document.getElementById('bg-controls');
                    if (btn.dataset.bg === 'solid') {
                        controls.innerHTML = `<label class="text-xs text-plume-muted block mb-2">Couleur</label>
                            <input id="bg-color" type="color" value="${self.modules.bgTool.solidColor}" class="w-full h-10 rounded-md cursor-pointer bg-transparent border border-plume-accent/30">`;
                    } else if (btn.dataset.bg === 'gradient') {
                        controls.innerHTML = `
                            <label class="text-xs text-plume-muted block mb-2">Dégradé</label>
                            <div class="flex gap-2 items-center">
                                <input id="grad-start" type="color" value="${self.modules.bgTool.gradientStart}" class="w-10 h-10 rounded-md cursor-pointer bg-transparent border border-plume-accent/30">
                                <span class="text-plume-muted">→</span>
                                <input id="grad-end" type="color" value="${self.modules.bgTool.gradientEnd}" class="w-10 h-10 rounded-md cursor-pointer bg-transparent border border-plume-accent/30">
                            </div>
                            <input id="grad-angle" type="number" value="135" min="0" max="360" class="w-full mt-2 bg-plume-dark border border-plume-accent/30 rounded-md p-1.5 text-sm text-plume-text focus:border-plume-light focus:outline-none" placeholder="Angle (deg)">`;
                    } else if (btn.dataset.bg === 'image') {
                        controls.innerHTML = `
                            <label class="text-xs text-plume-muted block mb-2">Image</label>
                            <input id="bg-image-input" type="file" accept="image/*" class="w-full text-xs text-plume-muted file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-plume-accent/30 file:text-plume-text hover:file:bg-plume-accent/50">
                            <div class="mt-3 space-y-3">
                                <div>
                                    <label class="text-xs text-plume-muted block mb-1">Flou <span id="blur-value" class="text-plume-light">0px</span></label>
                                    <input type="range" id="bg-blur" min="0" max="20" step="0.5" value="0" class="w-full accent-plume-light">
                                </div>
                                <div>
                                    <label class="text-xs text-plume-muted block mb-1">Opacité <span id="opacity-value" class="text-plume-light">100%</span></label>
                                    <input type="range" id="bg-opacity" min="10" max="100" step="5" value="100" class="w-full accent-plume-light">
                                </div>
                            </div>
                            <button id="btn-remove-bg-image" class="mt-2 text-xs text-plume-light hover:underline">Supprimer l'image</button>`;
                    }
                });
            });

            area.addEventListener('click', (e) => {
                const colorDiv = e.target.closest('[data-color]');
                if (colorDiv) {
                    const color = colorDiv.dataset.color;
                    self.modules.bgTool.applySolidColor(color);
                }
            });

            area.addEventListener('input', (e) => {
                if (e.target.id === 'bg-color') self.modules.bgTool.applySolidColor(e.target.value);
                if (e.target.id === 'grad-start' || e.target.id === 'grad-end' || e.target.id === 'grad-angle') {
                    const start = document.getElementById('grad-start')?.value || self.modules.bgTool.gradientStart;
                    const end = document.getElementById('grad-end')?.value || self.modules.bgTool.gradientEnd;
                    const angle = document.getElementById('grad-angle')?.value || '135';
                    self.modules.bgTool.applyGradient(start, end, angle + 'deg');
                }
            });

            area.addEventListener('input', (e) => {
                if (e.target.id === 'bg-blur') {
                    const val = parseFloat(e.target.value);
                    document.getElementById('blur-value').textContent = val + 'px';
                    self.modules.bgTool.setBlur(val);
                }
                if (e.target.id === 'bg-opacity') {
                    const val = parseInt(e.target.value) / 100;
                    document.getElementById('opacity-value').textContent = e.target.value + '%';
                    self.modules.bgTool.setOpacity(val);
                }
            });

            area.addEventListener('change', (e) => {
                if (e.target.id === 'bg-image-input' && e.target.files.length > 0) {
                    const file = e.target.files[0];
                    const url = URL.createObjectURL(file);
                    self.modules.bgTool.applyImage(url);
                    self.modules.bgTool.setBlur(0);
                    self.modules.bgTool.setOpacity(1);
                    const blurSlider = document.getElementById('bg-blur');
                    const opacitySlider = document.getElementById('bg-opacity');
                    if (blurSlider) blurSlider.value = 0;
                    if (opacitySlider) opacitySlider.value = 100;
                    document.getElementById('blur-value').textContent = '0px';
                    document.getElementById('opacity-value').textContent = '100%';
                }
            });

            area.addEventListener('click', (e) => {
                if (e.target.id === 'btn-remove-bg-image') {
                    self.modules.bgTool.applySolidColor(self.modules.bgTool.solidColor);
                }
            });
        });

        this.modules.sidebar.registerTool('typography', (area) => {
            const el = this.modules.editor.getSelectedElement();
            if (el) {
                this.showTextProperties(el);
            } else {
                area.innerHTML = `<div class="flex flex-col items-center justify-center h-full text-plume-muted text-center">
                    <p class="text-sm">Sélectionnez un élément de texte pour modifier sa typographie.</p>
                </div>`;
            }
        });

        this.modules.sidebar.registerTool('effects', (area) => {
            const el = this.modules.editor.getSelectedElement();
            if (el) {
                this.showTextProperties(el);
            } else {
                area.innerHTML = `<div class="flex flex-col items-center justify-center h-full text-plume-muted text-center">
                    <p class="text-sm">Sélectionnez un élément pour lui ajouter des effets.</p>
                </div>`;
            }
        });

        this.modules.sidebar.registerTool('watermark', (area) => {
            if (!area) return;
            area.innerHTML = `
                <div class="flex flex-col gap-4">
                    <label class="text-xs text-plume-muted">Logo ou filigrane</label>
                    <input id="watermark-image-input" type="file" accept="image/*" class="w-full text-xs text-plume-muted file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-plume-accent/30 file:text-plume-text hover:file:bg-plume-accent/50">
                    <div class="flex items-center gap-2">
                        <label class="text-xs text-plume-muted">Opacité</label>
                        <input type="range" id="watermark-opacity" min="0.1" max="1" step="0.05" value="0.3" class="flex-1 accent-plume-light">
                    </div>
                    <p class="text-xs text-plume-muted">Fonctionnalité à venir.</p>
                </div>
            `;
        });
    }

    setupEventListeners() {
        document.getElementById('btn-new')?.addEventListener('click', () => {
            this.showTemplatePicker();
        });

        document.getElementById('btn-open')?.addEventListener('click', () => {
            this.modules.storage.openProject();
        });

        document.getElementById('btn-save')?.addEventListener('click', () => {
            this.modules.storage.saveProject();
            this.updateStatus('Projet sauvegardé');
        });

        document.getElementById('btn-export')?.addEventListener('click', () => {
            this.modules.canvas.exportImage();
        });

        document.getElementById('btn-about')?.addEventListener('click', () => {
            this.showAboutDialog();
        });

        document.getElementById('zoom-slider')?.addEventListener('input', (e) => {
            this.modules.canvas.setZoom(parseInt(e.target.value));
        });

        window.addEventListener('resize', () => {
            this.modules.canvas.fitToScreen();
        });

        document.addEventListener('contextmenu', (e) => e.preventDefault());

        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                this.modules.storage.saveProject();
                this.updateStatus('Projet sauvegardé');
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                this.showTemplatePicker();
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 'o') {
                e.preventDefault();
                this.modules.storage.openProject();
            }
        });
    }

    updateStatus(message) {
        const el = document.getElementById('status-message');
        if (el) el.textContent = message;
    }
}

const app = new App();
document.addEventListener('DOMContentLoaded', () => app.init());
