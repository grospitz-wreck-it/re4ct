import { TEMPLATE_CONTENT_FIELD_BY_ID, type TemplateContentFieldId } from '@/lib/templates/content-fields';
import { normalizeTemplateDocument } from '@/lib/templates/document-schema';

export interface RuntimeBrand {
  id?: string;
  primary_color?: string | null;
  secondary_color?: string | null;
  accent_color?: string | null;
  background_color?: string | null;
  heading_font?: string | null;
  body_font?: string | null;
  logo_url?: string | null;
}

function isHex(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
}

/** Convert the canonical Abyss document into the editable Content Studio layer model. */
export function buildTemplateCanvasLayers(
  input: unknown,
  output: Record<string, unknown>,
  brand: RuntimeBrand | null,
): Record<string, unknown>[] {
  const document = normalizeTemplateDocument(input);
  const colors: Record<string, string> = {
    primary: isHex(brand?.primary_color) ? brand!.primary_color! : '#ff2e93',
    secondary: isHex(brand?.secondary_color) ? brand!.secondary_color! : '#ffe500',
    accent: isHex(brand?.accent_color) ? brand!.accent_color! : '#e9167b',
    background: isHex(brand?.background_color) ? brand!.background_color! : '#f7f5f0',
    ink: '#171717',
  };

  return document.layers.flatMap((layer) => {
    if ((layer as { visible?: boolean }).visible === false) return [];
    // The uploaded post photo is already the base image element in the studio.
    if (layer.type === 'image' && layer.imageRole === 'photo') return [];

    const fieldId = layer.fieldKey as TemplateContentFieldId | undefined;
    const field = fieldId ? TEMPLATE_CONTENT_FIELD_BY_ID[fieldId] : undefined;
    const rawValue = field ? output[field.aiOutputKey] : undefined;
    const text = field
      ? (typeof rawValue === 'string' ? rawValue : Array.isArray(rawValue) ? rawValue.join(' ') : '')
      : (typeof layer.text === 'string' ? layer.text : '');

    let type: string = layer.type;
    if (layer.type === 'shape') type = 'cta';
    const imageUrl = typeof layer.imageUrl === 'string' && layer.imageUrl
      ? layer.imageUrl
      : layer.imageRole === 'brand_logo' ? brand?.logo_url || '' : '';
    if (type === 'image' && !imageUrl) return [];

    const color = layer.colorRole ? colors[layer.colorRole] : isHex(layer.color) ? layer.color : '#171717';
    const background = layer.backgroundRole
      ? colors[layer.backgroundRole]
      : layer.type === 'shape' && layer.colorRole
        ? colors[layer.colorRole]
        : isHex(layer.background) ? layer.background : '#171717';
    const fontFamily = layer.fontRole === 'heading'
      ? brand?.heading_font || layer.fontFamily || 'Arial'
      : layer.fontRole === 'body'
        ? brand?.body_font || layer.fontFamily || 'Arial'
        : layer.fontFamily || brand?.body_font || 'Arial';

    return [{
      ...layer,
      id: layer.id,
      type,
      fieldKey: fieldId,
      text,
      x: layer.x,
      y: layer.y,
      width: layer.width,
      height: layer.height,
      rotation: layer.rotation ?? 0,
      zIndex: layer.zIndex ?? 1,
      visible: layer.visible !== false,
      locked: layer.locked ?? false,
      color,
      background: type === 'text' && !layer.backgroundRole && !isHex(layer.background) ? 'transparent' : background,
      fontSize: layer.fontSize ?? 32,
      fontFamily,
      fontWeight: layer.fontWeight ?? 800,
      colorOpacity: typeof layer.colorOpacity === 'number' ? layer.colorOpacity : 100,
      backgroundOpacity: typeof layer.backgroundOpacity === 'number' ? layer.backgroundOpacity : (type === 'text' && !layer.backgroundRole ? 0 : 100),
      emoji: typeof layer.emoji === 'string' ? layer.emoji : '✦',
      ...(type === 'image' ? { imageUrl, text: '' } : {}),
    }];
  });
}
