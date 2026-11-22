import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeadBar } from './components/head-bar/head-bar';
import { ToastService } from './services/toast-service';

@Component({
  imports: [HeadBar, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('movie_app');
  protected readonly toast = inject(ToastService);
}