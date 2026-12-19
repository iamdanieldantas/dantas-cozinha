import { Injectable, computed, signal } from '@angular/core';
import { Discovery, Lesson, Recipe, Video, Workshop } from './models';

@Injectable({providedIn:'root'})
export class Catalog {
  private requests = new Map<string,Promise<void>>();
  readonly recipes = signal<Recipe[]>([]);
  readonly techniques = signal<Lesson[]>([]);
  readonly workshops = signal<Workshop[]>([]);
  readonly videos = signal<Video[]>([]);
  readonly discoveries = signal<Discovery[]>([]);
  readonly generatedAt = signal('');
  readonly modules = computed(() => {
    const groups = new Map<string,Lesson[]>();
    for(const lesson of this.techniques()){if(!groups.has(lesson.category))groups.set(lesson.category,[]);groups.get(lesson.category)!.push(lesson);}
    return [...groups].map(([category,lessons])=>({category,lessons}));
  });
  async load(domain:'recipes'|'school'|'discovery'|'site'|'curation'):Promise<void>{
    const previous=this.requests.get(domain); if(previous)return previous;
    const task=(async()=>{
      const response=await fetch(new URL('data/'+domain+'.json',document.baseURI));
      if(!response.ok)throw new Error('Não foi possível carregar '+domain);
      switch(domain){
        case 'recipes':{const data=await response.json() as {recipes:Recipe[]};this.recipes.set([...data.recipes].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));break;}
        case 'school':{const data=await response.json() as {techniques:Lesson[]};this.techniques.set(data.techniques);break;}
        case 'discovery':{const data=await response.json() as {workshops:Workshop[],videos:Video[]};this.workshops.set(data.workshops);this.videos.set(data.videos);break;}
        case 'site':{const data=await response.json() as {generatedAt:string};this.generatedAt.set(data.generatedAt);break;}
        case 'curation':{const data=await response.json() as {curatedDiscoveries:Discovery[]};this.discoveries.set(data.curatedDiscoveries);break;}
      }
    })();
    this.requests.set(domain,task);
    try{await task;}catch(error){this.requests.delete(domain);throw error;}
  }
}
