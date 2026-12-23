import type { CSSProperties } from 'react';

type SharedLayer = {
  type?: string;
  shape?: string;
  fontRole?: 'heading'|'body';
  color?: string;
  colorOpacity?: number;
  background?: string;
  backgroundOpacity?: number;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: number;
  fontStyle?: string;
  textDecoration?: string;
  textAlign?: string;
  verticalAlign?: string;
  lineHeight?: number;
  letterSpacing?: number;
  textTransform?: string;
  gradient?: boolean;
  gradientAngle?: number;
  gradientSpread?: number;
  fadeEdges?: Array<'top'|'right'|'bottom'|'left'>;
  fadeStrength?: number;
  fadeWidth?: number;
};

function alphaColor(value: string | undefined, opacity = 100) {
  if (!value) return 'transparent';
  const match = /^#?([0-9a-f]{6})$/i.exec(value);
  if (!match) return value;
  const n = parseInt(match[1], 16);
  return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + Math.max(0, Math.min(100, opacity)) / 100 + ')';
}

export function templateLayerBackground(layer: SharedLayer, fallback = 'transparent') {
  if (layer.shape === 'outline') return 'transparent';
  return layer.background ? alphaColor(layer.background, layer.backgroundOpacity ?? 100) : fallback;
}

export function templateLayerFadeMask(layer: SharedLayer) {
  const edges = layer.fadeEdges || [];
  if (!edges.length) return 'none';
  const alpha = 1 - Math.max(0, Math.min(100, layer.fadeStrength ?? 70)) / 100;
  const width = Math.max(1, Math.min(49, layer.fadeWidth ?? 12));
  const masks: string[] = [];
  if (edges.includes('left')) masks.push('linear-gradient(to right, rgba(0,0,0,' + alpha + ') 0%, black ' + width + '%, black 100%)');
  if (edges.includes('right')) masks.push('linear-gradient(to left, rgba(0,0,0,' + alpha + ') 0%, black ' + width + '%, black 100%)');
  if (edges.includes('top')) masks.push('linear-gradient(to bottom, rgba(0,0,0,' + alpha + ') 0%, black ' + width + '%, black 100%)');
  if (edges.includes('bottom')) masks.push('linear-gradient(to top, rgba(0,0,0,' + alpha + ') 0%, black ' + width + '%, black 100%)');
  return masks.join(', ');
}

export function templateLayerRadius(shape: string | undefined, height: number) {
  switch (shape) {
    case 'rect': return 2;
    case 'rounded': return Math.min(24, height * .22);
    case 'circle': return '50%';
    case 'pill': return '999px';
    case 'flag': return '0 14px 0 14px';
    default: return 0;
  }
}

/** Shared visual contract for Abyss and Content Studio DOM previews. Geometry and editor controls stay local. */
export function templateLayerVisualStyle(layer: SharedLayer, options: { scale?: number; headingFont?: string; bodyFont?: string; fallbackColor?: string; fallbackBackground?: string } = {}): CSSProperties {
  const scale = options.scale ?? 1;
  const hasSurface = layer.type === 'shape' || layer.type === 'cta' || (layer.type === 'text' && (layer.shape === 'outline' || (layer.backgroundOpacity ?? 0) > 0));
  const background = layer.gradient
    ? 'linear-gradient(' + (layer.gradientAngle ?? 90) + 'deg,' + templateLayerBackground(layer, options.fallbackBackground) + ' 0%, ' + (layer.color || options.fallbackColor || '#171717') + ' ' + (layer.gradientSpread ?? 50) + '%, ' + templateLayerBackground(layer, options.fallbackBackground) + ' 100%)'
    : hasSurface ? templateLayerBackground(layer, options.fallbackBackground) : 'transparent';
  const color = alphaColor(layer.color || options.fallbackColor || '#171717', layer.colorOpacity ?? 100);
  const mask = templateLayerFadeMask(layer);
  const family = layer.fontFamily || (layer.fontRole === 'heading' ? options.headingFont : options.bodyFont) || 'Arial';
  return {
    background,
    border: layer.shape === 'outline' ? '2px solid ' + alphaColor(layer.background, layer.backgroundOpacity ?? 100) : undefined,
    borderRadius: templateLayerRadius(layer.shape, 100),
    color,
    fontFamily: family,
    fontSize: Math.max(9, (layer.fontSize ?? 32) * scale),
    fontWeight: layer.fontWeight ?? (layer.fontRole === 'heading' ? 900 : 500),
    fontStyle: layer.fontStyle || 'normal',
    textDecoration: layer.textDecoration || 'none',
    textAlign: (layer.textAlign as CSSProperties['textAlign']) || 'center',
    alignItems: layer.textAlign === 'left' ? 'flex-start' : layer.textAlign === 'right' ? 'flex-end' : 'center',
    justifyContent: layer.verticalAlign === 'top' ? 'flex-start' : layer.verticalAlign === 'bottom' ? 'flex-end' : 'center',
    lineHeight: layer.lineHeight ?? 1.15,
    letterSpacing: (layer.letterSpacing ?? 0) + 'px',
    textTransform: (layer.textTransform as CSSProperties['textTransform']) || 'none',
    maskImage: mask,
    WebkitMaskImage: mask,
    maskComposite: mask === 'none' ? undefined : 'intersect',
    WebkitMaskComposite: mask === 'none' ? undefined : 'source-in',
  };
}
