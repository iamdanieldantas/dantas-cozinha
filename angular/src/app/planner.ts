import {Component,computed,inject} from '@angular/core';
import {Catalog} from './catalog.service';
import {Personal,days,meals} from './personal.service';
import {quantity} from './models';
@Component({templateUrl:'./planejamento.html'})
export class Planner{
 readonly catalog=inject(Catalog);readonly personal=inject(Personal);readonly days=days;readonly meals=meals;readonly qty=quantity;
 readonly grocery=computed(()=>this.personal.grocery(this.catalog.recipes()));
 clear(){if(Object.keys(this.personal.state().planner).length&&confirm('Limpar todo o cardápio desta semana?'))this.personal.resetPlan();}
 print(){if(!this.grocery().length){this.personal.notify('Escolha receitas primeiro.');return;}window.print();}
 restore(e:Event){const input=e.target as HTMLInputElement;void this.personal.restore(input.files?.[0],this.catalog.recipes(),this.catalog.techniques());input.value='';}
}
