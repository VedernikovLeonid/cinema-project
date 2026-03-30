/**
 * Типы данных для приложения CinemaPlus
 */

export interface Genre {
  id: number;
  name: string;
}

export interface Director {
  id: number;
  name: string;
  birthYear: number;
  nationality: string;
}

export interface Movie {
  id: number;
  title: string;
  genre_id: number;
  director_id: number;
  year: number;
  description: string;
  poster: string;
  rating: number;
}

export interface MovieWithRelations extends Movie {
  genre?: Genre;
  director?: Director;
}

export interface CreateMovieDto {
  title: string;
  genre_id: number;
  director_id: number;
  year: number;
  description: string;
  poster: string;
  rating?: number;
}

export interface UpdateMovieDto extends Partial<CreateMovieDto> {}
