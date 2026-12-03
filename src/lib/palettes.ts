/**
 * Colour palettes for the design concepts. Every concept page uses these
 * variable names, so switching data-palette on <html> recolours everything.
 *
 * Contrast rules each palette follows:
 *  - accent-ink is the only accent used for text on light backgrounds (≥4.5:1)
 *  - on-accent is the text colour placed on an accent fill (≥4.5:1)
 *  - on-loud is the text colour on the big "loud" hero field (≥4.5:1)
 */
export interface Palette {
  id: 'ember' | 'navy' | 'teal' | 'indigo';
  name: string;
  why: string;
  preview: string[];
  vars: Record<string, string>;
}

export const PALETTES: Palette[] = [
  {
    id: 'ember',
    name: 'Ember',
    why: 'Current brand orange — energetic, food & hospitality friendly',
    preview: ['#fa5c1a', '#1b1a17', '#f7f3ee'],
    vars: {
      bg: '#f7f3ee', ink: '#1b1a17', muted: '#57534e', 'muted-2': '#78716c', 'muted-3': '#a8a29e', 'muted-4': '#d6d3d1',
      accent: '#fa5c1a', 'accent-rgb': '250 92 26', 'on-accent': '#1a0a02', 'accent-ink': '#c2410c',
      'accent-soft': '#ffe3d3', 'accent-soft-2': '#fff1ea', 'accent-soft-3': '#ffc4a3', glow: '#ffd9c4',
      'accent-bright': '#ff8a4c', 'accent-2': '#ffb02e', 'accent-2-rgb': '255 176 46',
      dark: '#0a0a0c', 'dark-2': '#140802', 'on-dark-muted': '#a8a29e', 'on-dark-2': '#d6d3d1',
      loud: '#fa5c1a', 'on-loud': '#140802', 'art-hue': '0deg', 'loud-dot': '#ffffff', cream: '#fff3eb', 'b-muted': '#5c4033',
    },
  },
  {
    id: 'navy',
    name: 'Trust Navy',
    why: 'Navy/blue is the most common trust colour for call-answering & BPO brands; orange kept for buttons and the logo',
    preview: ['#0b1f3a', '#fa5c1a', '#f3f6fb'],
    vars: {
      bg: '#f3f6fb', ink: '#0b1b33', muted: '#475569', 'muted-2': '#64748b', 'muted-3': '#94a3b8', 'muted-4': '#cbd5e1',
      accent: '#fa5c1a', 'accent-rgb': '250 92 26', 'on-accent': '#1a0a02', 'accent-ink': '#c2410c',
      'accent-soft': '#dfe8f6', 'accent-soft-2': '#fff1ea', 'accent-soft-3': '#ffc4a3', glow: '#c7d7f0',
      'accent-bright': '#ff8a4c', 'accent-2': '#ffb02e', 'accent-2-rgb': '255 176 46',
      dark: '#061226', 'dark-2': '#0b1b33', 'on-dark-muted': '#94a3b8', 'on-dark-2': '#cbd5e1',
      loud: '#0b1f3a', 'on-loud': '#f3f6fb', 'art-hue': '0deg', 'loud-dot': '#fa5c1a', cream: '#f3f6fb', 'b-muted': '#475569',
    },
  },
  {
    id: 'teal',
    name: 'Calm Teal',
    why: 'Teal & mint read as calm, helpful support — widely used by customer-service and helpdesk brands',
    preview: ['#0f3d3e', '#12b39a', '#f2f7f6'],
    vars: {
      bg: '#f2f7f6', ink: '#0c2a2b', muted: '#46605f', 'muted-2': '#5f7a78', 'muted-3': '#93aba8', 'muted-4': '#c9d9d6',
      accent: '#12b39a', 'accent-rgb': '18 179 154', 'on-accent': '#022c26', 'accent-ink': '#0f766e',
      'accent-soft': '#d3f1ea', 'accent-soft-2': '#e6f7f3', 'accent-soft-3': '#9fe5d6', glow: '#bfece2',
      'accent-bright': '#5eead4', 'accent-2': '#a3e635', 'accent-2-rgb': '163 230 53',
      dark: '#051c1c', 'dark-2': '#0c2a2b', 'on-dark-muted': '#93aba8', 'on-dark-2': '#c9d9d6',
      loud: '#0f3d3e', 'on-loud': '#ecfdf8', 'art-hue': '150deg', 'loud-dot': '#5eead4', cream: '#f2f7f6', 'b-muted': '#46605f',
    },
  },
  {
    id: 'indigo',
    name: 'Modern Indigo',
    why: 'Violet + lime is the current look of modern communication/SaaS platforms — feels tech-forward',
    preview: ['#5b4cf0', '#c6f432', '#f6f5fe'],
    vars: {
      bg: '#f6f5fe', ink: '#16133d', muted: '#545079', 'muted-2': '#6e6a92', 'muted-3': '#a19dc0', 'muted-4': '#d4d1e8',
      accent: '#5b4cf0', 'accent-rgb': '91 76 240', 'on-accent': '#ffffff', 'accent-ink': '#4c3ddb',
      'accent-soft': '#e8e5ff', 'accent-soft-2': '#f0eeff', 'accent-soft-3': '#cbc4ff', glow: '#d9d3ff',
      'accent-bright': '#a99fff', 'accent-2': '#c6f432', 'accent-2-rgb': '198 244 50',
      dark: '#0c0a24', 'dark-2': '#16133d', 'on-dark-muted': '#a19dc0', 'on-dark-2': '#d4d1e8',
      loud: '#5b4cf0', 'on-loud': '#ffffff', 'art-hue': '228deg', 'loud-dot': '#c6f432', cream: '#f6f5fe', 'b-muted': '#545079',
    },
  },
];
