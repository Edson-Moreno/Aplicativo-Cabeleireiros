import { Component } from '@angular/core';

@Component({
  selector: 'app-test-button',
  standalone: true,
  template: '',
  styles: ['button { padding: 10px 20px; font-size: 16px; cursor: pointer; }']
})
export class TestButtonComponent {
  onClick() {
    alert('Botão clicado!');
  }
}
