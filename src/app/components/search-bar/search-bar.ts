import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons/faMagnifyingGlass';
import { MovieService } from '../../services/movie-service';

@Component({
  imports: [FontAwesomeModule],
  selector: 'app-search-bar',
  styleUrl: './search-bar.css',
  templateUrl: './search-bar.html',
})
export class SearchBar {
  faMagnifyingGlass = faMagnifyingGlass;

  movieService = inject(MovieService);
  private router = inject(Router);

  getMovieByTitle(title: string) {
    this.movieService.searchTerm.set(title);

    // si on tape depuis une autre page, on revient à la liste pour voir le résultat
    if (this.router.url !== '/') {
      this.router.navigate(['/']);
    }
  }
}