import { useEffect, useState } from 'react';
import type {
  Actor,
  Award,
  CreateMovieDto,
  Director,
  Genre,
  MovieWithRelations,
  UpdateMovieDto,
} from '../types/models.js';

type MovieFormMode = 'create' | 'edit';

interface MovieFormProps {
  mode: MovieFormMode;
  movie: MovieWithRelations | null;
  genres: Genre[];
  directors: Director[];
  actors: Actor[];
  awards: Award[];
  loading: boolean;
  saving: boolean;
  onSubmit: (payload: CreateMovieDto | UpdateMovieDto) => Promise<void>;
  onCancel: () => void;
}

interface FormState {
  title: string;
  genre_id: string;
  director_id: string;
  award_id: string;
  year: string;
  description: string;
  poster: string;
  rating: string;
  actor_ids: string[];
}

type FormErrors = Partial<Record<keyof FormState, string>>;

const EMPTY_FORM: FormState = {
  title: '',
  genre_id: '',
  director_id: '',
  award_id: '',
  year: '',
  description: '',
  poster: '/Логотип.png',
  rating: '0',
  actor_ids: [],
};

function createFormState(movie: MovieWithRelations | null): FormState {
  if (!movie) {
    return EMPTY_FORM;
  }

  return {
    title: movie.title,
    genre_id: movie.genre_id,
    director_id: movie.director_id,
    award_id: movie.award_id ?? '',
    year: String(movie.year),
    description: movie.description,
    poster: movie.poster.startsWith('http') ? movie.poster : `/${movie.poster}`,
    rating: String(movie.rating),
    actor_ids: movie.actors?.map((actor) => actor.id) ?? [],
  };
}

function validateForm(form: FormState): FormErrors {
  const errors: FormErrors = {};
  const currentYear = new Date().getFullYear();
  const yearNumber = Number(form.year);
  const ratingNumber = Number(form.rating);

  if (!form.title.trim()) {
    errors.title = 'Введите название фильма.';
  }

  if (!form.genre_id) {
    errors.genre_id = 'Выберите жанр.';
  }

  if (!form.director_id) {
    errors.director_id = 'Выберите режиссёра.';
  }

  if (!form.year || Number.isNaN(yearNumber) || yearNumber < 1900 || yearNumber > currentYear) {
    errors.year = `Год должен быть в диапазоне 1900-${currentYear}.`;
  }

  if (form.description.trim().length < 10) {
    errors.description = 'Описание должно содержать не менее 10 символов.';
  }

  if (Number.isNaN(ratingNumber) || ratingNumber < 0 || ratingNumber > 10) {
    errors.rating = 'Рейтинг должен быть от 0 до 10.';
  }

  if (!form.poster.trim()) {
    errors.poster = 'Укажите путь к постеру.';
  }

  return errors;
}

export function MovieForm({
  mode,
  movie,
  genres,
  directors,
  actors,
  awards,
  loading,
  saving,
  onSubmit,
  onCancel,
}: MovieFormProps) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setForm(createFormState(movie));
    setErrors({});
    setSubmitted(false);
  }, [movie, mode]);

  function updateField<K extends keyof FormState>(field: K, value: FormState[K]) {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    if (submitted) {
      setErrors(validateForm(nextForm));
    }
  }

  function handleActorToggle(actorId: string) {
    setForm((current) => {
      const actor_ids = current.actor_ids.includes(actorId)
        ? current.actor_ids.filter((id) => id !== actorId)
        : [...current.actor_ids, actorId];

      const nextForm = { ...current, actor_ids };
      if (submitted) {
        setErrors(validateForm(nextForm));
      }
      return nextForm;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateForm(form);
    setSubmitted(true);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    await onSubmit({
      title: form.title.trim(),
      genre_id: form.genre_id,
      director_id: form.director_id,
      award_id: form.award_id || null,
      year: Number(form.year),
      description: form.description.trim(),
      poster: form.poster.replace(/^\//, '').trim(),
      rating: Number(form.rating),
      actor_ids: [...form.actor_ids],
    });
  }

  const previewSrc = form.poster.trim() || '/Логотип.png';
  const isDisabled = loading || saving;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        <div className="col-12">
          <label className="form-label" htmlFor="title">
            Название
          </label>
          <input
            id="title"
            className={`form-control ${errors.title ? 'is-invalid' : ''}`}
            value={form.title}
            onChange={(event) => updateField('title', event.target.value)}
            placeholder="Например, Начало"
            disabled={isDisabled}
          />
          {errors.title ? <div className="invalid-feedback">{errors.title}</div> : null}
        </div>

        <div className="col-md-6">
          <label className="form-label" htmlFor="genre">
            Жанр
          </label>
          <select
            id="genre"
            className={`form-select ${errors.genre_id ? 'is-invalid' : ''}`}
            value={form.genre_id}
            onChange={(event) => updateField('genre_id', event.target.value)}
            disabled={isDisabled}
          >
            <option value="">Выберите жанр</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
          {errors.genre_id ? <div className="invalid-feedback">{errors.genre_id}</div> : null}
        </div>

        <div className="col-md-6">
          <label className="form-label" htmlFor="director">
            Режиссёр
          </label>
          <select
            id="director"
            className={`form-select ${errors.director_id ? 'is-invalid' : ''}`}
            value={form.director_id}
            onChange={(event) => updateField('director_id', event.target.value)}
            disabled={isDisabled}
          >
            <option value="">Выберите режиссёра</option>
            {directors.map((director) => (
              <option key={director.id} value={director.id}>
                {director.name}
              </option>
            ))}
          </select>
          {errors.director_id ? <div className="invalid-feedback">{errors.director_id}</div> : null}
        </div>

        <div className="col-md-6">
          <label className="form-label" htmlFor="year">
            Год выпуска
          </label>
          <input
            id="year"
            type="number"
            className={`form-control ${errors.year ? 'is-invalid' : ''}`}
            value={form.year}
            onChange={(event) => updateField('year', event.target.value)}
            disabled={isDisabled}
          />
          {errors.year ? <div className="invalid-feedback">{errors.year}</div> : null}
        </div>

        <div className="col-md-6">
          <label className="form-label" htmlFor="rating">
            Рейтинг
          </label>
          <input
            id="rating"
            type="number"
            min="0"
            max="10"
            step="0.1"
            className={`form-control ${errors.rating ? 'is-invalid' : ''}`}
            value={form.rating}
            onChange={(event) => updateField('rating', event.target.value)}
            disabled={isDisabled}
          />
          {errors.rating ? <div className="invalid-feedback">{errors.rating}</div> : null}
        </div>

        <div className="col-12">
          <label className="form-label" htmlFor="poster">
            Постер
          </label>
          <input
            id="poster"
            className={`form-control ${errors.poster ? 'is-invalid' : ''}`}
            value={form.poster}
            onChange={(event) => updateField('poster', event.target.value)}
            placeholder="/avatar.jpg или https://..."
            disabled={isDisabled}
          />
          {errors.poster ? <div className="invalid-feedback">{errors.poster}</div> : null}
        </div>

        <div className="col-12">
          <img className="poster-preview" src={previewSrc} alt="Предпросмотр постера" />
        </div>

        <div className="col-12">
          <label className="form-label" htmlFor="description">
            Описание
          </label>
          <textarea
            id="description"
            className={`form-control ${errors.description ? 'is-invalid' : ''}`}
            rows={4}
            value={form.description}
            onChange={(event) => updateField('description', event.target.value)}
            disabled={isDisabled}
          />
          {errors.description ? <div className="invalid-feedback">{errors.description}</div> : null}
        </div>

        <div className="col-12">
          <label className="form-label" htmlFor="award">
            Награда
          </label>
          <select
            id="award"
            className="form-select"
            value={form.award_id}
            onChange={(event) => updateField('award_id', event.target.value)}
            disabled={isDisabled}
          >
            <option value="">Без награды</option>
            {awards.map((award) => (
              <option key={award.id} value={award.id}>
                {award.title}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12">
          <span className="form-label d-block mb-2">Актёры</span>
          <div className="form-check-grid">
            {actors.map((actor) => (
              <label key={actor.id} className="form-check form-check-card">
                <input
                  className="form-check-input me-2"
                  type="checkbox"
                  checked={form.actor_ids.includes(actor.id)}
                  onChange={() => handleActorToggle(actor.id)}
                  disabled={isDisabled}
                />
                <span className="form-check-label">{actor.name}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="d-flex gap-2 mt-4">
        <button type="submit" className="btn btn-danger flex-fill" disabled={isDisabled}>
          {saving ? 'Сохранение...' : mode === 'edit' ? 'Сохранить изменения' : 'Добавить фильм'}
        </button>
        <button
          type="button"
          className="btn btn-outline-light flex-fill"
          onClick={onCancel}
          disabled={isDisabled}
        >
          Очистить
        </button>
      </div>
    </form>
  );
}
