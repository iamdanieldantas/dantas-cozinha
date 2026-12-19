import {Component,computed,inject} from '@angular/core';
import {Router,RouterLink} from '@angular/router';
import {Catalog} from './catalog.service';
import {Personal} from './personal.service';
import {RecipeCard} from './recipe-card';
@Component({imports:[RouterLink,RecipeCard],templateUrl:'./inicio.html'})
export class Home{
 readonly catalog=inject(Catalog);readonly personal=inject(Personal);readonly router=inject(Router);
 readonly progress=computed(()=>{const all=this.catalog.techniques();const done=all.filter(t=>this.personal.state().completedLessons.includes(t.id)).length;return done+' de '+all.length+' aulas concluídas · '+(all.length?Math.round(100*done/all.length):0)+'% do percurso';});
 category(name:string){this.personal.recipeFilter.set(name);void this.router.navigateByUrl('/receitas');}
}
