import { Injectable, signal } from '@angular/core';
import { PersonalState, Recipe, Lesson, quantity } from './models';
const STORAGE='dantas-cozinha-v1';
const METRICS='dantas-cozinha-local-metrics-v1', CONSENT='dantas-cozinha-local-metrics-consent';
const clean=():PersonalState=>({favorites:[],notes:{},planner:{},shoppingChecked:{},completedLessons:[]});
const strings=(x:unknown):string[]=>Array.isArray(x)?x.filter((v):v is string=>typeof v==='string'):[];
function record<T extends string|boolean>(x:unknown,type:'string'|'boolean'):Record<string,T>{
  if(!x||typeof x!=='object'||Array.isArray(x))return {};
  return Object.fromEntries(Object.entries(x).filter(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&typeof v===type)) as Record<string,T>;
}
function normalize(x:unknown):PersonalState {
  if(!x||typeof x!=='object')return clean();
  const v=x as Partial<PersonalState>;
  return {favorites:strings(v.favorites),completedLessons:strings(v.completedLessons),notes:record<string>(v.notes,'string'),planner:record<string>(v.planner,'string'),shoppingChecked:record<boolean>(v.shoppingChecked,'boolean')};
}
function read():PersonalState{try{return normalize(JSON.parse(localStorage.getItem(STORAGE)||'null'));}catch{return clean();}}
export const days=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
export const meals=[['almoco','Almoço'],['jantar','Jantar']] as const;
@Injectable({providedIn:'root'})
export class Personal {
  readonly state=signal(read());
  readonly toast=signal('');
  readonly consent=signal(this.readConsent());
  readonly metricStatus=signal('');
  readonly recipeFilter=signal('todas');
  private timeout?:ReturnType<typeof setTimeout>;
  notify(message:string){this.toast.set(message);clearTimeout(this.timeout);this.timeout=setTimeout(()=>this.toast.set(''),2700);}
  update(next:PersonalState){this.state.set(next);try{localStorage.setItem(STORAGE,JSON.stringify(next));}catch{this.notify('Não foi possível salvar neste navegador.');}}
  isFav(id:string){return this.state().favorites.includes(id);}
  favorite(id:string){const s=this.state();const saved=this.isFav(id);this.update({...s,favorites:saved?s.favorites.filter(x=>x!==id):[...s.favorites,id]});this.notify(saved?'Removido dos favoritos.':'Receita salva nos favoritos!');}
  note(id:string,text:string){const s=this.state();this.update({...s,notes:{...s.notes,[id]:text.slice(0,5000)}});}
  complete(id:string){const s=this.state();this.update({...s,completedLessons:s.completedLessons.includes(id)?s.completedLessons.filter(x=>x!==id):[...s.completedLessons,id]});}
  slot(key:string,id:string){const s=this.state();const planner={...s.planner};if(id)planner[key]=id;else delete planner[key];this.update({...s,planner,shoppingChecked:{}});}
  quickAdd(recipe:Recipe){if(!recipe.ingredients.length){this.notify('Esta receita não tem quantidades cadastradas.');return;}for(let i=0;i<7;i++)for(const [code] of meals){const key=i+'-'+code;if(!this.state().planner[key]){this.slot(key,recipe.id);this.notify('Adicionado ao cardápio: '+days[i]+'.');return;}}this.notify('O cardápio está completo; altere um dia para adicionar.');}
  check(key:string,checked:boolean){const s=this.state();this.update({...s,shoppingChecked:{...s.shoppingChecked,[key]:checked}});}
  resetPlan(){this.update({...this.state(),planner:{},shoppingChecked:{}});this.notify('Cardápio limpo.');}
  grocery(recipes:Recipe[]){const sums=new Map<string,{key:string;name:string;unit:string;quantity:number}>();for(const id of Object.values(this.state().planner)){const recipe=recipes.find(r=>r.id===id);for(const i of recipe?.ingredients??[]){if(typeof i==='string')continue;const key=i.name.toLocaleLowerCase('pt-BR')+'|'+i.unit.toLocaleLowerCase('pt-BR');const item=sums.get(key)??{key,name:i.name,unit:i.unit,quantity:0};item.quantity+=Number(i.quantity)||0;sums.set(key,item);}}return [...sums.values()].sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));}
  download(name:string,text:string,type:string){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
  async copy(recipes:Recipe[]){const items=this.grocery(recipes);if(!items.length){this.notify('Escolha receitas primeiro.');return;}const text='DANTAS COZINHA — LISTA DE COMPRAS\n\n'+items.map(i=>`[${this.state().shoppingChecked[i.key]?'x':' '}] ${quantity(i.quantity)} ${i.unit} de ${i.name}`).join('\n')+'\n';try{await navigator.clipboard.writeText(text);this.notify('Lista copiada!');}catch{this.download('lista-de-compras.txt',text,'text/plain');this.notify('Lista salva como arquivo.');}}
  backup(){this.download('dantas-cozinha-backup.json',JSON.stringify({app:'dantas-cozinha',version:1,exportedAt:new Date().toISOString(),data:this.state()},null,2),'application/json');}
  async restore(file:File|undefined,recipes:Recipe[],lessons:Lesson[]){if(!file)return;try{if(file.size>1_000_000)throw Error('Arquivo muito grande.');const p=JSON.parse(await file.text());if(p.app!=='dantas-cozinha'||!p.data||typeof p.data!=='object'||Array.isArray(p.data))throw Error('Formato incompatível.');const s=normalize(p.data);this.update({...s,favorites:s.favorites.filter(id=>recipes.some(r=>r.id===id)),completedLessons:s.completedLessons.filter(id=>lessons.some(t=>t.id===id)),planner:Object.fromEntries(Object.entries(s.planner).filter(([k,id])=>/^[0-6]-(almoco|jantar)$/.test(k)&&recipes.some(r=>r.id===id)))});this.notify('Backup importado com sucesso!');}catch(e){this.notify('Não foi possível importar: '+(e instanceof Error?e.message:'Erro desconhecido'))}}
  private readConsent(){try{return localStorage.getItem(CONSENT)==='yes';}catch{return false;}}
  setConsent(yes:boolean){try{if(yes)localStorage.setItem(CONSENT,'yes');else{localStorage.removeItem(CONSENT);localStorage.removeItem(METRICS);}this.consent.set(yes);this.metricStatus.set(yes?'Métricas locais ativadas.':'Métricas desativadas e apagadas.');}catch{this.metricStatus.set('Não foi possível salvar a preferência.');}}
  clearMetrics(){try{localStorage.removeItem(METRICS);this.metricStatus.set('Métricas apagadas.');}catch{this.metricStatus.set('Não foi possível apagar.');}}
  metric(kind:string){if(!this.consent())return;try{const old=JSON.parse(localStorage.getItem(METRICS)||'{}');const count=Number.isSafeInteger(old[kind])?old[kind]:0;localStorage.setItem(METRICS,JSON.stringify({...old,[kind]:Math.min(count+1,1000000)}));}catch{}}
}
