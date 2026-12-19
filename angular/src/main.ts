import { bootstrapApplication } from '@angular/platform-browser';
import { inject } from '@angular/core';
import { provideRouter, Routes, withHashLocation } from '@angular/router';
import { Catalog } from './app/catalog.service';
import { Root } from './app/root';
type Domain=Parameters<Catalog['load']>[0];
const domains=(...names:Domain[])=>({catalog:()=>{const service=inject(Catalog);return Promise.all(names.map(n=>service.load(n)));}});
const routes:Routes=[
 {path:'',redirectTo:'inicio',pathMatch:'full'},
 {path:'inicio',title:'Dantas Cozinha • um lugar para cozinhar bem',loadComponent:()=>import('./app/home').then(m=>m.Home),resolve:domains('recipes','school')},
 {path:'receitas',title:'Receitas • Dantas Cozinha',loadComponent:()=>import('./app/recipes').then(m=>m.Recipes),resolve:domains('recipes','curation')},
 {path:'receita/:id',loadComponent:()=>import('./app/recipe-detail').then(m=>m.RecipeDetail),resolve:domains('recipes')},
 {path:'buscar',title:'Buscar receitas e aulas • Dantas Cozinha',loadComponent:()=>import('./app/search').then(m=>m.Search),resolve:domains('recipes','school')},
 {path:'tecnicas',title:'Escola de Gastronomia • Dantas Cozinha',loadComponent:()=>import('./app/school').then(m=>m.School),resolve:domains('school')},
 {path:'tecnicas/todas',title:'Escola de Gastronomia • Dantas Cozinha',loadComponent:()=>import('./app/school').then(m=>m.School),resolve:domains('school')},
 {path:'tecnicas/modulo/:category',title:'Escola de Gastronomia • Dantas Cozinha',loadComponent:()=>import('./app/school').then(m=>m.School),resolve:domains('school')},
 {path:'aula/:id',loadComponent:()=>import('./app/lesson').then(m=>m.LessonPage),resolve:domains('school')},
 {path:'workshops',title:'Workshops de Gastronomia • Dantas Cozinha',loadComponent:()=>import('./app/discovery').then(m=>m.Workshops),resolve:domains('discovery')},
 {path:'videos',title:'Vídeos de Gastronomia • Dantas Cozinha',loadComponent:()=>import('./app/discovery').then(m=>m.Videos),resolve:domains('discovery')},
 {path:'planejamento',title:'Meu cardápio • Dantas Cozinha',loadComponent:()=>import('./app/planner').then(m=>m.Planner),resolve:domains('recipes','school')},
 {path:'**',redirectTo:'inicio'}
];
bootstrapApplication(Root,{providers:[provideRouter(routes,withHashLocation())]}).catch(error=>console.error('Falha ao iniciar Dantas Cozinha',error));
// Keep the existing PWA scope under the GitHub Pages project path.
if('serviceWorker' in navigator){
  window.addEventListener('load',()=>navigator.serviceWorker.register(new URL('sw.js',document.baseURI)).catch(()=>{}));
}
