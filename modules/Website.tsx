// ...existing code...
import React from 'react';

type Theme = 'light' | 'dark' | string;

export interface SiteConfig {
    title: string;
    theme: Theme;
    accentColor: string;
    fontFamily: string;
    showFooter: boolean;
    layout: 'centered' | 'wide' | 'editor';
}

/**
 * createSiteConfig(partial?)
 * - Build a complete config starting from sensible defaults.
 */
export function createSiteConfig(partial: Partial<SiteConfig> = {}): SiteConfig {
    const defaults: SiteConfig = {
        title: 'WS Code',
        theme: 'dark',
        accentColor: '#6ee7b7',
        fontFamily: '"Cascadia Code", "Fira Code", Menlo, Monaco, monospace',
        showFooter: true,
        layout: 'editor',
    };
    return mergeConfig(defaults, partial);
}

/**
 * mergeConfig(base, overrides)
 * - Shallow merge of two configs, returns a new SiteConfig object.
 */
export function mergeConfig(base: SiteConfig, overrides: Partial<SiteConfig>): SiteConfig {
    return Object.freeze({ ...base, ...overrides }) as SiteConfig;
}

/**
 * validateConfig(cfg)
 * - Basic runtime validation (throws on fatal problems).
 * - Returns true when valid.
 */
export function validateConfig(cfg: Partial<SiteConfig> | any): cfg is SiteConfig {
    if (!cfg || typeof cfg !== 'object') throw new TypeError('Config must be an object');
    if (typeof cfg.title !== 'string' || cfg.title.trim() === '') throw new TypeError('Config.title required');
    if (typeof cfg.accentColor !== 'string' || !/^#|rgb|hsl/.test(cfg.accentColor)) throw new TypeError('Config.accentColor should be a CSS color string');
    if (typeof cfg.fontFamily !== 'string') throw new TypeError('Config.fontFamily should be a string');
    if (!['centered','wide','editor'].includes(cfg.layout)) throw new TypeError('Config.layout must be one of "centered"|"wide"|"editor"');
    return true;
}

/**
 * applyConfig(cfg)
 * - Applies a validated SiteConfig to the current document:
 *   - sets document.title
 *   - injects CSS custom properties for theme/accent/font
 *   - toggles a body class for layout
 */
export function applyConfig(cfg: SiteConfig): void {
    // ensure valid before applying
    validateConfig(cfg);

    if (typeof document !== 'undefined') {
        document.title = cfg.title;

        const root = document.documentElement;
        root.style.setProperty('--site-accent', cfg.accentColor);
        root.style.setProperty('--site-font-family', cfg.fontFamily);
        root.style.setProperty('--site-theme', String(cfg.theme));

        // apply font to body as a quick override
        if (document.body) {
            document.body.style.fontFamily = cfg.fontFamily;
        }

        // layout classes (remove known, add selected)
        document.body.classList.remove('layout-centered', 'layout-wide', 'layout-editor');
        document.body.classList.add(`layout-${cfg.layout}`);

        // footer visibility via data attribute (can be targeted by CSS)
        if (cfg.showFooter) document.body.removeAttribute('data-hide-footer');
        else document.body.setAttribute('data-hide-footer', '1');
    }
}
// ...existing code...