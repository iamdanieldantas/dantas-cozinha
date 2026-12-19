import {Component,computed,inject,signal} from '@angular/core';
import {Catalog} from './catalog.service';
import {Personal} from './personal.service';
import {RecipeCard} from './recipe-card';
import {categoryName,external,normal} from './models';
@Component({imports:[RecipeCard],templateUrl:'./receitas.html'})
export class Recipes{
 readonly catalog=inject(Catalog);readonly personal=inject(Personal);readonly query=signal('');readonly names=categoryName;readonly external=external;
 readonly filters=[['todas','Todas'],['entrada','Entradas'],['principal','Pratos principais'],['sobremesa','Sobremesas'],['favoritas','♥ Favoritas']];
 readonly matches=computed(()=>this.catalog.recipes().filter(r=>{const filter=this.personal.recipeFilter();return (filter==='todas'||filter==='favoritas'&&this.personal.isFav(r.id)||r.category===filter)&&normal([r.title,r.description,...r.ingredients.map(i=>typeof i==='string'?i:i.name)].join(' ')).includes(normal(this.query()));}));
}
