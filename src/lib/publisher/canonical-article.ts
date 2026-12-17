/**
 * re4ct Canonical Article Model.
 * External partner schemas are normalized here; downstream features must not
 * depend on RSS/Atom/NewsML/partner-specific field names.
 */
export type CanonicalImage = {
  url: string;
  mimeType: string | null;
  alt: string | null;
  caption: string | null;
  photographer: string | null;
  creditLine: string | null;
  copyright: string | null;
  rightsUsageTerms: string | null;
  width: number | null;
  height: number | null;
};
export type CanonicalArticle = {
  schemaVersion: '1.0';
  headline: string | null;
  subheadline: string | null;
  teaser: string | null;
  body: string | null;
  author: string | null;
  publisher: string | null;
  source: string | null;
  canonicalUrl: string | null;
  publishedAt: string | null;
  updatedAt: string | null;
  language: string | null;
  section: string | null;
  keywords: string[];
  sections: Array<{ heading: string; text: string }>;
  sourceReferences: Array<{ title: string; url: string }>;
  revisionId: string | null;
  permanentUrl: string | null;
  license: string | null;
  images: CanonicalImage[];
  rights: { copyright: string | null; usageTerms: string | null; attributionRequired: boolean | null };
};
export type PublisherSourceFormat = 'auto'|'schema_org'|'rss'|'atom'|'newsml_g2'|'nitf'|'custom_json'|'html';
export type PublisherFieldMap = Partial<Record<keyof Omit<CanonicalArticle,'schemaVersion'|'images'|'rights'>, string|string[]>> & {
  images?: string|string[];
  imageUrl?: string|string[];
  imageAlt?: string|string[];
  imageCaption?: string|string[];
  imagePhotographer?: string|string[];
  imageCreditLine?: string|string[];
  imageCopyright?: string|string[];
  imageRightsUsageTerms?: string|string[];
  copyright?: string|string[];
  rightsUsageTerms?: string|string[];
  attributionRequired?: string|string[];
};
const DEFAULT_PATHS: PublisherFieldMap = {
  headline:['headline','title','name','item.title','article.title','newsItem.headline','headLine'],
  subheadline:['subheadline','subtitle','alternativeHeadline','article.subtitle','newsItem.subHeadline'],
  teaser:['teaser','summary','description','standfirst','abstract','item.description','article.description'],
  body:['articleBody','body','content:encoded','content','text','fullText','article.body','newsItem.content'],
  author:['author.name','author','byline','creator','dc:creator','item.author','newsItem.creator'],
  publisher:['publisher.name','publisher','source.organization','provider.name'],
  source:['source.name','source','infoSource.name','provider','origin'],
  canonicalUrl:['url','mainEntityOfPage','canonicalUrl','link','item.link','guid'],
  publishedAt:['datePublished','dateCreated','published','pubDate','publishedAt','updated','item.pubDate'],
  updatedAt:['dateModified','updatedAt','modified','lastModified'],
  language:['inLanguage','language','xml:lang','lang'],
  section:['articleSection','section','category','item.category'],
  keywords:['keywords','tags','subject','dc:subject'],
  images:['image','images','thumbnail','enclosure','associatedMedia','media:content','item.image'],
  imageUrl:['url','contentUrl','src','href'],
  imageAlt:['alt','name','alternateName'],
  imageCaption:['caption','description','legend'],
  imagePhotographer:['creator','photographer','byline','artist'],
  imageCreditLine:['creditText','creditLine','credit'],
  imageCopyright:['copyrightNotice','copyright','rights'],
  imageRightsUsageTerms:['acquireLicensePage','usageTerms','rightsUsageTerms','license'],
  copyright:['copyrightNotice','copyright','rights'],
  rightsUsageTerms:['usageTerms','rightsUsageTerms','license'],
  attributionRequired:['attributionRequired','creditRequired']
};
const text = (value: unknown): string|null => {
  if(typeof value==='string') return value.trim()||null;
  if(typeof value==='number') return String(value);
  if(Array.isArray(value)) return value.map(text).filter(Boolean).join(', ')||null;
  if(value&&typeof value==='object') {
    const v=value as Record<string,unknown>;
    return text(v.name??v['#text']??v.value??v['@value']??v['@id']);
  }
  return null;
};
function pathValue(root: unknown, path: string): unknown {
  const parts=path.replace(/\[(\d+)\]/g,'.$1').split('.').filter(Boolean);
  let current: unknown=root;
  for(const part of parts){
    if(Array.isArray(current)){const index=Number(part);current=Number.isInteger(index)?current[index]:current.map(item=>(item as Record<string,unknown>)?.[part]);}
    else if(current&&typeof current==='object') current=(current as Record<string,unknown>)[part];
    else return undefined;
  }
  return current;
}
function pick(root:unknown, key:string, mapping:PublisherFieldMap):unknown {
  const configured=mapping[key as keyof PublisherFieldMap];
  const paths=configured===undefined?DEFAULT_PATHS[key as keyof PublisherFieldMap]:configured;
  for(const path of (Array.isArray(paths)?paths:paths?[paths]:[])){
    const value=pathValue(root,path);
    if(value!==undefined&&value!==null&&value!=='') return value;
  }
  return undefined;
}
function list(value:unknown):unknown[]{return Array.isArray(value)?value:value==null?[]:[value];}
function numberOrNull(value:unknown):number|null {const n=Number(value);return Number.isFinite(n)&&n>0?n:null;}
export function normalizePartnerArticle(raw:unknown,mapping:PublisherFieldMap={}):CanonicalArticle {
  const imageValues=list(pick(raw,'images',mapping));
  const images:CanonicalImage[]=imageValues.map((entry)=>{
    const candidate=entry&&typeof entry==='object'?entry:{url:entry};
    const configuredUrl=mapping.imageUrl===undefined?DEFAULT_PATHS.imageUrl:mapping.imageUrl;
    const urlPaths=(Array.isArray(configuredUrl)?configuredUrl:configuredUrl?[configuredUrl]:[]).filter((path):path is string=>typeof path==='string');
    const mappedUrl=urlPaths.map(path=>pathValue(candidate,path)).find(value=>value!==undefined&&value!==null&&value!=='');
    const url=text(mappedUrl??(candidate as Record<string,unknown>).url??(candidate as Record<string,unknown>).contentUrl??(candidate as Record<string,unknown>).src??(candidate as Record<string,unknown>).href);
    if(!url)return null;
    const get=(key:string)=>{const configured=mapping[key as keyof PublisherFieldMap];const paths=configured===undefined?DEFAULT_PATHS[key as keyof PublisherFieldMap]:configured;for(const path of (Array.isArray(paths)?paths:paths?[paths]:[])){const value=pathValue(candidate,path);if(value!==undefined&&value!==null&&value!=='')return text(value);}return null;};
    return {
      url,
      mimeType:text((candidate as Record<string,unknown>).encodingFormat??(candidate as Record<string,unknown>).type),
      alt:get('imageAlt'),
      caption:get('imageCaption'),
      photographer:get('imagePhotographer'),
      creditLine:get('imageCreditLine'),
      copyright:get('imageCopyright'),
      rightsUsageTerms:get('imageRightsUsageTerms'),
      width:numberOrNull((candidate as Record<string,unknown>).width),
      height:numberOrNull((candidate as Record<string,unknown>).height)
    };
  }).filter((image):image is CanonicalImage=>image!==null);
  const keywords=list(pick(raw,'keywords',mapping)).map(text).filter((v):v is string=>Boolean(v));
  const rightsCopyright=text(pick(raw,'copyright',mapping));
  const rightsTerms=text(pick(raw,'rightsUsageTerms',mapping));
  const attribution=text(pick(raw,'attributionRequired',mapping));
  return {
    schemaVersion:'1.0',
    headline:text(pick(raw,'headline',mapping)),
    subheadline:text(pick(raw,'subheadline',mapping)),
    teaser:text(pick(raw,'teaser',mapping)),
    body:text(pick(raw,'body',mapping)),
    author:text(pick(raw,'author',mapping)),
    publisher:text(pick(raw,'publisher',mapping)),
    source:text(pick(raw,'source',mapping)),
    canonicalUrl:text(pick(raw,'canonicalUrl',mapping)),
    publishedAt:text(pick(raw,'publishedAt',mapping)),
    updatedAt:text(pick(raw,'updatedAt',mapping)),
    language:text(pick(raw,'language',mapping)),
    section:text(pick(raw,'section',mapping)),
    keywords,
    sections: [],
    sourceReferences: [],
    revisionId: null,
    permanentUrl: null,
    license: null,
    images,
    rights:{copyright:rightsCopyright,usageTerms:rightsTerms,attributionRequired:attribution===null?null:/^(true|yes|1|required)$/i.test(attribution)}
  };
}
export const CANONICAL_ARTICLE_FIELDS = [
  'headline','subheadline','teaser','body','author','publisher','source','canonicalUrl',
  'publishedAt','updatedAt','language','section','keywords','sections','sourceReferences','revisionId','permanentUrl','license','images','rights'
] as const;
