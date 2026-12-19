import {Component,computed,inject,signal} from '@angular/core';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {Title,Meta} from '@angular/platform-browser';
import {Catalog} from './catalog.service';
import {Personal} from './personal.service';
import {SchoolBlock} from './school-block';
import {external,paragraphs,schoolRoute} from './models';
@Component({selector:'dantas-lesson-nav',imports:[RouterLink],template:`
<div class="school-navigation" [attr.data-school-nav]="position()"><nav class="school-nav-actions" [attr.aria-label]="'Navegação entre aulas — '+(position()==='top'?'início':'final')"><a class="school-return-primary" [routerLink]="parent()" data-school-parent>← Voltar às aulas do módulo</a><div class="school-nav-siblings">@if(prev()){<a [routerLink]="['/aula',prev()]" data-school-prev>← Aula anterior</a>}@else{<span aria-disabled="true">← Aula anterior</span>}@if(next()){<a [routerLink]="['/aula',next()]" data-school-next>Próxima aula →</a>}@else{<span aria-disabled="true">Próxima aula →</span>}</div></nav></div>`})
export class LessonNav{
 readonly parent=input.required<string>();readonly position=input.required<string>();readonly prev=input<string>();readonly next=input<string>();
}
import {input} from '@angular/core';
@Component({imports:[RouterLink,SchoolBlock,LessonNav],templateUrl:'./aula.html'})
export class LessonPage{
 readonly catalog=inject(Catalog);readonly personal=inject(Personal);readonly id=signal('');readonly expanded=signal('');
 readonly lesson=computed(()=>this.catalog.techniques().find(t=>t.id===this.id()));readonly module=computed(()=>this.catalog.techniques().filter(t=>t.category===this.lesson()?.category));
 readonly index=computed(()=>this.module().findIndex(t=>t.id===this.id()));readonly prev=computed(()=>this.module()[this.index()-1]?.id);readonly next=computed(()=>this.module()[this.index()+1]?.id);
 readonly parent=computed(()=>schoolRoute(this.lesson()?.category||'modulos'));readonly paragraphs=paragraphs;readonly external=external;
 constructor(){const route=inject(ActivatedRoute),title=inject(Title),meta=inject(Meta);route.paramMap.pipe(takeUntilDestroyed()).subscribe(p=>{this.id.set(p.get('id')||'');this.expanded.set('');const lesson=this.lesson();title.setTitle((lesson?.title||'Aula não encontrada')+' • Escola Dantas');meta.updateTag({name:'description',content:lesson?.summary||'Escola Dantas'});setTimeout(()=>document.querySelector<HTMLElement>('#school-lesson-detail h1')?.focus({preventScroll:true}),0);});}
 toggle(key:string){this.expanded.update(v=>v===key?'':key);}
 anchor(event:Event,id:string){event.preventDefault();document.getElementById(id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}
 number(n:number){return String(n).padStart(2,'0');}
}
