export class TextTool {
    constructor(editor) {
        this.editor = editor;
    }

    init() {
        console.log('[TextTool] Initialized');
    }

    addQuote(text) {
        return this.editor.addElement('quote', text, {
            fontSize: '32px',
            fontWeight: '700',
            color: '#1a1a2e',
            fontFamily: "'Playfair Display', Georgia, serif",
            fontStyle: 'italic',
            textAlign: 'center'
        });
    }

    addAuthor(name) {
        return this.editor.addElement('author', name, {
            fontSize: '18px',
            fontWeight: '600',
            color: '#555555',
            fontFamily: 'Inter, sans-serif',
            fontStyle: 'normal',
            textAlign: 'center',
            letterSpacing: '2px'
        });
    }

    addSource(source) {
        return this.editor.addElement('source', source, {
            fontSize: '13px',
            fontWeight: '400',
            color: '#999999',
            fontFamily: 'Inter, sans-serif',
            fontStyle: 'normal',
            textAlign: 'center',
            letterSpacing: '1px'
        });
    }

    createQuoteFromInput(quoteText, authorText = '', sourceText = '') {
        const bgContainer = this.editor.canvas.getBackgroundContainer();
        const currentBg = bgContainer ? bgContainer.style.background : '';

        this.editor.reset(false);

        if (bgContainer && currentBg) {
            bgContainer.style.background = currentBg;
        }

        this.addQuote(quoteText);
        if (authorText) this.addAuthor(authorText);
        if (sourceText) this.addSource(sourceText);

        const elements = this.editor.elements;
        if (elements.length > 0) {
            const canvasW = this.editor.canvas.width;
            elements.forEach((el, i) => {
                el.x = 40;
                el.y = 120 + (i * 100);
                el.width = canvasW - 80;
            });
        }

        this.editor.deselectAll();
        this.editor.render();
    }
}
