import { Component, input, linkedSignal } from '@angular/core';
export interface Media {type:'image'|'video';src:string;alt:string;credit:string;rights:string;transcript?:string}
@Component({selector:'dantas-media-viewer',templateUrl:'./media-viewer.component.html'})
export class MediaViewer {
  readonly media=input.required<Media>();
  readonly failed=linkedSignal(()=>{this.media().src;return false});
}
