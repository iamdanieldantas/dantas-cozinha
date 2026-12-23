import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groceryList } from '../src/app/features/planner/domain/meal-plan.ts';
import {
  cleanState,
  normalizeState,
} from '../src/app/core/storage/personal-state.codec.ts';
import { normal, slug, paragraphs } from '../src/app/shared/utils/text.ts';
import { quantity, formatDate } from '../src/app/shared/utils/format.ts';

test('shopping quantities are summed across slots, preserving units', () => {
  const recipes = [
    {
      id: 'a',
      ingredients: [
        { name: 'Farinha', unit: 'g', quantity: 100 },
        { name: 'Sal', unit: 'g', quantity: 2 },
        'a gosto',
      ],
    },
    {
      id: 'b',
      ingredients: [
        { name: 'farinha', unit: 'g', quantity: 50 },
        { name: 'Farinha', unit: 'kg', quantity: 1 },
      ],
    },
  ];
  const result = groceryList(
    {
      '0-almoco': 'a',
      '1-almoco': 'a',
      '2-jantar': 'b',
      '3-almoco': 'unknown',
    },
    recipes,
  );
  assert.equal(result.length, 3);
  assert.equal(result.find((item) => item.key === 'farinha|g').quantity, 250);
  assert.equal(result.find((item) => item.key === 'farinha|kg').quantity, 1);
  assert.equal(result.find((item) => item.key === 'sal|g').quantity, 4);
  assert.deepEqual(groceryList({}, recipes), []);
});

test('state codec preserves v1 backups and rejects malformed entries', () => {
  const backup = JSON.parse(
    '{"favorites":["a",42],"notes":{"a":"texto","b":99,"__proto__":"bad"},"planner":{"0-almoco":"a"},"shoppingChecked":{"farinha|g":true,"sal|g":"yes"},"completedLessons":["x",null]}',
  );
  assert.deepEqual(normalizeState(backup), {
    favorites: ['a'],
    notes: { a: 'texto' },
    planner: { '0-almoco': 'a' },
    shoppingChecked: { 'farinha|g': true },
    completedLessons: ['x'],
  });
  assert.deepEqual(normalizeState(null), cleanState());
  assert.deepEqual(normalizeState({ notes: [], planner: false }), cleanState());
  const first = cleanState();
  first.favorites.push('a');
  assert.deepEqual(cleanState().favorites, []);
});

test('Brazilian search and display helpers remain deterministic', () => {
  assert.equal(normal('  PÃO DE LIMÃO  '), 'pao de limao');
  assert.equal(slug('Técnicas de cocção'), 'tecnicas-de-coccao');
  assert.deepEqual(paragraphs('Um\n\nDois'), ['Um', 'Dois']);
  assert.equal(quantity(1.25), '1,25');
  assert.equal(formatDate('2026-12-19'), '19/12/2026');
});

import { defaultFilters, matchRecipe } from '../src/app/features/recipes/domain/recipe-filters.ts';
test('recipe filters combine category, subcategory, difficulty, time and accent-insensitive query',()=>{
  const recipe={id:'r', title:'Torta de limão',description:'Cremosa',category:'sobremesa',difficulty:'Médio',minutes:60,ingredients:[{name:'Limão'}]};
  const classification={category:'sobremesa',subcategory:'Tortas',lessons:['tec-1']};
  const filters={...defaultFilters(),category:'sobremesa',subcategory:'Tortas',difficulty:'intermediario',time:'60',query:'limao'};
  assert.equal(matchRecipe(recipe,classification,filters,false),true);
  for(const [key,value] of Object.entries({category:'principal',subcategory:'Bolos',difficulty:'facil',time:'30',query:'chocolate'}))
    assert.equal(matchRecipe(recipe,classification,{...filters,[key]:value},true),false,key);
  assert.equal(matchRecipe(recipe,classification,{...defaultFilters(),category:'favoritas'},false),false);
  assert.equal(matchRecipe(recipe,classification,{...defaultFilters(),category:'favoritas'},true),true);
});

test('editorial categories allow supplemental classifications without duplicate cards', () => {
  const recipe={id:'g',title:'Guacamole',description:'Entrada',category:'entrada',difficulty:'Fácil',minutes:15,ingredients:[{name:'Abacate'}]};
  const classification={category:'entrada',subcategory:'Molhos',additionalSubcategories:['Acompanhamentos','Vegetarianos'],lessons:[]};
  for (const subcategory of ['Molhos','Acompanhamentos','Vegetarianos']) {
    assert.equal(matchRecipe(recipe,classification,{...defaultFilters(),category:'entrada',subcategory},false),true);
  }
  assert.equal(matchRecipe(recipe,classification,{...defaultFilters(),category:'principal',subcategory:'Vegetarianos'},false),false);
  assert.equal(matchRecipe(recipe,classification,{...defaultFilters(),query:'vegetarianos'},false),true);
  assert.equal(matchRecipe(recipe,classification,{...defaultFilters(),subcategory:'Pães'},false),false);
});
