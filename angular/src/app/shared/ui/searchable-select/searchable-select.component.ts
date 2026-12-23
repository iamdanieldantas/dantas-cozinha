import { Component, ElementRef, Injector, afterNextRender, computed, inject, input, output, signal } from '@angular/core';
import { normal } from '@shared/utils/text';
export interface SelectOption { value: string; label: string }
@Component({
  selector:'dantas-searchable-select',
  templateUrl:'./searchable-select.component.html',
  host:{'(document:pointerdown)':'outside($event)','(focusout)':'leave($event)','(keydown)':'key($event)'}
})
export class SearchableSelect {
  readonly id=input.required<string>();
  readonly label=input.required<string>();
  readonly categoryRow=input(false);
  readonly active=input(true);
  readonly allLabel=input('Todas');
  readonly options=input.required<SelectOption[]>();
  readonly value=input('');
  readonly selected=output<string>();
  readonly open=signal(false);
  readonly query=signal('');
  private readonly el:HTMLElement=inject(ElementRef).nativeElement;
  private readonly injector=inject(Injector);
  readonly visible=computed(()=>[...(this.query()?[]:[{value:'',label:this.allLabel()}]),...[...this.options()].sort((a,b)=>a.label.localeCompare(b.label,'pt-BR',{sensitivity:'base'})).filter(o=>normal(o.label).includes(normal(this.query()))) ]);
  readonly current=computed(()=>this.options().find(o=>o.value===this.value())?.label||this.allLabel());
  toggle() {
    if(this.open()){this.close();return}
    this.query.set('');this.open.set(true);
    afterNextRender(()=>this.el.querySelector('input')?.focus({preventScroll:true}),{injector:this.injector});
  }
  close(focus=false) {
    if(!this.open())return;
    if(focus)this.el.querySelector('button')?.focus({preventScroll:true});
    this.open.set(false);this.query.set('');
  }
  choose(value:string){this.selected.emit(value);this.close(true)}
  outside(e:PointerEvent){if(!this.el.contains(e.target as Node))this.close()}
  leave(e:FocusEvent){if(e.relatedTarget&&!this.el.contains(e.relatedTarget as Node))this.close()}
  key(e:KeyboardEvent){
    if(!this.open())return;
    if(e.key==='Escape'){this.close(true);return}
    const delta=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;
    if(!delta)return;
    const items=Array.from(this.el.querySelectorAll<HTMLElement>('.select-panel input,.select-options button'));
    const index=items.indexOf(document.activeElement as HTMLElement);
    if(index>=0){e.preventDefault();items[Math.max(0,Math.min(items.length-1,index+delta))]?.focus()}
  }
}
