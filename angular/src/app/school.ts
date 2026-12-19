import {Component,computed,inject,signal} from '@angular/core';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {Catalog} from './catalog.service';
import {Personal} from './personal.service';
import {normal,slug,schoolRoute} from './models';
const coverNames:Record<string,string>={"Organização e cultura gastronômica":"organizacao","Utensílios e equipamentos":"utensilios","Facas e técnicas de corte":"facas","Técnicas de cocção":"coccao","Fundos, molhos e bases culinárias":"molhos","Ingredientes e sabores":"sabores","Panificação e confeitaria":"confeitaria","Boas práticas":"praticas","Segurança alimentar":"seguranca"};

@Component({imports:[RouterLink],templateUrl:'./tecnicas.html'})
export class School{
 readonly catalog=inject(Catalog);readonly personal=inject(Personal);readonly category=signal('modulos');readonly query=signal('');
 readonly moduleView=computed(()=>!['modulos','todas'].includes(this.category()));
 readonly library=computed(()=>this.category()==='modulos'&&!this.query().trim());
 readonly matches=computed(()=>this.catalog.techniques().filter(t=>(!this.moduleView()||t.category===this.category())&&normal([t.title,t.summary,t.category,...t.lesson.flatMap(s=>[s.heading,s.body]),t.deepDive].join(' ')).includes(normal(this.query()))));
 readonly title=computed(()=>this.category()==='modulos'?'Resultados da busca':this.category()==='todas'?'Todas as aulas':this.category());
 readonly done=computed(()=>this.catalog.techniques().filter(t=>this.personal.state().completedLessons.includes(t.id)).length);
 readonly percent=computed(()=>this.catalog.techniques().length?Math.round(this.done()*100/this.catalog.techniques().length):0);
 readonly next=computed(()=>this.catalog.techniques().find(t=>!this.personal.state().completedLessons.includes(t.id)));
 readonly schoolRoute=schoolRoute;
 constructor(){const route=inject(ActivatedRoute);route.paramMap.pipe(takeUntilDestroyed()).subscribe(p=>{const category=p.get('category');this.category.set(category?(this.catalog.modules().find(m=>slug(m.category)===category)?.category||'modulos'):route.snapshot.routeConfig?.path==='tecnicas/todas'?'todas':'modulos');this.query.set('');});}
 cover(category:string){return 'assets/school-cover-'+(coverNames[category]||'organizacao')+'.svg';}
 completed(category:string){return this.catalog.techniques().filter(t=>t.category===category&&this.personal.state().completedLessons.includes(t.id)).length;}
}
