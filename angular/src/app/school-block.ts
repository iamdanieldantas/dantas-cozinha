import {Component,input,output} from '@angular/core';
import {Block,Family,external} from './models';
@Component({selector:'dantas-school-block',template:`
@let b=block();
@switch(b.type){
 @case('bullets'){<div class="school-block school-list">@if(b.title){<h5>{{b.title}}</h5>}<ul>@for(i of list(b);track $index){<li>{{i}}</li>}</ul></div>}
 @case('steps'){<div class="school-block school-steps">@if(b.title){<h5>{{b.title}}</h5>}<ol>@for(i of list(b);track $index){<li>{{i}}</li>}</ol></div>}
 @case('callout'){<aside class="school-block school-callout" [attr.aria-label]="b.title||'Dica'"><span aria-hidden="true">✦</span><div>@if(b.title){<h5>{{b.title}}</h5>}<p>{{b.text}}</p></div></aside>}
 @case('image'){@if(image(b.src);as src){<figure class="school-block school-image"><img [src]="src" [alt]="b.alt||''" loading="lazy" decoding="async" (error)="$any($event.target).hidden=true"><figcaption>{{b.caption}} @if(b.credit){ · {{b.credit}}}</figcaption></figure>}}
 @case('family'){<section class="school-block school-family" [attr.aria-label]="b.title||'Famílias'">@if(b.title){<h5>{{b.title}}</h5>}<p>Toque em uma base para explorar seus derivados.</p><ul class="school-family-branches">@for(i of families(b);track $index){<li class="school-family-branch"><button type="button" class="school-family-toggle" data-school-family [attr.aria-expanded]="expanded()===key()+':'+$index" (click)="toggle.emit(key()+':'+$index)"><strong>{{i.term}}</strong><span>{{i.definition}}</span><span class="school-family-indicator" aria-hidden="true">+</span></button><ul class="school-family-children" [hidden]="expanded()!==key()+':'+$index">@for(child of i.children||[];track $index){<li><strong>{{child.name}}</strong><span>{{child.detail}}</span></li>}</ul></li>}</ul></section>}
 @case('workflow'){<section class="school-block school-flow" [attr.aria-label]="b.title||'Fluxo de trabalho'">@if(b.title){<h5>{{b.title}}</h5>}<ol>@for(i of list(b);track $index){<li><span aria-hidden="true">{{$index+1}}</span><strong>{{i}}</strong></li>}</ol></section>}
 @case('orgchart'){<section class="school-block school-org" [attr.aria-label]="b.title||'Hierarquia'">@if(b.title){<h5>{{b.title}}</h5>}<ol>@for(i of list(b);track $index){<li [style.--level]="$index>4?4:$index"><span aria-hidden="true">↳</span>{{i}}</li>}</ol></section>}
 @case('glossary'){<div class="school-block school-glossary">@if(b.title){<h5>{{b.title}}</h5>}<dl>@for(i of families(b);track $index){<dt>{{i.term}}</dt><dd>{{i.definition}}</dd>}</dl></div>}
}`})
export class SchoolBlock{
 readonly block=input.required<Block>();readonly key=input.required<string>();readonly expanded=input('');readonly toggle=output<string>();
 list(b:Block){return (b.items||[]).filter((i):i is string=>typeof i==='string');}
 families(b:Block){return (b.items||[]).filter((i):i is Family=>typeof i==='object');}
 image(src?:string){if(!src)return '';return /^assets\/school-[a-z-]+\.svg$/.test(src)?src:external(src)==='#'?'':external(src);}
}
