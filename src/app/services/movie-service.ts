import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Movie } from '../interfaces/movie';
import { Observable, map, shareReplay } from 'rxjs';
import { MovieResponse } from '../interfaces/movie-response';
import {signal} from '@angular/core';

@Injectable({
  providedIn: 'root'
})  
export class MovieService {

    private readonly http=inject(HttpClient);
    private readonly url=environment.url_api;
    private readonly key=environment.api_key;
    private readonly movieUrl=environment.url_movie_api;
    
    public MovieList=signal<Movie[]>([]);
    public movie=signal<Movie | null>(null);
    public wishList=signal<Movie[]>([]);
    
    getMovieList(): Observable<Movie[]> {
        return this.http.get<MovieResponse>(`${this.url}/popular?api_key=${this.key}`).pipe(
            map(response => response.results)
        );
    }

    getMovieById(id: number) {
    return this.http.get<Movie>(`${this.movieUrl}/${id}?api_key=${this.key}`).pipe(
      map(response=>response)
    )
  }

  addToWishList(movie: Movie) {
    this.wishList.update(wishList => [...wishList, movie])
    localStorage.setItem('wishlist', JSON.stringify(this.wishList()));
  }
}
