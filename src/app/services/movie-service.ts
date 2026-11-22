import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Movie } from '../interfaces/movie';
import { Observable, map } from 'rxjs';
import { MovieResponse } from '../interfaces/movie-response';
import { ToastService } from './toast-service';
@Injectable({
  providedIn: 'root'
})
export class MovieService {

  private readonly http = inject(HttpClient);
  private readonly url = environment.url_api;
  private readonly key = environment.api_key;
  private readonly movieUrl = environment.url_movie_api;
  private readonly toast = inject(ToastService);

  public MovieList = signal<Movie[]>([]);
  public movie = signal<Movie | null>(null);
  public wishList = signal<Movie[]>(this.loadWishList());
  public searchTerm = signal<string>('');
  
  getMovieList(): Observable<Movie[]> {
    return this.http.get<MovieResponse>(`${this.url}/popular?api_key=${this.key}`).pipe(
      map(response => response.results)
    );
  }

  getMovieById(id: number) {
    return this.http.get<Movie>(`${this.movieUrl}/${id}?api_key=${this.key}`).pipe(
      map(response => response)
    );
  }

  private loadWishList(): Movie[] {
    try {
      return JSON.parse(localStorage.getItem('wishlist') ?? '[]');
    } catch {
      return [];
    }
  }

  private saveWishList() {
    localStorage.setItem('wishlist', JSON.stringify(this.wishList()));
  }

  isInWishList(id: number): boolean {
    return this.wishList().some(m => m.id === id);
  }

    addToWishList(movie: Movie) {
    if (this.isInWishList(movie.id)) return;
    this.wishList.update(list => [...list, movie]);
    this.saveWishList();
    this.toast.show('Saved for your next cozy night');
  }

  removeFromWishList(id: number) {
    this.wishList.update(list => list.filter(m => m.id !== id));
    this.saveWishList();
    this.toast.show('Retiré de ta collection');
  }
}