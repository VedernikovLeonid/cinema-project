import { MovieCard } from './MovieCard.js';
import type { MovieWithRelations } from '../types/models.js';

interface MovieListProps {
  movies: MovieWithRelations[];
  loading: boolean;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function MovieList({ movies, loading, onEdit, onDelete }: MovieListProps) {
  if (loading) {
    return (
      <div className="empty-state">
        <div className="spinner-border text-danger mb-3" role="status" />
        <p className="mb-0">Загрузка фильмов из json-server...</p>
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="empty-state">
        <i className="bi bi-film fs-1 text-danger d-block mb-3" />
        <h3 className="h5">Каталог пока пуст</h3>
        <p className="muted-text mb-0">
          Добавьте первый фильм через форму справа, и карточка появится в DOM сразу после
          сохранения.
        </p>
      </div>
    );
  }

  return (
    <div className="movie-grid">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </div>
  );
}
