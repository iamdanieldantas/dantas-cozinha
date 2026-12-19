import {Component,inject,input} from '@angular/core';
import {RouterLink} from '@angular/router';
import {Recipe,categoryName,external} from './models';
import {Personal} from './personal.service';
@Component({selector:'article[dantasRecipeCard]',host:{class:'recipe-card'},imports:[RouterLink],template:`
<div class="recipe-photo"><div class="photo-fallback">{{recipe().emoji || '🍽️'}}</div>
<a [routerLink]="['/receita',recipe().id]" [attr.data-recipe]="recipe().id"><img [src]="external(recipe().image)" loading="lazy" decoding="async" width="940" height="705" [alt]="'Imagem ilustrativa associada à receita: '+recipe().title" (error)="fallback($event)"></a>
<span class="badge">{{names[recipe().category] || 'Receita'}}</span><button class="heart" [class.saved]="personal.isFav(recipe().id)" [attr.data-fav]="recipe().id" [attr.aria-label]="(personal.isFav(recipe().id)?'Remover dos':'Salvar nos')+' favoritos'" title="Favoritos" (click)="personal.favorite(recipe().id)">{{personal.isFav(recipe().id)?'♥':'♡'}}</button></div>
<div class="recipe-content"><h3 class="recipe-title"><a [routerLink]="['/receita',recipe().id]" [attr.data-recipe]="recipe().id">{{recipe().title}}</a></h3><p class="recipe-desc">{{recipe().description}}</p><div class="recipe-info"><span>◷ {{recipe().minutesLabel || recipe().minutes+' min'}}</span><span>✳ {{recipe().difficulty}}</span><span>♙ {{recipe().servingsLabel || recipe().servings+' porções'}}</span></div><div class="card-bottom"><button class="inline-link" [attr.data-recipe]="recipe().id" [routerLink]="['/receita',recipe().id]">Ver receita →</button><button class="mini-add" [attr.data-plan-add]="recipe().id" (click)="personal.quickAdd(recipe())">+ cardápio</button></div></div>`})
export class RecipeCard{
  readonly recipe=input.required<Recipe>(); readonly personal=inject(Personal); readonly names=categoryName; readonly external=external;
  fallback(e:Event){const img=e.target as HTMLImageElement;if(!img.src.endsWith('recipe-placeholder.svg'))img.src='assets/recipe-placeholder.svg';}
}
