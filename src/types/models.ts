/**
 * Типы данных для приложения CinemaPlus
 * 
 * ВАЖНО: json-server v1 использует строковые ID (nanoid)
 * 
 * Связи:
 * - movies <-> genres: один-ко-многим (movie.genre_id -> genre.id)
 * - movies <-> directors: один-ко-многим (movie.director_id -> director.id)
 * - movies <-> actors: многие-ко-многим (через movie_actors)
 * - movies <-> awards: один-к-одному (movie.award_id -> award.id, UNIQUE)
 */

export type ID = string;

export interface Genre {
  id: ID;
  name: string;
}

export interface Director {
  id: ID;
  name: string;
  birthYear: number;
  nationality: string;
}

export interface Actor {
  id: ID;
  name: string;
  birthYear: number;
  nationality: string;
}

export interface MovieActor {
  id: ID;
  movie_id: ID;
  actor_id: ID;
}

export interface Award {
  id: ID;
  title: string;
  year: number;
  category: string;
}

export interface Movie {
  id: ID;
  title: string;
  genre_id: ID;
  director_id: ID;
  award_id: ID | null;
  year: number;
  description: string;
  poster: string;
  rating: number;
}

/**
 * Фильм со всеми связанными данными
 */
export interface MovieWithRelations extends Movie {
  genre?: Genre;
  director?: Director;
  actors?: Actor[];
  award?: Award;
}

export interface CreateMovieDto {
  title: string;
  genre_id: ID;
  director_id: ID;
  award_id?: ID | null;
  year: number;
  description: string;
  poster: string;
  rating?: number;
  actor_ids?: ID[];
}

export interface UpdateMovieDto extends Partial<CreateMovieDto> {}

/**
 * DTO для создания/обновления связи фильм-актёр
 */
export interface CreateMovieActorDto {
  movie_id: ID;
  actor_id: ID;
}
