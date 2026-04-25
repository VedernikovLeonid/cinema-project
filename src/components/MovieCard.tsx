import type { MovieWithRelations } from '../types/models.js';

interface MovieCardProps {
  movie: MovieWithRelations;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

function getPosterPath(poster: string): string {
  return poster.startsWith('http') ? poster : `/${poster}`;
}

export function MovieCard({ movie, onEdit, onDelete }: MovieCardProps) {
  return (
    <article className="movie-card">
      <img className="movie-card__poster" src={getPosterPath(movie.poster)} alt={movie.title} />
      <div className="movie-card__body">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
          <div>
            <h3 className="h5 mb-1">{movie.title}</h3>
            <span className="badge badge-soft rounded-pill">
              {movie.genre?.name ?? 'Без жанра'}
            </span>
          </div>
          <span className="badge text-bg-warning text-dark rounded-pill">
            <i className="bi bi-star-fill me-1" />
            {movie.rating.toFixed(1)}
          </span>
        </div>

        <div className="meta-list small">
          <span>
            <i className="bi bi-calendar-event me-2 text-danger" />
            {movie.year} год
          </span>
          <span>
            <i className="bi bi-camera-reels me-2 text-danger" />
            {movie.director?.name ?? 'Режиссёр не указан'}
          </span>
          <span>
            <i className="bi bi-trophy me-2 text-danger" />
            {movie.award?.title ?? 'Без награды'}
          </span>
        </div>

        <p className="movie-card__description">{movie.description}</p>

        <div className="actor-list mb-3">
          {(movie.actors ?? []).length > 0 ? (
            movie.actors?.map((actor) => (
              <span key={actor.id} className="badge text-bg-secondary rounded-pill">
                {actor.name}
              </span>
            ))
          ) : (
            <span className="muted-text small">Актёры не выбраны</span>
          )}
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-light flex-fill"
            onClick={() => onEdit(movie.id)}
          >
            <i className="bi bi-pencil-square me-2" />
            Изменить
          </button>
          <button
            type="button"
            className="btn btn-outline-danger flex-fill"
            onClick={() => onDelete(movie.id)}
          >
            <i className="bi bi-trash3 me-2" />
            Удалить
          </button>
        </div>
      </div>
    </article>
  );
}
