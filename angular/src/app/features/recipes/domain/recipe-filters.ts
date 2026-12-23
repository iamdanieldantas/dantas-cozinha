import type { Recipe } from './recipe.model.ts';
import type { Classification } from './recipe-learning.ts';
import { normal } from '../../../shared/utils/text.ts';

export interface FilterOption {value:string;label:string}
export interface SearchField {field:"subcategory"|"ingredient"|"technique";label:string;all:string;options:FilterOption[]}
export interface Filters { query: string; category: string; subcategory: string; difficulty: string; time: string; ingredient: string; technique: string }
export const defaultFilters = (): Filters => ({query:'',category:'todas',subcategory:'',difficulty:'',time:'',ingredient:'',technique:''});
export const difficulty = (r: Recipe) => ['medio','media','intermediaria'].includes(normal(r.difficulty)) ? 'intermediario' : normal(r.difficulty)==='avancada'?'avancado':normal(r.difficulty);
export const ingredientNames = (r: Recipe) => r.ingredients.map(i => typeof i==='string'?i:i.name);
export function matchRecipe(r: Recipe, classification: Classification | undefined, f: Filters, favorite: boolean): boolean {
  return (f.category==='todas' || (f.category==='favoritas'?favorite:(classification?.category??r.category)===f.category))
    && (!f.subcategory || classification?.subcategory===f.subcategory)
    && (!f.difficulty || difficulty(r)===f.difficulty)
    && (!f.time || (f.time==='60+'?r.minutes>60:r.minutes<=Number(f.time)))
    && (!f.ingredient || ingredientNames(r).some(i=>normal(i)===normal(f.ingredient)))
    && (!f.technique || !!classification?.lessons.includes(f.technique))
    && normal([r.title,r.description,...ingredientNames(r),classification?.subcategory].join(' ')).includes(normal(f.query));
}
