export class Sidebar {
    constructor() {
        this.toolHandlers = {};
    }

    init() {
        this.setupToolNavigation();
    }

    registerTool(name, handler) {
        this.toolHandlers[name] = handler;
    }

    setupToolNavigation() {
        const buttons = document.querySelectorAll('[data-tool]');
        const panelTitle = document.getElementById('panel-title');
        const activeLabel = document.getElementById('active-tool-label');
        const contentArea = document.getElementById('properties-content');
        const noSelection = document.getElementById('no-selection-msg');

        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                buttons.forEach(b => {
                    b.classList.remove('bg-plume-accent/30', 'text-plume-text');
                });
                btn.classList.add('bg-plume-accent/30', 'text-plume-text');

                const tool = btn.dataset.tool;
                const label = btn.textContent.trim();

                if (activeLabel) {
                    activeLabel.textContent = label.charAt(0).toUpperCase() + label.slice(1);
                }

                if (noSelection) noSelection.style.display = 'none';

                if (this.toolHandlers[tool]) {
                    this.toolHandlers[tool](contentArea);
                } else {
                    if (contentArea) {
                        contentArea.innerHTML = `
                            <div class="flex flex-col items-center justify-center h-full text-plume-muted text-center">
                                <p class="text-sm">Outil "${label}" - Proprietes a definir.</p>
                            </div>`;
                    }
                }
            });
        });
    }
}
