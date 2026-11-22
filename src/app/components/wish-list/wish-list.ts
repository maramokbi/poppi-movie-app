import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faHeart } from '@fortawesome/free-solid-svg-icons/faHeart';
import { MovieService } from '../../services/movie-service';

@Component({
  imports: [FontAwesomeModule],
  selector: 'app-wish-list',
  styleUrl: './wish-list.css',
  templateUrl: './wish-list.html',
})
export class WishList {
  faHeart = faHeart;
  movieService = inject(MovieService);
  private router = inject(Router);

  openMovie(id: number) {
    this.router.navigate(['/', id]);
  }

  goHome() {
    this.router.navigate(['/']);
  }
}