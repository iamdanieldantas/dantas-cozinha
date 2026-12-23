import { Component, ViewEncapsulation, input, output } from '@angular/core';
import { SearchableSelect } from '@shared/ui/searchable-select/searchable-select.component';
import { defaultFilters, type Filters, type FilterOption } from '../../domain/recipe-filters';
@Component({selector:'dantas-recipe-filters',imports:[SearchableSelect],templateUrl:'./recipe-filters.component.html',styleUrl:'./recipe-filters.component.css',encapsulation:ViewEncapsulation.None})
export class RecipeFilters {
  readonly filters=input.required<Filters>();
  readonly categories=input.required<{id:string;label:string;options:FilterOption[]}[]>();
  readonly filtersChanged=output<Filters>();
  readonly selectFields=input.required<{field:'difficulty'|'time';label:string;options:string[][]}[]>();
  patch(field:keyof Filters,value:string){
    this.filtersChanged.emit({...this.filters(),[field]:value,...(field==='category'?{subcategory:''}:{})});
  }
  chooseCategory(category:string,subcategory:string){this.filtersChanged.emit({...this.filters(),category,subcategory})}
  reset(){this.filtersChanged.emit(defaultFilters())}
}
