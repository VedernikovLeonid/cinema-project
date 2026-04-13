import {
  MoviesApi,
  GenresApi,
  DirectorsApi,
  ActorsApi,
  MovieActorsApi,
  AwardsApi,
} from '../api/moviesApi.js';
import type {
  Movie,
  Genre,
  Director,
  Actor,
  Award,
  CreateMovieDto,
  UpdateMovieDto,
  MovieWithRelations,
  ID,
} from '../types/models.js';

/**
 * Сервис для работы с фильмами
 * Содержит бизнес-логику приложения
 * 
 * Связи:
 * - movies <-> genres: один-ко-многим
 * - movies <-> directors: один-ко-многим
 * - movies <-> actors: многие-ко-многим (через movie_actors)
 * - movies <-> awards: один-к-одному
 */
export class MovieService {
  private moviesApi: MoviesApi;
  private genresApi: GenresApi;
  private directorsApi: DirectorsApi;
  private actorsApi: ActorsApi;
  private movieActorsApi: MovieActorsApi;
  private awardsApi: AwardsApi;

  constructor() {
    this.moviesApi = new MoviesApi();
    this.genresApi = new GenresApi();
    this.directorsApi = new DirectorsApi();
    this.actorsApi = new ActorsApi();
    this.movieActorsApi = new MovieActorsApi();
    this.awardsApi = new AwardsApi();
  }

  /**
   * Получить все фильмы с полной информацией о связях
   */
  async getAllMoviesWithRelations(): Promise<MovieWithRelations[]> {
    const [movies, genres, directors, movieActors, actors, awards] = await Promise.all([
      this.moviesApi.getAll(),
      this.genresApi.getAll(),
      this.directorsApi.getAll(),
      this.movieActorsApi.getAll(),
      this.actorsApi.getAll(),
      this.awardsApi.getAll(),
    ]);

    return movies.map((movie) => {
      const movieActorRelations = movieActors.filter((ma) => ma.movie_id === movie.id);
      const movieActorsList = actors.filter((a) =>
        movieActorRelations.some((ma) => ma.actor_id === a.id)
      );
      const award = awards.find((aw) => aw.id === movie.award_id);

      return {
        ...movie,
        genre: genres.find((g) => g.id === movie.genre_id),
        director: directors.find((d) => d.id === movie.director_id),
        actors: movieActorsList,
        award,
      };
    });
  }

  /**
   * Получить фильм по ID с полной информацией о связях
   */
  async getMovieWithRelations(id: ID): Promise<MovieWithRelations | null> {
    try {
      const movie = await this.moviesApi.getById(id);
      const [genre, director, movieActorRelations, award] = await Promise.all([
        this.genresApi.getById(movie.genre_id),
        this.directorsApi.getById(movie.director_id),
        this.movieActorsApi.getByMovieId(movie.id),
        movie.award_id ? this.awardsApi.getById(movie.award_id) : Promise.resolve(undefined),
      ]);

      const actors = await Promise.all(
        movieActorRelations.map((ma) => this.actorsApi.getById(ma.actor_id))
      );

      return {
        ...movie,
        genre,
        director,
        actors,
        award,
      };
    } catch {
      return null;
    }
  }

  /**
   * Создать новый фильм с связями актёров
   */
  async createMovie(data: CreateMovieDto): Promise<Movie> {
    const { actor_ids, ...movieData } = data;
    const movie = await this.moviesApi.create(movieData);

    // Создать связи с актёрами
    if (actor_ids && actor_ids.length > 0) {
      for (const actorId of actor_ids) {
        await this.movieActorsApi.create({
          movie_id: movie.id,
          actor_id: actorId,
        });
      }
    }

    return movie;
  }

  /**
   * Обновить фильм с обновлением связей актёров
   */
  async updateMovie(id: ID, data: UpdateMovieDto): Promise<Movie> {
    const { actor_ids, ...movieData } = data;
    const movie = await this.moviesApi.update(id, movieData);

    // Обновить связи с актёрами
    if (actor_ids !== undefined) {
      // Удалить старые связи
      await this.movieActorsApi.deleteByMovieId(id);

      // Создать новые связи
      for (const actorId of actor_ids) {
        await this.movieActorsApi.create({
          movie_id: id,
          actor_id: actorId,
        });
      }
    }

    return movie;
  }

  /**
   * Удалить фильм и все его связи
   */
  async deleteMovie(id: ID): Promise<void> {
    // Удалить связи с актёрами
    await this.movieActorsApi.deleteByMovieId(id);
    // Удалить фильм
    await this.moviesApi.deleteById(id);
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
   * Получить всех актёров
   */
  async getAllActors(): Promise<Actor[]> {
    return this.actorsApi.getAll();
  }

  /**
   * Получить все награды
   */
  async getAllAwards(): Promise<Award[]> {
    return this.awardsApi.getAll();
  }

  /**
   * Получить фильмы по жанру
   */
  async getMoviesByGenre(genreId: ID): Promise<MovieWithRelations[]> {
    const allMovies = await this.getAllMoviesWithRelations();
    return allMovies.filter((m) => m.genre_id === genreId);
  }

  /**
   * Получить фильмы по режиссеру
   */
  async getMoviesByDirector(directorId: ID): Promise<MovieWithRelations[]> {
    const allMovies = await this.getAllMoviesWithRelations();
    return allMovies.filter((m) => m.director_id === directorId);
  }

  /**
   * Получить фильмы по актёру
   */
  async getMoviesByActor(actorId: ID): Promise<MovieWithRelations[]> {
    const allMovies = await this.getAllMoviesWithRelations();
    return allMovies.filter((m) =>
      m.actors?.some((a) => a.id === actorId)
    );
  }
}
