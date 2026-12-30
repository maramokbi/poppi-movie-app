import { Component, inject, OnInit } from '@angular/core';
import { MovieService } from '../../services/movie-service';
import { Movie } from '../../interfaces/movie';
import { Router } from '@angular/router';

@Component({
  imports: [],
  selector: 'app-movie-list',
  styleUrl: './movie-list.css',
  templateUrl: './movie-list.html',
})
export class MovieList implements OnInit {
  router = inject(Router);
  movieService = inject(MovieService);
  pageSize = 8;

  get filteredMovies(): Movie[] {
    const title = this.movieService.searchText().toLowerCase().trim();
    return this.movieService.MovieList().filter(movie =>
      movie.title.toLowerCase().includes(title)
    );
  }

  get pageCount() {
    return Math.max(1, Math.ceil(this.filteredMovies.length / this.pageSize));
  }

  get visibleMovies() {
    const start = (this.movieService.currentPage() - 1) * this.pageSize;
    return this.filteredMovies.slice(start, start + this.pageSize);
  }

  ngOnInit(): void {
    this.movieService.getMovieList().subscribe(response => {
      this.movieService.MovieList.set(response);
    });
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.pageCount) {
      this.movieService.currentPage.set(page);
    }
  }

  navigateTo(movie: Movie) {
    this.router.navigate(['/', movie.id]);
  }

  addToWishList(movie: Movie, event: Event) {
    event.stopPropagation();
    this.movieService.addToWishList(movie);
  }
}
