import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loader',
  standalone: true,
  templateUrl: './loader.component.html',
  styleUrls: ['./loader.component.scss']
})
export class LoaderComponent { 
  private _message?: string;

  @Input()
  set message(value: string | null | undefined) {
    this._message = value ?? 'Loading, please wait...';
  }

  get message(): string {
    return this._message!;
  }
}
