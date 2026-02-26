import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="not-found">
      <h1>404</h1>
      <p>Page not found.</p>
      <a routerLink="/books" class="btn btn-primary" style="display:inline-block;margin-top:16px">Go to Catalogue</a>
    </div>
  `
})
export class NotFoundComponent {}
