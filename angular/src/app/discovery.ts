import {Component,computed,inject,input} from '@angular/core';
import {Catalog} from './catalog.service';
import {Workshop,Video,external,formatDate} from './models';
@Component({selector:'article[dantasWorkshop]',host:{class:'workshop-card'},template:`
@let w=workshop();<div class="workshop-head"><span class="workshop-letter" aria-hidden="true">{{w.eventDate?'◷':'✦'}}</span><span class="workshop-tag">{{w.tag||'Gastronomia'}}</span></div><h3>{{w.name}}</h3><div class="workshop-location">📍 {{w.neighborhood}} · {{w.address}}</div>@if(w.eventDate){<p class="workshop-date"><strong>Data:</strong> {{date(w.eventDate)}}</p>}<p>{{w.description}}</p><p class="workshop-verified">Informações consultadas em {{date(w.verifiedAt)}}. Confirme programação, preço e vagas com o organizador.</p><div class="workshop-links"><a [href]="url(w.url)" target="_blank" rel="noopener noreferrer">{{w.eventDate?'Consultar evento ↗':'Ver cursos e programação ↗'}}</a>@if(w.instagram){<a [href]="url(w.instagram)" target="_blank" rel="noopener noreferrer">Instagram ↗</a>}</div>`})
export class WorkshopCard{readonly workshop=input.required<Workshop>();readonly date=formatDate;readonly url=external;}
@Component({imports:[WorkshopCard],templateUrl:'./workshops.html'})
export class Workshops{
 readonly catalog=inject(Catalog);readonly events=computed(()=>{const today=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});return this.catalog.workshops().filter(w=>w.eventDate&&w.eventDate>=today).sort((a,b)=>a.eventDate!.localeCompare(b.eventDate!));});readonly schools=computed(()=>this.catalog.workshops().filter(w=>!w.eventDate));
}
@Component({selector:'article[dantasVideo]',host:{class:'video-card'},template:`@let v=video();<span class="video-play" aria-hidden="true">{{isVideo()?'▶':'◎'}}</span><div><span class="tech-pill">{{v.platform}} · {{v.topic}}</span><h3>{{v.title}}</h3><p>{{v.description}}</p><small class="video-verified">Link consultado em {{date(v.verifiedAt)}}. Conteúdo de terceiros.</small><a [href]="url(v.url)" target="_blank" rel="noopener noreferrer" class="text-button">{{isVideo()?'Assistir na plataforma ↗':'Abrir perfil oficial ↗'}}</a></div>`})
export class VideoCard{readonly video=input.required<Video>();readonly isVideo=input.required<boolean>();readonly date=formatDate;readonly url=external;}
@Component({imports:[VideoCard],templateUrl:'./videos.html'})
export class Videos{
 readonly catalog=inject(Catalog);readonly youtube=computed(()=>this.catalog.videos().filter(v=>{try{return ['youtube.com','youtu.be'].includes(new URL(v.url).hostname.replace(/^www\./,''));}catch{return false;}}));readonly profiles=computed(()=>this.catalog.videos().filter(v=>!this.youtube().includes(v)));
}
