import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faHeart } from '@fortawesome/free-solid-svg-icons/faHeart';
import { MovieService } from '../../services/movie-service';
import { SoundService } from '../../services/sound-service';
import { Movie } from '../../interfaces/movie';

@Component({
  imports: [FontAwesomeModule],
  selector: 'app-movie-list',
  styleUrl: './movie-list.css',
  templateUrl: './movie-list.html',
})
export class MovieList implements OnInit {
  faHeart = faHeart;
  router = inject(Router);
  movieService = inject(MovieService);
  private sound = inject(SoundService);

  // ----- Mood tuner -----
  // genres = numéros de genres TMDB ; bc = couleur de la claquette ; bt = couleur du texte dessus
  readonly moods = [
    { key: 'all',       label: 'Tout',       genres: [] as number[],     bc: '#D63B26', bt: '#F8F1E2' },
    { key: 'cozy',      label: 'Cozy Night', genres: [18, 10751, 36],    bc: '#4B2A4E', bt: '#F8F1E2' },
    { key: 'romcom',    label: 'Rom-Com',    genres: [10749],            bc: '#B5224A', bt: '#F8F1E2' },
    { key: 'laugh',     label: 'Laugh Out',  genres: [35],               bc: '#F1B52E', bt: '#1E1A1D' },
    { key: 'adventure', label: 'Adventure',  genres: [12, 28, 14, 878],  bc: '#2E5E4A', bt: '#F8F1E2' },
    { key: 'feel',      label: 'Feel-Good',  genres: [10751, 16, 10402], bc: '#E8742A', bt: '#1E1A1D' },
  ];

  readonly mood = signal('all');
  readonly take = signal(1); // le « Take » de l'ardoise : +1 à chaque changement d'ambiance

  private readonly moodIndex = computed(() =>
    Math.max(0, this.moods.findIndex(m => m.key === this.mood()))
  );

  // position de l'aiguille, en % de la largeur de la bande
  readonly needleLeft = computed(() => ((this.moodIndex() + 0.5) / this.moods.length) * 100);

  // le « Roll » de l'ardoise : 01, 02, 03...
  readonly roll = computed(() => String(this.moodIndex() + 1).padStart(2, '0'));

  setMood(key: string) {
    if (key === this.mood()) return;
    this.mood.set(key);
    this.take.update(t => t + 1);
  }

  // ----- Films filtrés : recherche + ambiance (seuls les films de l'ambiance restent) -----
  readonly filteredMovies = computed(() => {
    const term = this.movieService.searchTerm().trim().toLowerCase();
    const genres = this.moods.find(m => m.key === this.mood())?.genres ?? [];

    return this.movieService.MovieList().filter(movie => {
      const matchTitle = movie.title.toLowerCase().includes(term);
      const matchMood = genres.length === 0 || !!movie.genre_ids?.some(g => genres.includes(g));
      return matchTitle && matchMood;
    });
  });

  // ----- Tri (n'affecte pas le film mis en avant dans la claquette) -----
  readonly sorts = [
    { key: 'pop',    label: 'Populaires' },
    { key: 'rating', label: 'Mieux notés' },
    { key: 'recent', label: 'Récents' },
  ];
  readonly sortKey = signal('pop');

  setSort(key: string) {
    this.sortKey.set(key);
  }

  readonly sortedMovies = computed(() => {
    const list = [...this.filteredMovies()];
    switch (this.sortKey()) {
      case 'rating': return list.sort((a, b) => b.vote_average - a.vote_average);
      case 'recent': return list.sort((a, b) => (b.release_date ?? '').localeCompare(a.release_date ?? ''));
      default:       return list; // ordre de l'API = popularité
    }
  });

  // ----- Bandeau « Now showing » -----
  readonly featured = computed(() => this.filteredMovies()[0] ?? null);

  // couleurs de la claquette = celles de l'ambiance
  readonly theme = computed(() => {
    const m = this.moods[this.moodIndex()];
    return { bc: m.bc, bt: m.bt };
  });

  // ----- Pagination -----
  readonly perPage = 8;
  readonly page = signal(1);

  readonly pages = computed(() =>
    Math.max(1, Math.ceil(this.filteredMovies().length / this.perPage))
  );

  readonly pageNumbers = computed(() =>
    Array.from({ length: this.pages() }, (_, i) => i + 1)
  );

  readonly visibleMovies = computed(() => {
    const start = (this.page() - 1) * this.perPage;
    return this.sortedMovies().slice(start, start + this.perPage);
  });

  constructor() {
    // dès que la liste change (chargement, recherche, ambiance, tri), retour à la page 1
    effect(() => {
      this.sortedMovies();
      this.page.set(1);
    });
  }

  goToPage(p: number) {
    this.page.set(p);
    document.querySelector('.sec')?.scrollIntoView({ behavior: 'smooth' });
  }

  ngOnInit(): void {
    this.movieService.getMovieList().subscribe(response => {
      this.movieService.MovieList.set(response);
    });
  }

  // un film au hasard dans l'ambiance choisie
  surprise() {
    const list = this.filteredMovies();
    if (list.length === 0) return;
    this.navigateTo(list[Math.floor(Math.random() * list.length)]);
  }

  navigateTo(movie: Movie) {
    this.sound.clap();
    this.router.navigate(['/', movie.id]);
  }

  toggleWish(event: Event, movie: Movie) {
    event.stopPropagation(); // évite d'ouvrir le détail en cliquant sur le cœur
    if (this.movieService.isInWishList(movie.id)) {
      this.movieService.removeFromWishList(movie.id);
    } else {
      this.movieService.addToWishList(movie);
    }
  }
}