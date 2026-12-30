import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Movie } from '../interfaces/movie';
import { Observable, map } from 'rxjs';
import { MovieResponse } from '../interfaces/movie-response';

@Injectable({
  providedIn: 'root'
})
export class MovieService {
  private readonly http = inject(HttpClient);
  private readonly url = environment.url_api;
  private readonly key = environment.api_key;
  private readonly movieUrl = environment.url_movie_api;

  public MovieList = signal<Movie[]>([]);
  public wishList = signal<Movie[]>([]);
  public searchText = signal('');
  public currentPage = signal(1);

  constructor() {
    const savedMovies = localStorage.getItem('wishlist');
    if (savedMovies) {
      this.wishList.set(JSON.parse(savedMovies));
    }
  }

  getMovieList(): Observable<Movie[]> {
    return this.http.get<MovieResponse>(`${this.url}/popular?api_key=${this.key}`).pipe(
      map(response => response.results)
    );
  }

  getMovieById(id: number) {
    return this.http.get<Movie>(`${this.movieUrl}/${id}?api_key=${this.key}`);
  }

  addToWishList(movie: Movie) {
    if (this.isInWishList(movie.id)) return;

    this.wishList.update(movies => [...movies, movie]);
    localStorage.setItem('wishlist', JSON.stringify(this.wishList()));
  }

  removeFromWishList(id: number) {
    this.wishList.update(movies => movies.filter(movie => movie.id !== id));
    localStorage.setItem('wishlist', JSON.stringify(this.wishList()));
  }

  isInWishList(id: number) {
    return this.wishList().some(movie => movie.id === id);
  }
}
