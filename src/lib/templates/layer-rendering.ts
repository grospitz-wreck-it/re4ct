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
/** Canvas export counterpart to templateLayerVisualStyle; called inside the layer's translated/rotated context. */
export function drawTemplateLayerCanvas(ctx: CanvasRenderingContext2D, layer: SharedLayer, width: number, height: number, pixelRatio = 1) {
  const surface = document.createElement('canvas');
  surface.width = Math.max(1, Math.ceil(width));
  surface.height = Math.max(1, Math.ceil(height));
  const draw = surface.getContext('2d');
  if (!draw) return;
  const shape = layer.shape || 'none';
  const hasSurface = layer.type === 'shape' || layer.type === 'cta' || (layer.type === 'text' && (shape === 'outline' || (layer.backgroundOpacity ?? 0) > 0));
  const base = layer.background || 'transparent';
  const alpha = Math.max(0, Math.min(100, layer.backgroundOpacity ?? 100)) / 100;
  const radius = typeof templateLayerRadius(shape, height) === 'number' ? templateLayerRadius(shape, height) as number : Math.min(height / 2, 24);
  if (hasSurface && shape !== 'outline') {
    draw.fillStyle = layer.gradient
      ? (() => { const angle = (layer.gradientAngle ?? 90) * Math.PI / 180; const dx = Math.cos(angle) * width / 2; const dy = Math.sin(angle) * height / 2; const g = draw.createLinearGradient(-dx, -dy, dx, dy); g.addColorStop(0, base); g.addColorStop(Math.max(0, Math.min(1, (layer.gradientSpread ?? 50) / 100)), layer.color || '#171717'); g.addColorStop(1, base); return g; })()
      : alphaColor(base, layer.backgroundOpacity ?? 100);
    draw.beginPath();
    if (shape === 'flag') { draw.moveTo(0,0); draw.lineTo(width-height*.25,0); draw.lineTo(width,height*.35); draw.lineTo(width-height*.25,height); draw.lineTo(0,height); draw.closePath(); }
    else draw.roundRect(0, 0, width, height, radius);
    draw.fill();
  } else if (hasSurface && shape === 'outline') {
    draw.strokeStyle = alphaColor(base, layer.backgroundOpacity ?? 100);
    draw.lineWidth = Math.max(2, width * .004);
    draw.beginPath(); draw.roundRect(draw.lineWidth/2, draw.lineWidth/2, width-draw.lineWidth, height-draw.lineWidth, radius); draw.stroke();
  }
  if (layer.type === 'text' || layer.type === 'cta') {
    draw.fillStyle = alphaColor(layer.color || '#171717', layer.colorOpacity ?? 100);
    draw.font = (layer.fontStyle === 'italic' ? 'italic ' : '') + (layer.fontWeight ?? (layer.fontRole === 'heading' ? 900 : 500)) + ' ' + Math.max(9, (layer.fontSize ?? 32) * pixelRatio) + 'px "' + (layer.fontFamily || 'Arial') + '"';
    draw.textAlign = (layer.textAlign as CanvasTextAlign) || 'center';
    draw.textBaseline = layer.verticalAlign === 'top' ? 'top' : layer.verticalAlign === 'bottom' ? 'bottom' : 'middle';
    const x = draw.textAlign === 'left' ? 0 : draw.textAlign === 'right' ? width : width/2;
    const y = draw.textBaseline === 'top' ? 0 : draw.textBaseline === 'bottom' ? height : height/2;
    draw.fillText((layer as SharedLayer & {text?:string}).text || '', x, y, width * .94);
  }
  const edges = layer.fadeEdges || [];
  if (edges.length) {
    draw.globalCompositeOperation = 'destination-in';
    const strength = 1 - Math.max(0, Math.min(100, layer.fadeStrength ?? 70)) / 100;
    const span = Math.max(1, Math.min(49, layer.fadeWidth ?? 12)) / 100;
    const masks: CanvasGradient[] = [];
    if (edges.includes('left')) { const g=draw.createLinearGradient(0,0,width,0); g.addColorStop(0,'rgba(0,0,0,'+strength+')');g.addColorStop(span,'black');g.addColorStop(1,'black');masks.push(g); }
    if (edges.includes('right')) { const g=draw.createLinearGradient(width,0,0,0); g.addColorStop(0,'rgba(0,0,0,'+strength+')');g.addColorStop(span,'black');g.addColorStop(1,'black');masks.push(g); }
    if (edges.includes('top')) { const g=draw.createLinearGradient(0,0,0,height); g.addColorStop(0,'rgba(0,0,0,'+strength+')');g.addColorStop(span,'black');g.addColorStop(1,'black');masks.push(g); }
    if (edges.includes('bottom')) { const g=draw.createLinearGradient(0,height,0,0); g.addColorStop(0,'rgba(0,0,0,'+strength+')');g.addColorStop(span,'black');g.addColorStop(1,'black');masks.push(g); }
    for (const mask of masks) { draw.fillStyle=mask;draw.fillRect(0,0,width,height); }
    draw.globalCompositeOperation = 'source-over';
  }
  ctx.drawImage(surface, -width/2, -height/2, width, height);
}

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
