import {Component,DestroyRef,computed,inject,signal} from '@angular/core';
import { ActivatedRoute,RouterLink } from '@angular/router';
import { Meta,Title } from '@angular/platform-browser';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Catalog } from './catalog.service';
import { Personal } from './personal.service';
import { RecipeCard } from './recipe-card';
import { categoryName,external,quantity,Ingredient } from './models';
@Component({imports:[RouterLink,RecipeCard],templateUrl:'./receita.html'})
export class RecipeDetail{
 readonly catalog=inject(Catalog);readonly personal=inject(Personal);readonly route=inject(ActivatedRoute);readonly title=inject(Title);readonly meta=inject(Meta);
 readonly id=signal('');readonly recipe=computed(()=>this.catalog.recipes().find(r=>r.id===this.id()));
 readonly servings=signal(1);readonly names=categoryName;readonly quantity=quantity;readonly external=external;
 readonly timerMinutes=signal('10');readonly status=signal('');readonly screenActive=signal(false);
 private timer?:ReturnType<typeof setInterval>;private lock?:WakeLockSentinel;private destroyed=false;
 constructor(){const destroy=inject(DestroyRef);this.route.paramMap.pipe(takeUntilDestroyed(destroy)).subscribe(p=>{this.stop();void this.release();this.status.set('');this.id.set(p.get('id')??'');const r=this.recipe();this.servings.set(r?.servings||1);this.title.setTitle((r?.title||'Receita não encontrada')+' • Dantas Cozinha');this.meta.updateTag({name:'description',content:r?.description||'Receitas Dantas Cozinha'});});destroy.onDestroy(()=>{this.destroyed=true;this.stop();void this.release();});}
 readonly related=computed(()=>this.catalog.recipes().filter(x=>x.id!==this.id()&&x.category===this.recipe()?.category).slice(0,2));
 ingredient(i:Ingredient|string):Ingredient|null{return typeof i==='string'?null:i;}
 scale(delta:number){this.servings.update(v=>Math.max(1,Math.min(40,v+delta)));}
 fallback(e:Event){const img=e.target as HTMLImageElement;if(!img.src.endsWith('recipe-placeholder.svg'))img.src='assets/recipe-placeholder.svg';}
 start(){const minutes=Number(this.timerMinutes());if(!Number.isInteger(minutes)||minutes<1||minutes>180){this.status.set('Informe de 1 a 180 minutos.');return;}this.stop();const deadline=Date.now()+minutes*60000;const tick=()=>{const remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));this.status.set(remaining?'Restam '+Math.floor(remaining/60)+'m '+String(remaining%60).padStart(2,'0')+'s':'Tempo encerrado!');if(!remaining)this.stop();};tick();this.timer=setInterval(tick,1000);}
 stop(){clearInterval(this.timer);this.timer=undefined;}
 cancel(){this.stop();this.status.set('Timer parado.');}
 async release(){if(this.lock){const lock=this.lock;this.lock=undefined;await lock.release().catch(()=>{});}this.screenActive.set(false);}
 async screen(){if(this.lock){await this.release();return;}try{const lock=await navigator.wakeLock.request('screen');if(this.destroyed){await lock.release();return;}this.lock=lock;this.screenActive.set(true);lock.addEventListener('release',()=>{if(this.lock===lock){this.lock=undefined;this.screenActive.set(false);}});}catch{this.status.set('Manter tela ativa não está disponível neste navegador.');}}
}
