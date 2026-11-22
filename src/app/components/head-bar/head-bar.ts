import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faHeart } from '@fortawesome/free-solid-svg-icons/faHeart';
import { MovieService } from '../../services/movie-service';
import { SoundService } from '../../services/sound-service';
import { SearchBar } from '../search-bar/search-bar';

@Component({
  imports: [FontAwesomeModule, SearchBar],
  selector: 'app-head-bar',
  styleUrl: './head-bar.css',
  templateUrl: './head-bar.html',
})
export class HeadBar {
  faHeart = faHeart;
  router = inject(Router);
  movieService = inject(MovieService);
  sound = inject(SoundService);

  navigateToWishList() {
    this.router.navigate(['/wishlist']);
  }

  goHome() {
    this.router.navigate(['/']);
  }
}