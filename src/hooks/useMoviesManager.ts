import { useEffect, useMemo, useState } from 'react';
import { unstable_batchedUpdates } from 'react-dom';
import { MovieService } from '../services/movieService.js';
import type {
  Actor,
  Award,
  CreateMovieDto,
  Director,
  Genre,
  Movie,
  MovieWithRelations,
  UpdateMovieDto,
} from '../types/models.js';

type Notice = {
  type: 'success' | 'error';
  text: string;
};

type FormMode = 'create' | 'edit';

const movieService = new MovieService();

function hydrateMovie(
  movie: Movie,
  genres: Genre[],
  directors: Director[],
  actors: Actor[],
  awards: Award[],
  selectedActorIds: string[]
): MovieWithRelations {
  return {
    ...movie,
    genre: genres.find((genre) => genre.id === movie.genre_id),
    director: directors.find((director) => director.id === movie.director_id),
    actors: actors.filter((actor) => selectedActorIds.includes(actor.id)),
    award: movie.award_id ? awards.find((award) => award.id === movie.award_id) : undefined,
  };
}

export function useMoviesManager() {
  const [movies, setMovies] = useState<MovieWithRelations[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [directors, setDirectors] = useState<Director[]>([]);
  const [actors, setActors] = useState<Actor[]>([]);
  const [awards, setAwards] = useState<Award[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [formMode, setFormMode] = useState<FormMode>('create');
  const [selectedMovieId, setSelectedMovieId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError(null);

      try {
        const [loadedMovies, loadedGenres, loadedDirectors, loadedActors, loadedAwards] =
          await Promise.all([
            movieService.getAllMoviesWithRelations(),
            movieService.getAllGenres(),
            movieService.getAllDirectors(),
            movieService.getAllActors(),
            movieService.getAllAwards(),
          ]);

        if (!active) {
          return;
        }

        unstable_batchedUpdates(() => {
          setMovies(loadedMovies);
          setGenres(loadedGenres);
          setDirectors(loadedDirectors);
          setActors(loadedActors);
          setAwards(loadedAwards);
          setLoading(false);
        });
      } catch {
        if (!active) {
          return;
        }

        unstable_batchedUpdates(() => {
          setError('Не удалось загрузить данные. Проверьте, запущен ли json-server на порту 3001.');
          setNotice({
            type: 'error',
            text: 'Данные не загружены. Для работы формы нужен json-server.',
          });
          setLoading(false);
        });
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, []);

  const selectedMovie = useMemo(
    () => movies.find((movie) => movie.id === selectedMovieId) ?? null,
    [movies, selectedMovieId]
  );

  function startCreate() {
    unstable_batchedUpdates(() => {
      setFormMode('create');
      setSelectedMovieId(null);
      setNotice(null);
    });
  }

  function startEdit(id: string) {
    unstable_batchedUpdates(() => {
      setFormMode('edit');
      setSelectedMovieId(id);
      setNotice(null);
    });
  }

  function cancelForm() {
    unstable_batchedUpdates(() => {
      setFormMode('create');
      setSelectedMovieId(null);
      setNotice(null);
    });
  }

  async function submitMovie(payload: CreateMovieDto | UpdateMovieDto) {
    setSaving(true);
    setError(null);

    try {
      if (formMode === 'edit' && selectedMovieId) {
        const updated = await movieService.updateMovie(selectedMovieId, payload);
        const hydratedMovie = hydrateMovie(
          updated,
          genres,
          directors,
          actors,
          awards,
          payload.actor_ids ?? []
        );

        unstable_batchedUpdates(() => {
          setMovies((current) =>
            current.map((movie) => (movie.id === selectedMovieId ? hydratedMovie : movie))
          );
          setFormMode('create');
          setSelectedMovieId(null);
          setNotice({ type: 'success', text: `Фильм "${updated.title}" обновлён.` });
          setSaving(false);
        });

        return;
      }

      const created = await movieService.createMovie(payload as CreateMovieDto);
      const hydratedMovie = hydrateMovie(
        created,
        genres,
        directors,
        actors,
        awards,
        payload.actor_ids ?? []
      );

      unstable_batchedUpdates(() => {
        setMovies((current) => [hydratedMovie, ...current]);
        setFormMode('create');
        setSelectedMovieId(null);
        setNotice({ type: 'success', text: `Фильм "${created.title}" добавлен в каталог.` });
        setSaving(false);
      });
    } catch {
      unstable_batchedUpdates(() => {
        setError('Сохранение не выполнено. Проверьте структуру данных и доступность сервера.');
        setNotice({
          type: 'error',
          text: 'Не удалось сохранить фильм. Попробуйте ещё раз.',
        });
        setSaving(false);
      });
    }
  }

  async function deleteMovie(id: string) {
    const movieToDelete = movies.find((movie) => movie.id === id);
    if (!movieToDelete) {
      return;
    }

    const confirmed = window.confirm(`Удалить фильм "${movieToDelete.title}"?`);
    if (!confirmed) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await movieService.deleteMovie(id);

      unstable_batchedUpdates(() => {
        setMovies((current) => current.filter((movie) => movie.id !== id));
        if (selectedMovieId === id) {
          setSelectedMovieId(null);
          setFormMode('create');
        }
        setNotice({ type: 'success', text: `Фильм "${movieToDelete.title}" удалён.` });
        setSaving(false);
      });
    } catch {
      unstable_batchedUpdates(() => {
        setError('Удаление не выполнено. Проверьте соединение с json-server.');
        setNotice({
          type: 'error',
          text: `Не удалось удалить фильм "${movieToDelete.title}".`,
        });
        setSaving(false);
      });
    }
  }

  function clearNotice() {
    setNotice(null);
  }

  return {
    movies,
    genres,
    directors,
    actors,
    awards,
    loading,
    saving,
    error,
    notice,
    formMode,
    selectedMovie,
    startCreate,
    startEdit,
    cancelForm,
    submitMovie,
    deleteMovie,
    clearNotice,
  };
}
