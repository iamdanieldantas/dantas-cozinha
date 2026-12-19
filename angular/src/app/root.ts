import { Component, DestroyRef, inject, signal } from '@angular/core';
import { NavigationEnd, NavigationError, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Catalog } from './catalog.service';
import { Personal } from './personal.service';
@Component({selector:'dantas-root',imports:[RouterOutlet,RouterLink,RouterLinkActive],templateUrl:'./root.html'})
export class Root {
  readonly catalog=inject(Catalog);readonly personal=inject(Personal);readonly router=inject(Router);readonly menu=signal(false);
  constructor(){
    this.catalog.load('site').catch(()=>{});
    this.router.events.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe(e=>{
      if(e instanceof NavigationEnd){this.menu.set(false);window.scrollTo(0,0);const page=e.urlAfterRedirects.split('/')[1];this.personal.metric(page==='receita'?'recipe_views':page==='tecnicas'?'school_views':page==='buscar'?'search_views':'other_views');}
      if(e instanceof NavigationError)this.personal.notify('Não foi possível carregar a página. Verifique a conexão e tente novamente.');
    });
  }
  favorites(){this.personal.recipeFilter.set('favoritas');void this.router.navigateByUrl('/receitas');}
  date(value:string){return new Date(value).toLocaleDateString('pt-BR');}
}
