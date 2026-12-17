export const TEMPLATE_CONTENT_FIELDS = [
 {id:'hook',label:'Hook / Headline',description:'Die zentrale Aussage bzw. Überschrift.'},
 {id:'subline',label:'Unterzeile',description:'Kurze ergänzende Zeile.'},
 {id:'caption',label:'Caption',description:'Der eigentliche Beitragstext.'},
 {id:'cta',label:'Call to Action',description:'Handlungsaufforderung.'},
 {id:'hashtags',label:'Hashtags',description:'Plattform-Hashtags; kein klassisches Textfeld im Motiv.'},
] as const;
export const TEMPLATE_FIELD_IDS={hook:'hook',subline:'subline',caption:'caption',cta:'cta',hashtags:'hashtags'} as const;
export type TemplateContentFieldId = typeof TEMPLATE_CONTENT_FIELDS[number]['id'];
export const TEMPLATE_CONTENT_FIELD_LABELS:Record<string,string>=Object.fromEntries(TEMPLATE_CONTENT_FIELDS.map(field=>[field.id,field.label]));
