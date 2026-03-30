import { MoviesApi, GenresApi, DirectorsApi } from '../api/moviesApi.js';
import type { Movie, Genre, Director, CreateMovieDto, UpdateMovieDto, MovieWithRelations } from '../types/models.js';

/**
 * Сервис для работы с фильмами
 * Содержит бизнес-логику приложения
 */
export class MovieService {
  private moviesApi: MoviesApi;
  private genresApi: GenresApi;
  private directorsApi: DirectorsApi;

  constructor() {
    this.moviesApi = new MoviesApi();
    this.genresApi = new GenresApi();
    this.directorsApi = new DirectorsApi();
  }

  /**
   * Получить все фильмы с информацией о жанрах и режиссерах
   */
  async getAllMoviesWithRelations(): Promise<MovieWithRelations[]> {
    const movies = await this.moviesApi.getAll();
    const genres = await this.genresApi.getAll();
    const directors = await this.directorsApi.getAll();

    return movies.map((movie) => ({
      ...movie,
      genre: genres.find((g) => g.id === movie.genre_id),
      director: directors.find((d) => d.id === movie.director_id),
    }));
  }

  /**
   * Получить фильм по ID с информацией о жанре и режиссере
   */
  async getMovieWithRelations(id: number): Promise<MovieWithRelations | null> {
    try {
      const movie = await this.moviesApi.getById(id);
      const genre = await this.genresApi.getById(movie.genre_id);
      const director = await this.directorsApi.getById(movie.director_id);

      return {
        ...movie,
        genre,
        director,
      };
    } catch {
      return null;
    }
  }

  /**
   * Создать новый фильм
   */
  async createMovie(data: CreateMovieDto): Promise<Movie> {
    return this.moviesApi.create(data);
  }

  /**
   * Обновить фильм
   */
  async updateMovie(id: number, data: UpdateMovieDto): Promise<Movie> {
    return this.moviesApi.update(id, data);
  }

  /**
   * Удалить фильм
   */
  async deleteMovie(id: number): Promise<void> {
    return this.moviesApi.deleteById(id);
  }

  /**
   * Получить все жанры
   */
  async getAllGenres(): Promise<Genre[]> {
    return this.genresApi.getAll();
  }

  /**
   * Получить всех режиссеров
   */
  async getAllDirectors(): Promise<Director[]> {
    return this.directorsApi.getAll();
  }

  /**
   * Получить фильмы по жанру
   */
  async getMoviesByGenre(genreId: number): Promise<MovieWithRelations[]> {
    const movies = await this.moviesApi.getAll();
    const filteredMovies = movies.filter((m) => m.genre_id === genreId);
    const genres = await this.genresApi.getAll();
    const directors = await this.directorsApi.getAll();

    return filteredMovies.map((movie) => ({
      ...movie,
      genre: genres.find((g) => g.id === movie.genre_id),
      director: directors.find((d) => d.id === movie.director_id),
    }));
  }

  /**
   * Получить фильмы по режиссеру
   */
  async getMoviesByDirector(directorId: number): Promise<MovieWithRelations[]> {
    const movies = await this.moviesApi.getAll();
    const filteredMovies = movies.filter((m) => m.director_id === directorId);
    const genres = await this.genresApi.getAll();
    const directors = await this.directorsApi.getAll();

    return filteredMovies.map((movie) => ({
      ...movie,
      genre: genres.find((g) => g.id === movie.genre_id),
      director: directors.find((d) => d.id === movie.director_id),
    }));
  }
}
