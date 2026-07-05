export class FontManager {
    static fonts = [
        { name: 'Inter', family: 'Inter, sans-serif', category: 'Sans-serif' },
        { name: 'System UI', family: 'system-ui, sans-serif', category: 'Sans-serif' },
        { name: 'Arial', family: 'Arial, Helvetica, sans-serif', category: 'Sans-serif' },
        { name: 'Helvetica', family: 'Helvetica, Arial, sans-serif', category: 'Sans-serif' },
        { name: 'Verdana', family: 'Verdana, Geneva, sans-serif', category: 'Sans-serif' },
        { name: 'Georgia', family: 'Georgia, serif', category: 'Serif' },
        { name: 'Playfair Display', family: "'Playfair Display', Georgia, serif", category: 'Serif' },
        { name: 'Merriweather', family: "'Merriweather', Georgia, serif", category: 'Serif' },
        { name: 'Times New Roman', family: "'Times New Roman', Times, serif", category: 'Serif' },
        { name: 'Garamond', family: 'Garamond, Baskerville, serif', category: 'Serif' },
        { name: 'Courier New', family: "'Courier New', Courier, monospace", category: 'Monospace' },
        { name: 'Roboto', family: 'Roboto, sans-serif', category: 'Sans-serif' },
        { name: 'Open Sans', family: "'Open Sans', sans-serif", category: 'Sans-serif' },
        { name: 'Lato', family: 'Lato, sans-serif', category: 'Sans-serif' },
        { name: 'Montserrat', family: 'Montserrat, sans-serif', category: 'Sans-serif' },
        { name: 'Poppins', family: 'Poppins, sans-serif', category: 'Sans-serif' },
        { name: 'Raleway', family: 'Raleway, sans-serif', category: 'Sans-serif' },
        { name: 'Oswald', family: 'Oswald, sans-serif', category: 'Sans-serif' },
        { name: 'Dancing Script', family: "'Dancing Script', cursive", category: 'Handwriting' },
        { name: 'Pacifico', family: 'Pacifico, cursive', category: 'Handwriting' },
    ];

    static googleFontLinks = [
        'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap',
        'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&display=swap',
        'https://fonts.googleapis.com/css2?family=Merriweather:ital,wght@0,300;0,400;0,700;1,400&display=swap',
        'https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap',
        'https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;600;700&display=swap',
        'https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700&display=swap',
        'https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&display=swap',
        'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap',
        'https://fonts.googleapis.com/css2?family=Raleway:wght@300;400;500;600;700&display=swap',
        'https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&display=swap',
        'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;500;600;700&display=swap',
        'https://fonts.googleapis.com/css2?family=Pacifico&display=swap',
    ];

    static init() {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = this.googleFontLinks.join('&');
        document.head.appendChild(link);
    }

    static getFontsByCategory(category) {
        if (!category) return this.fonts;
        return this.fonts.filter(f => f.category === category);
    }

    static getFontFamily(name) {
        const font = this.fonts.find(f => f.name === name);
        return font ? font.family : name;
    }

    static renderFontSelector(selectedFamily = 'Inter') {
        const categories = [...new Set(this.fonts.map(f => f.category))];

        let html = '<select id="font-family" class="w-full bg-plume-dark border border-plume-accent/30 rounded-md p-2 text-sm text-plume-text focus:border-plume-light focus:outline-none">';

        categories.forEach(cat => {
            html += `<optgroup label="${cat}">`;
            this.fonts.filter(f => f.category === cat).forEach(f => {
                const sel = f.family.includes(selectedFamily) || f.name === selectedFamily ? 'selected' : '';
                html += `<option value="${f.family}" ${sel} style="font-family:${f.family}">${f.name}</option>`;
            });
            html += '</optgroup>';
        });

        html += '</select>';
        return html;
    }
}
