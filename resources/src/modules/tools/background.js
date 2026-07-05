export class BackgroundTool {
    constructor(canvas) {
        this.canvas = canvas;
        this.type = 'solid';
        this.solidColor = '#ffffff';
        this.gradientStart = '#667eea';
        this.gradientEnd = '#764ba2';
        this.gradientAngle = '135deg';
        this.imageUrl = '';
        this.blur = 0;
        this.opacity = 1;
    }

    init() {
        this.applySolidColor(this.solidColor);
    }

    applySolidColor(color) {
        this.type = 'solid';
        this.solidColor = color;
        this.imageUrl = '';
        this.updateBackground();
    }

    applyGradient(color1, color2, angle = '135deg') {
        this.type = 'gradient';
        this.gradientStart = color1;
        this.gradientEnd = color2;
        this.gradientAngle = angle;
        this.imageUrl = '';
        this.updateBackground();
    }

    applyImage(url) {
        this.type = 'image';
        this.imageUrl = url;
        this.updateBackground();
    }

    setBlur(value) {
        this.blur = Math.max(0, Math.min(20, value));
        this.updateBackground();
    }

    setOpacity(value) {
        this.opacity = Math.max(0.1, Math.min(1, value));
        this.updateBackground();
    }

    updateBackground() {
        const bg = this.canvas.getBackgroundContainer();
        if (!bg) return;

        bg.style.background = '';
        bg.style.backgroundImage = '';
        bg.style.filter = 'none';

        switch (this.type) {
            case 'solid':
                bg.style.background = this.solidColor;
                break;

            case 'gradient':
                bg.style.background = `linear-gradient(${this.gradientAngle}, ${this.gradientStart}, ${this.gradientEnd})`;
                break;

            case 'image':
                bg.style.background = `url(${this.imageUrl}) center/cover no-repeat`;
                break;
        }

        const filters = [];
        if (this.type === 'image' || this.type === 'solid' || this.type === 'gradient') {
            if (this.blur > 0) {
                filters.push(`blur(${this.blur}px)`);
            }
            if (this.opacity < 1) {
                filters.push(`opacity(${this.opacity})`);
            }
        }
        bg.style.filter = filters.length > 0 ? filters.join(' ') : 'none';
    }
}
