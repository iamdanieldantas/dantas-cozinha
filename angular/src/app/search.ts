import {Component,computed,inject,signal} from '@angular/core';
import {RouterLink} from '@angular/router';
import {Catalog} from './catalog.service';
import {normal} from './models';
function score(title:string,summary:string,details:string,words:string[]){
 const a=normal(title),b=normal(summary),c=normal(details);if(!words.length)return 1;let total=0;
 for(const word of words){if(a===word)total+=12;else if(a.includes(word))total+=7;else if(b.includes(word))total+=3;else if(c.includes(word))total+=1;else return 0;}return total;
}
@Component({imports:[RouterLink],templateUrl:'./buscar.html'})
export class Search{
 readonly catalog=inject(Catalog);readonly query=signal('');readonly kind=signal('todos');readonly filters=[['todos','Tudo'],['receitas','Receitas'],['aulas','Aulas']];
 readonly matches=computed(()=>{const words=normal(this.query()).split(/\s+/).filter(Boolean);const result:{kind:string;id:string;title:string;description:string;score:number}[]=[];
 if(this.kind()!=='aulas')for(const r of this.catalog.recipes()){const rank=score(r.title,r.description,r.ingredients.map(i=>typeof i==='string'?i:i.name).join(' '),words);if(rank)result.push({kind:'receita',id:r.id,title:r.title,description:r.description,score:rank});}
 if(this.kind()!=='receitas')for(const t of this.catalog.techniques()){const rank=score(t.title,t.summary,[t.category,t.why,t.practice,...t.lesson.flatMap(s=>[s.heading,s.body])].join(' '),words);if(rank)result.push({kind:'aula',id:t.id,title:t.title,description:t.summary,score:rank});}return result.sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title,'pt-BR'));});
}
