import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router} from '@angular/router';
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
    private movieService = inject(MovieService);
  readonly selectedMovie = signal<Movie | null>(null);
  
  private router=inject(Router);
  private route=inject(ActivatedRoute);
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
  addToWishList(movie: Movie) {
    this.movieService.addToWishList(movie);
}}
