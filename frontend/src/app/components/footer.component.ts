import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="bg-white border-t border-gray-200 py-6 mt-auto">
      <div class="container mx-auto px-4 text-center">
        <p class="text-gray-500 text-sm">&copy; 2024 BankingApp. All rights reserved.</p>
      </div>
    </footer>
  `
})
export class FooterComponent {}
