export interface Ingredient { quantity: number; unit: string; name: string; group?: string }
export interface Recipe {
  id: string; title: string; category: string; description: string; minutes: number; minutesLabel?: string;
  difficulty: string; servings: number; servingsLabel?: string; image: string; imageCredit?: string;
  imageSourceUrl?: string; imageLicenseUrl?: string; emoji?: string; ingredients: (Ingredient|string)[];
  steps: string[]; tip: string; source: string; sourceName?: string; sourceUrl?: string; createdAt: string;
  curationStatus?: string; verifiedTestClaim?: string; recipeVersion?: string;
}
export interface Family { term: string; definition: string; children?: {name: string; detail: string}[] }
export interface Block { type: string; title?: string; text?: string; src?: string; alt?: string; caption?: string; credit?: string; items?: (string|Family)[] }
export interface Lesson { id: string; title: string; category: string; summary: string; why: string; practice: string; lesson: {heading: string; body: string; blocks?: Block[]}[]; contentBlocks?: Block[]; mistakes?: string[]; deepDive?: string; sourceUrl?: string; sourceName?: string }
export interface Workshop {id:string; name:string; neighborhood:string; address:string; description:string; tag:string; url:string; instagram?:string; eventDate?:string|null; verifiedAt:string}
export interface Video {id:string; title:string; topic:string; description:string; url:string; platform:string; verifiedAt:string}
export interface Discovery {id:string; title:string; category:string; description:string; mainIngredients:string[]; author:string; sourceName:string; sourceUrl:string; verifiedAt:string; createdAt:string}
export interface PersonalState {favorites:string[]; notes:Record<string,string>; planner:Record<string,string>; shoppingChecked:Record<string,boolean>; completedLessons:string[]}
export const categoryName: Record<string,string> = {entrada:'Entrada',principal:'Prato principal',sobremesa:'Sobremesa'};
export const normal = (v:unknown) => String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
export const slug = (s:string) => normal(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const quantity = (n:number) => Number(n.toFixed(2)).toLocaleString('pt-BR',{maximumFractionDigits:2});
export const external = (s?:string) => {try {const u=new URL(s??''); return ['http:','https:'].includes(u.protocol)?u.href:'#';} catch {return '#';}};
export const formatDate = (s:string) => s?new Date(s+'T12:00:00Z').toLocaleDateString('pt-BR',{timeZone:'UTC'}):'data não informada';
export const paragraphs = (s?:string) => (s??'').split(/\n\s*\n/).filter(Boolean);

export function schoolRoute(category:string){return category==='modulos'?'/tecnicas':category==='todas'?'/tecnicas/todas':'/tecnicas/modulo/'+slug(category);}
