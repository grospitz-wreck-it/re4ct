import type { TemplateDocument, TemplateFormat, TemplatePlatform, TemplateSafeArea } from '@/lib/templates/document-schema';

export const DEFAULT_PLATFORM_SAFE_ZONES: Record<TemplateFormat, Record<TemplatePlatform, Required<TemplateSafeArea>>> = {
  portrait: { instagram: { top: 5, right: 5, bottom: 5, left: 5 }, facebook: { top: 5, right: 5, bottom: 5, left: 5 }, linkedin: { top: 5, right: 5, bottom: 5, left: 5 } },
  square: { instagram: { top: 5, right: 5, bottom: 5, left: 5 }, facebook: { top: 5, right: 5, bottom: 5, left: 5 }, linkedin: { top: 5, right: 5, bottom: 5, left: 5 } },
  landscape: { instagram: { top: 5, right: 5, bottom: 5, left: 5 }, facebook: { top: 5, right: 5, bottom: 5, left: 5 }, linkedin: { top: 5, right: 5, bottom: 5, left: 5 } },
  story: {
    instagram: { top: 14, right: 6, bottom: 20, left: 6 },
    facebook: { top: 14, right: 6, bottom: 20, left: 6 },
    linkedin: { top: 8, right: 6, bottom: 8, left: 6 },
  },
};

export function getPlatformSafeZone(document: unknown, format: TemplateFormat, platform: TemplatePlatform): Required<TemplateSafeArea> {
  const doc = document as Partial<TemplateDocument> | null;
  const custom = doc?.platformSafeZones?.[format]?.[platform];
  const defaults = DEFAULT_PLATFORM_SAFE_ZONES[format][platform];
  return { top: custom?.top ?? defaults.top, right: custom?.right ?? defaults.right, bottom: custom?.bottom ?? defaults.bottom, left: custom?.left ?? defaults.left };
}
