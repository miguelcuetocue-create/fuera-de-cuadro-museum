import type { CSSProperties } from 'react';
import type { Exhibition } from './model';
export type Device = 'desktop' | 'tablet' | 'mobile';
export type VisualStyle = Pick<CSSProperties, 'width' | 'height' | 'fontSize' | 'fontFamily' | 'color' | 'backgroundColor' | 'textAlign' | 'padding' | 'margin' | 'opacity' | 'zIndex' | 'objectFit' | 'borderRadius' | 'lineHeight'> & { x?: number; y?: number; hidden?: boolean };
export interface VisualRule { text?: string; styles: Partial<Record<Device, VisualStyle>> }
export interface VisualBlock { id: string; scope: string; kind: 'text' | 'image'; text: string; image: string }
export interface Placement { x: number; y: number; z: number; width: number }
export interface VisualData { rules: Record<string, VisualRule>; blocks: VisualBlock[]; placements: Record<string, Placement> }
export const emptyVisual = (): VisualData => ({ rules: {}, blocks: [], placements: {} });
export function deviceForWidth(width: number): Device { return width <= 760 ? 'mobile' : width <= 1100 ? 'tablet' : 'desktop'; }
export function visualStyle(data: VisualData, id: string, device: Device): CSSProperties {
 const s = data.rules[id]?.styles[device];
 if (!s) return {};
 const { x, y, hidden, ...css } = s;
 return { ...css, ...(x !== undefined || y !== undefined ? { translate: `${x ?? 0}px ${y ?? 0}px` } : {}), ...(hidden ? { display: 'none' } : {}) };
}
export function setVisualStyle(exhibition: Exhibition, id: string, device: Device, patch: VisualStyle) {
 const rule = exhibition.visual.rules[id] ?? { styles: {} };
 exhibition.visual.rules[id] = { ...rule, styles: { ...rule.styles, [device]: { ...rule.styles[device], ...patch } } };
}
export function readPath(exhibition: Exhibition, path: string): unknown {
 let value: unknown = exhibition;
 for (const part of path.split('/')) {
  if (!part || ['__proto__','constructor','prototype'].includes(part) || !value || typeof value !== 'object') return undefined;
  value = Reflect.get(value, part);
 }
 return value;
}
export function writeText(exhibition: Exhibition, path: string, text: string): boolean {
 const parts = path.split('/'); const last = parts.pop();
 if (!last || parts.some(p=>['__proto__','constructor','prototype'].includes(p)) || ['__proto__','constructor','prototype'].includes(last)) return false;
 let obj: unknown = exhibition;
 for (const part of parts) { if (!obj || typeof obj !== 'object') return false; obj = Reflect.get(obj,part); }
 if (!obj || typeof obj !== 'object' || typeof Reflect.get(obj,last) !== 'string') return false;
 Reflect.set(obj,last,text); return true;
}
export function duplicateVisual(exhibition: Exhibition, id: string, scope: string, text: string, image: string, device: Device): string {
 const copyId = crypto.randomUUID();
 exhibition.visual.blocks.push({ id: copyId, scope, kind: image ? 'image' : 'text', text, image });
 const style = exhibition.visual.rules[id]?.styles[device] ?? {};
 exhibition.visual.rules[`block:${copyId}`] = { styles: { [device]: { ...style, x: (style.x ?? 20) + 24, y: (style.y ?? 20) + 24, width: style.width ?? 240 } } };
 return `block:${copyId}`;
}
