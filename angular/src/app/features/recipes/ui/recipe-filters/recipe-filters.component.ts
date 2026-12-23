import { Component, input, output } from '@angular/core';
import { SearchableSelect } from '@shared/ui/searchable-select/searchable-select.component';
import { defaultFilters, type Filters, type SearchField } from '../../domain/recipe-filters';
@Component({selector:'dantas-recipe-filters',imports:[SearchableSelect],templateUrl:'./recipe-filters.component.html'})
export class RecipeFilters {
  readonly filters=input.required<Filters>();
  readonly categories=input.required<{id:string;label:string}[]>();
  readonly searchFields=input.required<SearchField[]>();
  readonly filtersChanged=output<Filters>();
  readonly selectFields=input.required<{field:'difficulty'|'time';label:string;options:string[][]}[]>();
  patch(field:keyof Filters,value:string){
    this.filtersChanged.emit({...this.filters(),[field]:value,...(field==='category'?{subcategory:''}:{})});
  }
  reset(){this.filtersChanged.emit(defaultFilters())}
}
