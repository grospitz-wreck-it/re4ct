import {
  resolveTemplateFieldId,
  type TemplateCanvasFieldId,
  type TemplateContentFieldId,
} from '@/lib/templates/content-fields';

export const TEMPLATE_DOCUMENT_SCHEMA_VERSION = 1 as const;

export const TEMPLATE_FORMAT_DIMENSIONS = {
  portrait: { width: 1080, height: 1350 },
  square: { width: 1080, height: 1080 },
  landscape: { width: 1920, height: 1080 },
  story: { width: 1080, height: 1920 },
} as const;

export type TemplateFormat = keyof typeof TEMPLATE_FORMAT_DIMENSIONS;
export type TemplateColorRole = 'primary' | 'secondary' | 'accent' | 'background' | 'ink';
export type TemplateFontRole = 'heading' | 'body';
export type TemplateImageRole = 'brand_logo' | 'photo' | 'decorative';
export type TemplatePlatform = 'instagram' | 'facebook' | 'linkedin';
export interface TemplatePaletteColor { id: string; name: string; color: string }

export interface TemplateBrandRoles {
  colors?: Partial<Record<TemplateColorRole, string>>;
  fonts?: Partial<Record<TemplateFontRole, string>>;
  logoUrl?: string | null;
}

export type TemplateLayerAnchor = 'top-left'|'top'|'top-right'|'left'|'center'|'right'|'bottom-left'|'bottom'|'bottom-right';
export interface TemplateLayerAdaptation {anchor?:TemplateLayerAnchor;scaleMode?:'uniform'|'stretch'|'none';minFontSize?:number;maxFontSize?:number;maxLines?:number}
export interface TemplateSafeArea {top?:number;right?:number;bottom?:number;left?:number}
export interface TemplateFormatOverride {safeArea?:TemplateSafeArea;layers?:Record<string,Partial<TemplateDocumentLayer>>}

export interface TemplateDocumentLayer {
  id: string;
  type: 'text' | 'shape' | 'image' | 'sticker' | 'cta' | 'pixelate';
  name?: string;
  fieldKey?: TemplateCanvasFieldId;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  zIndex?: number;
  visible?: boolean;
  locked?: boolean;
  text?: string;
  fontSize?: number;
  fontWeight?: number;
  fontRole?: TemplateFontRole;
  fontFamily?: string;
  textAlign?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'center' | 'bottom';
  lineHeight?: number;
  letterSpacing?: number;
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  colorPaletteId?: string;
  backgroundPaletteId?: string;
  color?: string;
  background?: string;
  colorRole?: TemplateColorRole;
  backgroundRole?: TemplateColorRole;
  imageRole?: TemplateImageRole;
  imageUrl?: string;
  altText?: string;
  focalPoint?: { x: number; y: number };
  adaptation?: TemplateLayerAdaptation;
  groupId?: string;
  groupRole?: 'container' | 'content';
  groupLayout?: { x: number; y: number; width: number; height: number; fontScale: number };
  [extension: string]: unknown;
}

/** Canonical template contract shared by the template and content editors. */
export interface TemplateDocument {
  schemaVersion: typeof TEMPLATE_DOCUMENT_SCHEMA_VERSION;
  /** Canonical x/y coordinates are layer centers; legacy Abyss top-left documents are migrated on read. */
  coordinateSpace: 'center';
  version: number;
  format: TemplateFormat;
  canvas: { width: number; height: number };
  content: Partial<Record<TemplateContentFieldId, string | string[]>>;
  layers: TemplateDocumentLayer[];
  brand: TemplateBrandRoles;
  palette?: TemplatePaletteColor[];
  platformSafeZones?: Partial<Record<TemplateFormat, Partial<Record<TemplatePlatform, TemplateSafeArea>>>>;
  safeArea?: Partial<Record<TemplateFormat, TemplateSafeArea>>;
  formatOverrides?: Partial<Record<TemplateFormat, TemplateFormatOverride>>;
  extensions?: Record<string, unknown>;
}

export interface TemplateDocumentValidation {
  valid: boolean;
  errors: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function detectFormat(width: number, height: number, requested?: unknown): TemplateFormat {
  if (requested === 'portrait' || requested === 'square' || requested === 'landscape' || requested === 'story') return requested;
  if (width === 1920 && height === 1080) return 'landscape';
  if (width === 1080 && height === 1080) return 'square';
  if (width === 1080 && height === 1920) return 'story';
  return 'portrait';
}

function normalizeLayer(value: unknown): TemplateDocumentLayer | null {
  if (!isRecord(value) || typeof value.id !== 'string') return null;
  if (!['text', 'shape', 'image', 'sticker', 'cta', 'pixelate'].includes(String(value.type))) return null;

  const legacyLayerField: Record<string, string> = {
    headline: 'hook',
    title: 'hook',
    eyebrow: 'eyebrow',
    subline: 'subline',
    quote: 'quote',
    attribution: 'attribution',
    cta: 'cta',
    credit: 'photo_credit',
    'photo-credit': 'photo_credit',
  };
  const rawFieldKey = value.fieldKey ?? (value.type === 'text' ? legacyLayerField[value.id] : undefined);
  const fieldKey = resolveTemplateFieldId(rawFieldKey, { scope: 'canvas', layerId: value.id });
  const { fieldKey: _legacyFieldKey, ...rest } = value;
  return {
    ...rest,
    id: value.id,
    type: value.type as TemplateDocumentLayer['type'],
    x: finiteNumber(value.x, 0),
    y: finiteNumber(value.y, 0),
    width: finiteNumber(value.width, 0),
    height: finiteNumber(value.height, 0),
    ...(fieldKey && fieldKey !== 'post_caption' && fieldKey !== 'hashtags' ? { fieldKey } : {}),
    ...(typeof value.groupId === 'string' ? { groupId: value.groupId } : {}),
    ...(isRecord(value.groupLayout) ? { groupLayout: { x: finiteNumber(value.groupLayout.x, 0), y: finiteNumber(value.groupLayout.y, 0), width: finiteNumber(value.groupLayout.width, 0), height: finiteNumber(value.groupLayout.height, 0), fontScale: finiteNumber(value.groupLayout.fontScale, 1) } } : {}),
  } as TemplateDocumentLayer;
}

/**
 * Normalize current Abyss v1 and legacy Content Studio documents for runtime
 * use. Unknown root properties are retained under extensions.
 */
export function normalizeTemplateDocument(
  input: unknown,
  fallbackFormat: TemplateFormat = 'portrait',
): TemplateDocument {
  const source = isRecord(input) ? input : {};
  const legacyCanvas = isRecord(source.canvas) ? source.canvas : {};
  const width = finiteNumber(legacyCanvas.width ?? source.width, TEMPLATE_FORMAT_DIMENSIONS[fallbackFormat].width);
  const height = finiteNumber(legacyCanvas.height ?? source.height, TEMPLATE_FORMAT_DIMENSIONS[fallbackFormat].height);
  const format = detectFormat(width, height, source.format);
  const rawLayers = Array.isArray(source.layers) ? source.layers : [];
  const contentSource = isRecord(source.content) ? source.content : {};
  const content: Partial<Record<TemplateContentFieldId, string | string[]>> = {};

  for (const [key, value] of Object.entries(contentSource)) {
    const fieldId = resolveTemplateFieldId(key, { scope: 'post' });
    if (fieldId && (typeof value === 'string' || (Array.isArray(value) && value.every(item => typeof item === 'string')))) {
      content[fieldId] = value as string | string[];
    }
  }

  const knownRootKeys = new Set(['schemaVersion', 'coordinateSpace', 'version', 'format', 'canvas', 'width', 'height', 'content', 'layers', 'brand', 'palette', 'platformSafeZones', 'safeArea', 'formatOverrides', 'extensions']);
  const extensions = {
    ...(isRecord(source.extensions) ? source.extensions : {}),
    ...Object.fromEntries(Object.entries(source).filter(([key]) => !knownRootKeys.has(key))),
  };

  const palette = Array.isArray(source.palette) ? source.palette.filter(isRecord).filter(item => typeof item.id === 'string' && typeof item.name === 'string' && typeof item.color === 'string' && /^#[0-9a-f]{6}$/i.test(item.color)).map(item => ({ id: item.id as string, name: item.name as string, color: item.color as string })) : [];
  const platformSafeZones = isRecord(source.platformSafeZones) ? source.platformSafeZones as TemplateDocument['platformSafeZones'] : undefined;
  const sourceCoordinateSpace = source.coordinateSpace === 'center' ? 'center' : 'top-left';
  const normalizedLayers = rawLayers.map(normalizeLayer).filter((layer): layer is TemplateDocumentLayer => layer !== null).map(layer => sourceCoordinateSpace === 'center' ? layer : { ...layer, x: layer.x + layer.width / 2, y: layer.y + layer.height / 2 });

  return {
    schemaVersion: TEMPLATE_DOCUMENT_SCHEMA_VERSION,
    coordinateSpace: 'center',
    version: Math.max(1, Math.floor(finiteNumber(source.version, 1))),
    format,
    canvas: { width, height },
    content,
    layers: normalizedLayers,
    brand: isRecord(source.brand) ? source.brand as TemplateBrandRoles : {},
    ...(palette.length ? { palette } : {}),
    ...(platformSafeZones ? { platformSafeZones } : {}),
    ...(isRecord(source.safeArea) ? { safeArea: source.safeArea as TemplateDocument['safeArea'] } : {}),
    ...(isRecord(source.formatOverrides) ? { formatOverrides: source.formatOverrides as TemplateDocument['formatOverrides'] } : {}),
    ...(Object.keys(extensions).length ? { extensions } : {}),
  };
}

export function createTemplateDocument(format: TemplateFormat = 'portrait'): TemplateDocument {
  return {
    schemaVersion: TEMPLATE_DOCUMENT_SCHEMA_VERSION,
    coordinateSpace: 'center',
    version: 1,
    format,
    canvas: { ...TEMPLATE_FORMAT_DIMENSIONS[format] },
    content: {},
    layers: [],
    brand: {},
  };
}

export function validateTemplateDocument(document: TemplateDocument): TemplateDocumentValidation {
  const errors: string[] = [];
  if (document.schemaVersion !== TEMPLATE_DOCUMENT_SCHEMA_VERSION) errors.push('Nicht unterstützte Dokument-Schemaversion.');
  if (!Number.isFinite(document.canvas.width) || document.canvas.width <= 0) errors.push('Canvas-Breite muss größer als 0 sein.');
  if (!Number.isFinite(document.canvas.height) || document.canvas.height <= 0) errors.push('Canvas-Höhe muss größer als 0 sein.');

  const ids = new Set<string>();
  for (const layer of document.layers) {
    if (!layer.id.trim()) errors.push('Jede Ebene benötigt eine ID.');
    else if (ids.has(layer.id)) errors.push(`Ebenen-ID „${layer.id}“ ist doppelt vorhanden.`);
    ids.add(layer.id);
    for (const key of ['x', 'y', 'width', 'height'] as const) {
      if (!Number.isFinite(layer[key])) errors.push(`Ebene „${layer.id}“ hat einen ungültigen Wert für ${key}.`);
    }
    if (layer.fieldKey && !['hook', 'eyebrow', 'subline', 'visual_body', 'quote', 'attribution', 'cta', 'photo_credit'].includes(layer.fieldKey)) {
      errors.push(`Ebene „${layer.id}“ verweist auf ein Feld, das nicht zum Canvas gehört.`);
    }
  }

  return { valid: errors.length === 0, errors };
}
