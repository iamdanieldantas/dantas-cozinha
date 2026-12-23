import { inject } from '@angular/core';
import { Routes, ActivatedRouteSnapshot } from '@angular/router';
import { PublicDataLoader } from '@core/data/public-data-loader.service';
import type { StepPhoto } from '@features/recipes/domain/recipe-learning';
import { RecipeLearning } from '@features/recipes/data-access/recipe-learning.service';
import { RecipeCatalog } from '@features/recipes/data-access/recipe-catalog.service';
import { SchoolCatalog } from '@features/school/data-access/school-catalog.service';
import { DiscoveryCatalog } from '@features/discovery/data-access/discovery-catalog.service';
import { CurationCatalog } from '@features/discovery/data-access/curation-catalog.service';

const recipes = () => inject(RecipeCatalog).load();
const recipeLearning = () => inject(RecipeLearning).load();
const school = () => inject(SchoolCatalog).load();
const discovery = () => inject(DiscoveryCatalog).load();
const curation = () => inject(CurationCatalog).load();

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  {
    path: 'inicio',
    title: 'Dantas Cozinha • um lugar para cozinhar bem',
    loadComponent: () =>
      import('@features/home/pages/home/home.page').then((m) => m.Home),
    resolve: { recipes, school },
  },
  {
    path: 'receitas',
    title: 'Receitas • Dantas Cozinha',
    loadComponent: () =>
      import('@features/recipes/recipe-pages').then(
        (m) => m.Recipes,
      ),
    resolve: { recipes, curation, recipeLearning, school },
  },
  {
    path: 'receita/:id',
    loadComponent: () =>
      import('@features/recipes/recipe-pages').then(
        (m) => m.RecipeDetail,
      ),
    resolve: { recipes, recipeLearning, school, photos: (route:ActivatedRouteSnapshot)=>{const id=route.paramMap.get('id')||'';return /^[a-z0-9-]+$/.test(id)?inject(PublicDataLoader).load<Record<string,StepPhoto[]>>('recipe-photos/'+id as `recipe-photos/${string}`).catch(()=>({})):{};} },
  },
  {
    path: 'buscar',
    title: 'Buscar receitas e aulas • Dantas Cozinha',
    loadComponent: () =>
      import('@features/search/pages/search/search.page').then((m) => m.Search),
    resolve: { recipes, school },
  },
  {
    path: 'tecnicas',
    title: 'Escola de Gastronomia • Dantas Cozinha',
    loadComponent: () =>
      import('@features/school/school-pages').then(
        (m) => m.School,
      ),
    resolve: { school },
  },
  {
    path: 'tecnicas/todas',
    title: 'Escola de Gastronomia • Dantas Cozinha',
    loadComponent: () =>
      import('@features/school/school-pages').then(
        (m) => m.School,
      ),
    resolve: { school },
  },
  {
    path: 'tecnicas/modulo/:category',
    title: 'Escola de Gastronomia • Dantas Cozinha',
    loadComponent: () =>
      import('@features/school/school-pages').then(
        (m) => m.School,
      ),
    resolve: { school },
  },
  {
    path: 'aula/:id',
    loadComponent: () =>
      import('@features/school/school-pages').then(
        (m) => m.LessonPage,
      ),
    resolve: { school },
  },
  {
    path: 'workshops',
    title: 'Workshops de Gastronomia • Dantas Cozinha',
    loadComponent: () =>
      import('@features/discovery/discovery-pages').then((m) => m.Workshops),
    resolve: { discovery },
  },
  {
    path: 'videos',
    title: 'Vídeos de Gastronomia • Dantas Cozinha',
    loadComponent: () =>
      import('@features/discovery/discovery-pages').then((m) => m.Videos),
    resolve: { discovery },
  },
  {
    path: 'planejamento',
    title: 'Meu cardápio • Dantas Cozinha',
    loadComponent: () =>
      import('@features/planner/pages/planner/planner.page').then(
        (m) => m.Planner,
      ),
    resolve: { recipes, school },
  },
  { path: '**', redirectTo: 'inicio' },
];
