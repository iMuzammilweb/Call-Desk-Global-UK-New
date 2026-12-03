import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/images/*.{avif,webp,jpg}', { eager: true });

/** srcset string for the pre-optimised variants of an image, e.g. srcsetFor('hero_global', 'avif'). */
export function srcsetFor(name: string, ext: 'avif' | 'webp'): string {
  return Object.entries(files)
    .map(([path, mod]) => {
      const m = path.match(new RegExp(`/${name}_(\\d+)\\.${ext}$`));
      return m ? { w: Number(m[1]), src: mod.default.src } : null;
    })
    .filter((v): v is { w: number; src: string } => v !== null)
    .sort((a, b) => a.w - b.w)
    .map((v) => `${v.src} ${v.w}w`)
    .join(', ');
}
