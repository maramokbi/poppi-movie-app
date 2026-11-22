import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ObservedValueOf, switchMap } from 'rxjs';
import { MovieService } from '../../services/movie-service';
type Movie = ObservedValueOf<ReturnType<MovieService['getMovieById']>>;

@Component({
  imports: [],
  selector: 'app-movie-detail',
  styleUrl: './movie-detail.css',
  templateUrl: './movie-detail.html',
})
export class MovieDetail implements OnInit {
  movieService = inject(MovieService);
  readonly selectedMovie = signal<Movie | null>(null);

  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Une couleur de billet par film : [fond du billet, texte]
  private readonly palettes = [
    ['#D63B26', '#F8F1E2'], // tomate
    ['#4B2A4E', '#F8F1E2'], // prune
    ['#2E5E4A', '#F8F1E2'], // pin
    ['#3F7DA6', '#F8F1E2'], // ciel
    ['#F1B52E', '#1E1A1D'], // beurre
    ['#B5224A', '#F8F1E2'], // framboise
    ['#E8742A', '#1E1A1D'], // orange
  ];

  readonly theme = computed(() => {
    const id = this.selectedMovie()?.id ?? 0;
    const [bc, bt] = this.palettes[id % this.palettes.length];
    return { bc, bt };
  });

  ngOnInit(): void {
    this.route.paramMap.pipe(
      switchMap(params => {
        const id = Number(params.get('id'));
        return this.movieService.getMovieById(id!);
      })).subscribe(movie => this.selectedMovie.set(movie));
  }

  backToMovieList() {
    this.router.navigate(['/']);
  }

  addToWishList(movie: Movie | null) {
    if (movie) {
      this.movieService.addToWishList(movie);
    }
  }

  toggleWish(movie: Movie | null) {
    if (!movie) return;
    if (this.movieService.isInWishList(movie.id)) {
      this.movieService.removeFromWishList(movie.id);
    } else {
      this.movieService.addToWishList(movie);
    }
  }
}