export const TEMPLATES = [
    {
        id: 'elegant',
        name: 'Élégance Classique',
        description: 'Fond clair, typographie serif, intemporel',
        icon: 'border-all',
        background: { type: 'solid', color: '#ffffff' },
        elements: [
            {
                type: 'quote', content: 'Le seul véritable voyage…',
                x: 40, y: 130, width: 520, height: 180,
                styles: {
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: '36px', fontWeight: '700', color: '#1a1a2e',
                    textAlign: 'center', fontStyle: 'italic', lineHeight: '1.4',
                    letterSpacing: '0px', textShadow: 'none', opacity: 1
                }
            },
            {
                type: 'author', content: 'Marcel Proust',
                x: 40, y: 340, width: 520, height: 40,
                styles: {
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: '20px', fontWeight: '600', color: '#555555',
                    textAlign: 'center', fontStyle: 'normal', lineHeight: '1.4',
                    letterSpacing: '2px', textShadow: 'none', opacity: 1
                }
            },
            {
                type: 'source', content: 'À la recherche du temps perdu',
                x: 40, y: 380, width: 520, height: 30,
                styles: {
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px', fontWeight: '400', color: '#999999',
                    textAlign: 'center', fontStyle: 'normal', lineHeight: '1.4',
                    letterSpacing: '1px', textShadow: 'none', opacity: 1
                }
            }
        ]
    },
    {
        id: 'modern-dark',
        name: 'Moderne Sombre',
        description: 'Ambiance nocturne, typographie forte',
        icon: 'moon',
        background: {
            type: 'gradient',
            gradientStart: '#0f0c29',
            gradientEnd: '#302b63',
            gradientAngle: '135deg'
        },
        elements: [
            {
                type: 'quote', content: 'La nuit porte conseil.',
                x: 40, y: 140, width: 520, height: 150,
                styles: {
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: '40px', fontWeight: '800', color: '#ffffff',
                    textAlign: 'center', fontStyle: 'normal', lineHeight: '1.3',
                    letterSpacing: '-0.5px', textShadow: 'none', opacity: 1
                }
            },
            {
                type: 'author', content: 'Proverbe',
                x: 40, y: 320, width: 520, height: 35,
                styles: {
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '16px', fontWeight: '500', color: '#a0a0ff',
                    textAlign: 'center', fontStyle: 'normal', lineHeight: '1.4',
                    letterSpacing: '3px', textShadow: 'none', opacity: 1
                }
            }
        ]
    },
    {
        id: 'sunset',
        name: 'Coucher de Soleil',
        description: 'Dégradé chaud, ambiance douce',
        icon: 'sun',
        background: {
            type: 'gradient',
            gradientStart: '#f12711',
            gradientEnd: '#f5af19',
            gradientAngle: '135deg'
        },
        elements: [
            {
                type: 'quote', content: 'Chaque coucher de soleil est une promesse d\'un nouveau lever.',
                x: 40, y: 120, width: 520, height: 180,
                styles: {
                    fontFamily: "'Dancing Script', cursive",
                    fontSize: '34px', fontWeight: '600', color: '#ffffff',
                    textAlign: 'center', fontStyle: 'normal', lineHeight: '1.4',
                    letterSpacing: '1px', textShadow: '2px 2px 4px rgba(0,0,0,0.3)', opacity: 1
                }
            },
            {
                type: 'author', content: 'Inconnu',
                x: 40, y: 330, width: 520, height: 35,
                styles: {
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '15px', fontWeight: '500', color: 'rgba(255,255,255,0.8)',
                    textAlign: 'center', fontStyle: 'normal', lineHeight: '1.4',
                    letterSpacing: '4px', textShadow: '1px 1px 2px rgba(0,0,0,0.3)', opacity: 1
                }
            }
        ]
    },
    {
        id: 'nature',
        name: 'Nature & Sérénité',
        description: 'Tons verts apaisants, style épuré',
        icon: 'leaf',
        background: {
            type: 'gradient',
            gradientStart: '#11998e',
            gradientEnd: '#38ef7d',
            gradientAngle: '135deg'
        },
        elements: [
            {
                type: 'quote', content: 'La nature ne se dépêche pas, pourtant tout est accompli.',
                x: 30, y: 130, width: 540, height: 180,
                styles: {
                    fontFamily: 'Merriweather, Georgia, serif',
                    fontSize: '28px', fontWeight: '400', color: '#ffffff',
                    textAlign: 'center', fontStyle: 'italic', lineHeight: '1.5',
                    letterSpacing: '0px', textShadow: 'none', opacity: 1
                }
            },
            {
                type: 'author', content: 'Lao Tzu',
                x: 30, y: 340, width: 540, height: 35,
                styles: {
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '16px', fontWeight: '600', color: 'rgba(255,255,255,0.9)',
                    textAlign: 'center', fontStyle: 'normal', lineHeight: '1.4',
                    letterSpacing: '3px', textShadow: 'none', opacity: 1
                }
            }
        ]
    },
    {
        id: 'minimal',
        name: 'Minimal & Net',
        description: 'Design épuré, typographie moderne',
        icon: 'square',
        background: { type: 'solid', color: '#f8f9fa' },
        elements: [
            {
                type: 'quote', content: 'Less is more.',
                x: 60, y: 160, width: 480, height: 120,
                styles: {
                    fontFamily: 'Raleway, sans-serif',
                    fontSize: '44px', fontWeight: '300', color: '#2d3436',
                    textAlign: 'center', fontStyle: 'normal', lineHeight: '1.2',
                    letterSpacing: '4px', textShadow: 'none', opacity: 1
                }
            },
            {
                type: 'author', content: 'Ludwig Mies van der Rohe',
                x: 60, y: 310, width: 480, height: 35,
                styles: {
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px', fontWeight: '500', color: '#636e72',
                    textAlign: 'center', fontStyle: 'normal', lineHeight: '1.4',
                    letterSpacing: '2px', textShadow: 'none', opacity: 1
                }
            }
        ]
    },
    {
        id: 'vintage',
        name: 'Vintage Chic',
        description: 'Ambiance rétro, tons chauds et texture',
        icon: 'pen',
        background: { type: 'solid', color: '#f4e4c1' },
        elements: [
            {
                type: 'quote', content: 'Carpe Diem.',
                x: 60, y: 140, width: 480, height: 140,
                styles: {
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: '56px', fontWeight: '700', color: '#4a3728',
                    textAlign: 'center', fontStyle: 'italic', lineHeight: '1.2',
                    letterSpacing: '2px', textShadow: 'none', opacity: 1
                }
            },
            {
                type: 'author', content: 'Horace',
                x: 60, y: 310, width: 480, height: 35,
                styles: {
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: '18px', fontWeight: '400', color: '#8b7355',
                    textAlign: 'center', fontStyle: 'normal', lineHeight: '1.4',
                    letterSpacing: '3px', textShadow: 'none', opacity: 1
                }
            },
            {
                type: 'source', content: 'Odes, Livre I',
                x: 60, y: 345, width: 480, height: 30,
                styles: {
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '12px', fontWeight: '400', color: '#a09080',
                    textAlign: 'center', fontStyle: 'italic', lineHeight: '1.4',
                    letterSpacing: '2px', textShadow: 'none', opacity: 1
                }
            }
        ]
    }
];

export function getTemplate(id) {
    return TEMPLATES.find(t => t.id === id) || TEMPLATES[0];
}

export function getDefaultTemplate() {
    return TEMPLATES[0];
}
