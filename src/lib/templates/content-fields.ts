/**
 * Canonical semantic fields shared by Abyss, AI Wizard and Content Studio.
 * IDs are API/document contracts. Labels are presentation only.
 */
export const TEMPLATE_CONTENT_FIELDS = [
  { id: 'hook', label: 'Hook / Headline', description: 'Die zentrale Aussage bzw. Überschrift.', scope: 'canvas', aiOutputKey: 'hook', maxLength: 80 },
  { id: 'eyebrow', label: 'Dachzeile', description: 'Kurze Einordnung oberhalb der Headline.', scope: 'canvas', aiOutputKey: 'eyebrow', maxLength: 40 },
  { id: 'subline', label: 'Unterzeile', description: 'Kurze ergänzende Zeile zur Headline.', scope: 'canvas', aiOutputKey: 'subline', maxLength: 120 },
  { id: 'visual_body', label: 'Motivtext', description: 'Text, der sichtbar innerhalb des Bildmotivs gesetzt wird.', scope: 'canvas', aiOutputKey: 'visual_body', maxLength: 180 },
  { id: 'quote', label: 'Zitat', description: 'Wörtliches Zitat innerhalb des Motivs.', scope: 'canvas', aiOutputKey: 'quote', maxLength: 220 },
  { id: 'attribution', label: 'Zitatgeber', description: 'Name oder Funktion der zitierten Person.', scope: 'canvas', aiOutputKey: 'attribution', maxLength: 80 },
  { id: 'cta', label: 'Call to Action', description: 'Handlungsaufforderung im Motiv oder Beitrag.', scope: 'canvas', aiOutputKey: 'cta', maxLength: 60 },
  { id: 'photo_credit', label: 'Bildnachweis', description: 'Fotograf, Quelle oder Bildnachweis im Motiv.', scope: 'canvas', aiOutputKey: 'photo_credit', maxLength: 100 },
  { id: 'post_caption', label: 'Beitragstext', description: 'Social-Media-Caption außerhalb des Bildmotivs.', scope: 'post', aiOutputKey: 'caption', maxLength: 5000 },
  { id: 'hashtags', label: 'Hashtags', description: 'Plattform-Hashtags; standardmäßig kein Textfeld im Motiv.', scope: 'post', aiOutputKey: 'hashtags', maxLength: 500 },
] as const;

export type TemplateContentFieldId = typeof TEMPLATE_CONTENT_FIELDS[number]['id'];
export type TemplateCanvasFieldId = Extract<(typeof TEMPLATE_CONTENT_FIELDS)[number], { scope: 'canvas' }>['id'];
export type TemplatePostFieldId = Extract<(typeof TEMPLATE_CONTENT_FIELDS)[number], { scope: 'post' }>['id'];
export type TemplateFieldScope = 'canvas' | 'post';

export const TEMPLATE_FIELD_IDS = {
  hook: 'hook',
  eyebrow: 'eyebrow',
  subline: 'subline',
  visualBody: 'visual_body',
  quote: 'quote',
  attribution: 'attribution',
  cta: 'cta',
  photoCredit: 'photo_credit',
  postCaption: 'post_caption',
  hashtags: 'hashtags',
  /** @deprecated Use visualBody or postCaption depending on the context. */
  caption: 'visual_body',
} as const;

export const TEMPLATE_CONTENT_FIELD_LABELS: Record<TemplateContentFieldId, string> =
  Object.fromEntries(TEMPLATE_CONTENT_FIELDS.map(field => [field.id, field.label])) as Record<TemplateContentFieldId, string>;

export const TEMPLATE_CONTENT_FIELD_BY_ID = Object.fromEntries(
  TEMPLATE_CONTENT_FIELDS.map(field => [field.id, field]),
) as Record<TemplateContentFieldId, (typeof TEMPLATE_CONTENT_FIELDS)[number]>;

const LEGACY_FIELD_IDS: Record<string, TemplateContentFieldId> = {
  caption: 'post_caption',
  headline: 'hook',
};

/**
 * Resolve historical field IDs without confusing post copy with canvas text.
 * A layer binding is canvas content; unscoped caption data remains post copy.
 */
export function resolveTemplateFieldId(
  value: unknown,
  options: { scope?: TemplateFieldScope; layerId?: string } = {},
): TemplateContentFieldId | undefined {
  if (typeof value !== 'string') return undefined;
  if (value in TEMPLATE_CONTENT_FIELD_BY_ID) return value as TemplateContentFieldId;

  if (value === 'caption' && options.scope === 'canvas') {
    const layerId = (options.layerId || '').toLowerCase();
    if (layerId.includes('quote')) return 'quote';
    if (layerId.includes('attribution') || layerId.includes('author')) return 'attribution';
    return 'visual_body';
  }

  return LEGACY_FIELD_IDS[value];
}
