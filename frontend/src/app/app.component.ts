import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/header.component';
import { FooterComponent } from './components/footer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  template: `
    <div class="flex flex-col min-h-screen">
      <app-header/>
      <main class="flex-1 container mx-auto px-4 py-8">
        <router-outlet/>
      </main>
      <app-footer/>
    </div>
  `
})
export class AppComponent {}
