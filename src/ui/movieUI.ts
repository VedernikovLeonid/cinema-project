import type { MovieWithRelations, Genre, Director, Actor, Award, ID } from '../types/models.js';

/**
 * Интерфейс для данных формы фильма
 */
export interface MovieFormData {
  title: string;
  genre_id: ID;
  director_id: ID;
  award_id: ID | null;
  year: number;
  description: string;
  poster: string;
  rating: number;
  actor_ids: ID[];
}

/**
 * Шаблон карточки фильма
 */
export function renderMovieCard(movie: MovieWithRelations): string {
  const posterUrl = movie.poster.startsWith('http')
    ? movie.poster
    : movie.poster;

  const actorsList = movie.actors?.map((a) => a.name).join(', ') || 'Не указаны';
  const awardInfo = movie.award?.title || 'Нет наград';

  return `
    <div class="col">
      <div class="card h-100 movie-card" data-movie-id="${movie.id}">
        <img
          src="${posterUrl}"
          class="card-img-top"
          alt="${movie.title}"
          onerror="this.src='Логотип.png'"
        />
        <div class="card-body">
          <h3 class="card-title text-danger">${movie.title}</h3>
          <p class="card-text">
            <strong><i class="bi bi-tags"></i> Жанр:</strong>
            ${movie.genre?.name || 'Не указан'}<br />
            <strong><i class="bi bi-calendar"></i> Год:</strong>
            ${movie.year}<br />
            <strong><i class="bi bi-camera-reels"></i> Режиссёр:</strong>
            ${movie.director?.name || 'Не указан'}<br />
            <strong><i class="bi bi-people"></i> Актёры:</strong>
            ${actorsList}<br />
            <strong><i class="bi bi-trophy"></i> Награда:</strong>
            ${awardInfo}
          </p>
          <p class="card-text">
            ${movie.description}
          </p>
        </div>
        <div class="card-footer bg-transparent border-0 pb-3">
          <a href="movie.html?film=${movie.id}" class="btn btn-danger me-2">
            <i class="bi bi-info-circle"></i> Подробнее
          </a>
          <a href="movie-form.html?edit=${movie.id}" class="btn btn-outline-danger">
            <i class="bi bi-pencil"></i> Редактировать
          </a>
          <button class="btn btn-outline-warning btn-delete ms-2" data-id="${movie.id}">
            <i class="bi bi-trash"></i> Удалить
          </button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Шаблон опции для select
 */
export function renderOption<T extends { id: ID; name: string }>(
  item: T,
  selectedId?: ID
): string {3
  const selected = item.id === selectedId ? 'selected' : '';
  return `<option value="${item.id}" ${selected}>${item.name}</option>`;
}

/**
 * Шаблон списка жанров для select
 */
export function renderGenreOptions(genres: Genre[], selectedId?: ID): string {
  return genres.map((g) => renderOption(g, selectedId)).join('');
}

/**
 * Шаблон списка режиссеров для select
 */
export function renderDirectorOptions(
  directors: Director[],
  selectedId?: ID
): string {
  return directors.map((d) => renderOption(d, selectedId)).join('');
}

/**
 * Шаблон чекбокса актёра
 */
export function renderActorCheckbox(
  actor: Actor,
  selectedIds: ID[] = []
): string {
  const checked = selectedIds.includes(actor.id) ? 'checked' : '';
  return `
    <div class="form-check">
      <input
        class="form-check-input actor-checkbox"
        type="checkbox"
        value="${actor.id}"
        id="actor-${actor.id}"
        ${checked}
      />
      <label class="form-check-label" for="actor-${actor.id}">
        ${actor.name} (${actor.nationality}, ${actor.birthYear})
      </label>
    </div>
  `;
}

/**
 * Шаблон списка актёров для формы
 */
export function renderActorCheckboxes(
  actors: Actor[],
  selectedIds: ID[] = []
): string {
  return actors.map((a) => renderActorCheckbox(a, selectedIds)).join('');
}

/**
 * Шаблон списка наград для select
 */
export function renderAwardOptions(
  awards: Award[],
  selectedId?: ID | null
): string {
  return awards.map((award) => {
    const selected = award.id === selectedId ? 'selected' : '';
    return `<option value="${award.id}" ${selected}>${award.title} (${award.year})</option>`;
  }).join('');
}

/**
 * Шаблон формы для создания/редактирования фильма
 */
export function renderMovieForm(
  genres: Genre[],
  directors: Director[],
  actors: Actor[],
  awards: Award[],
  movie?: MovieWithRelations
): string {
  const isEdit = !!movie;
  const title = isEdit ? 'Редактировать фильм' : 'Добавить фильм';
  const buttonText = isEdit ? 'Сохранить изменения' : 'Добавить фильм';
  const buttonIcon = isEdit ? 'bi-pencil' : 'bi-plus-lg';

  const selectedActorIds = movie?.actors?.map((a) => a.id) || [];

  return `
    <div class="row mt-5">
      <div class="col-12">
        <h2 class="text-danger mb-4">
          <i class="bi ${isEdit ? 'bi-pencil' : 'bi-plus-circle'}"></i> ${title}
        </h2>
        <div class="card bg-dark text-white">
          <div class="card-body">
            <form id="movieForm" class="needs-validation" novalidate>
              <input type="hidden" id="movieId" value="${movie?.id || ''}" />

              <div class="row">
                <div class="col-md-6 mb-3">
                  <label for="movieTitle" class="form-label">
                    <i class="bi bi-film"></i> Название
                  </label>
                  <input
                    type="text"
                    class="form-control"
                    id="movieTitle"
                    value="${movie?.title || ''}"
                    required
                  />
                  <div class="invalid-feedback">
                    Введите название фильма
                  </div>
                </div>
                <div class="col-md-6 mb-3">
                  <label for="movieGenre" class="form-label">
                    <i class="bi bi-tags"></i> Жанр
                  </label>
                  <select
                    class="form-select"
                    id="movieGenre"
                    required
                  >
                    <option value="">Выберите жанр</option>
                    ${renderGenreOptions(genres, movie?.genre_id)}
                  </select>
                  <div class="invalid-feedback">Выберите жанр</div>
                </div>
              </div>

              <div class="row">
                <div class="col-md-4 mb-3">
                  <label for="movieYear" class="form-label">
                    <i class="bi bi-calendar"></i> Год
                  </label>
                  <input
                    type="number"
                    class="form-control"
                    id="movieYear"
                    min="1900"
                    max="2026"
                    value="${movie?.year || ''}"
                    required
                  />
                  <div class="invalid-feedback">
                    Введите корректный год
                  </div>
                </div>
                <div class="col-md-8 mb-3">
                  <label for="movieDirector" class="form-label">
                    <i class="bi bi-camera-reels"></i> Режиссёр
                  </label>
                  <select
                    class="form-select"
                    id="movieDirector"
                    required
                  >
                    <option value="">Выберите режиссёра</option>
                    ${renderDirectorOptions(directors, movie?.director_id)}
                  </select>
                  <div class="invalid-feedback">Выберите режиссёра</div>
                </div>
              </div>

              <div class="mb-3">
                <label for="movieAward" class="form-label">
                  <i class="bi bi-trophy"></i> Награда (один-к-одному)
                </label>
                <select
                  class="form-select"
                  id="movieAward"
                >
                  <option value="">Без награды</option>
                  ${renderAwardOptions(awards, movie?.award_id)}
                </select>
              </div>

              <div class="mb-3">
                <label class="form-label">
                  <i class="bi bi-people"></i> Актёры (многие-ко-многим)
                </label>
                <div class="border border-secondary rounded p-3" style="max-height: 200px; overflow-y: auto;">
                  ${renderActorCheckboxes(actors, selectedActorIds)}
                </div>
              </div>

              <div class="mb-3">
                <label for="movieDescription" class="form-label">
                  <i class="bi bi-text-paragraph"></i> Описание
                </label>
                <textarea
                  class="form-control"
                  id="movieDescription"
                  rows="3"
                  required
                >${movie?.description || ''}</textarea>
                <div class="invalid-feedback">Введите описание</div>
              </div>

              <div class="mb-3">
                <label for="moviePoster" class="form-label">
                  <i class="bi bi-image"></i> URL постера
                </label>
                <input
                  type="url"
                  class="form-control"
                  id="moviePoster"
                  placeholder="https://example.com/poster.jpg"
                  value="${movie?.poster || ''}"
                />
              </div>

              <div class="mb-3">
                <label for="movieRating" class="form-label">
                  <i class="bi bi-star"></i> Рейтинг
                </label>
                <input
                  type="number"
                  class="form-control"
                  id="movieRating"
                  min="0"
                  max="10"
                  step="0.1"
                  value="${movie?.rating || ''}"
                />
              </div>

              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-danger">
                  <i class="bi ${buttonIcon}"></i> ${buttonText}
                </button>
                <button type="button" class="btn btn-secondary" id="cancelFormBtn">
                  <i class="bi bi-x-lg"></i> Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Показать уведомление (toast)
 */
export function showToast(message: string, type: 'success' | 'error' = 'success'): void {
  const toastContainer =
    document.querySelector('.toast-container') || createToastContainer();

  const toastId = `toast-${Date.now()}`;
  const bgClass = type === 'success' ? 'bg-success' : 'bg-danger';
  const icon = type === 'success' ? 'bi-check-circle' : 'bi-exclamation-triangle';

  const toastHtml = `
    <div id="${toastId}" class="toast align-items-center text-white ${bgClass} border-0" role="alert">
      <div class="d-flex">
        <div class="toast-body">
          <i class="bi ${icon}"></i> ${message}
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    </div>
  `;

  toastContainer.insertAdjacentHTML('beforeend', toastHtml);

  const toastElement = document.getElementById(toastId) as HTMLElement;
  const toast = new bootstrap.Toast(toastElement);
  toast.show();

  toastElement.addEventListener('hidden.bs.toast', () => {
    toastElement.remove();
  });
}

/**
 * Создать контейнер для toast уведомлений
 */
function createToastContainer(): HTMLElement {
  const container = document.createElement('div');
  container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
  container.style.zIndex = '9999';
  document.body.appendChild(container);
  return container;
}

/**
 * Показать модальное окно подтверждения
 */
export function showConfirmDialog(
  title: string,
  message: string
): Promise<boolean> {
  return new Promise((resolve) => {
    const modalId = `modal-${Date.now()}`;

    const modalHtml = `
      <div class="modal fade" id="${modalId}" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content bg-dark border border-secondary">
            <div class="modal-header border-bottom border-secondary">
              <h5 class="modal-title text-danger">${title}</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <p>${message}</p>
            </div>
            <div class="modal-footer border-top border-secondary">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Отмена</button>
              <button type="button" class="btn btn-danger" id="confirmDeleteBtn">Удалить</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    const modalElement = document.getElementById(modalId) as HTMLElement;
    const modal = new bootstrap.Modal(modalElement);

    modalElement.addEventListener('shown.bs.modal', () => {
      const confirmBtn = document.getElementById('confirmDeleteBtn');
      const cancelBtn = modalElement.querySelector('[data-bs-dismiss="modal"]');

      confirmBtn?.addEventListener('click', () => {
        resolve(true);
        modal.hide();
      });

      cancelBtn?.addEventListener('click', () => {
        resolve(false);
      });

      modalElement.addEventListener('hidden.bs.modal', () => {
        modalElement.remove();
      });
    });

    modal.show();
  });
}
