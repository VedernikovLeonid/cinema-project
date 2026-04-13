import { MovieService } from './services/movieService.js';
import { renderMovieCard, showToast, showConfirmDialog } from './ui/movieUI.js';
import type { MovieWithRelations, ID } from './types/models.js';

/**
 * Главное приложение CinemaPlus
 * Управляет CRUD операциями с фильмами
 * 
 * Связи:
 * - movies <-> genres: один-ко-многим
 * - movies <-> directors: один-ко-многим
 * - movies <-> actors: многие-ко-многим (через movie_actors)
 * - movies <-> awards: один-к-одному
 */
class CinemaApp {
  private movieService: MovieService;
  private movies: MovieWithRelations[] = [];

  constructor() {
    this.movieService = new MovieService();
  }

  /**
   * Инициализация приложения
   */
  async init(): Promise<void> {
    await this.loadData();
    this.bindEvents();
    this.render();
  }

  /**
   * Загрузка данных с сервера
   */
  private async loadData(): Promise<void> {
    try {
      this.movies = await this.movieService.getAllMoviesWithRelations();
      console.log('Данные загружены:', {
        movies: this.movies.length,
        actors: this.movies.reduce((sum, m) => sum + (m.actors?.length || 0), 0),
        awards: this.movies.filter((m) => m.award).length,
      });
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
      showToast('Ошибка загрузки данных. Проверьте, запущен ли JSON сервер.', 'error');
    }
  }

  /**
   * Привязка обработчиков событий
   */
  private bindEvents(): void {
    // Обработчик кнопки "Добавить фильм" - переход на отдельную страницу
    document.getElementById('addMovieBtn')?.addEventListener('click', () => {
      window.location.href = 'movie-form.html';
    });

    // Делегирование событий для кнопок удаления
    document.querySelector('.movie-list')?.addEventListener('click', async (e) => {
      const target = e.target as HTMLElement;
      const deleteBtn = target.closest('.btn-delete');

      if (deleteBtn instanceof HTMLElement) {
        const id = deleteBtn.getAttribute('data-id');
        if (!id) return;
        await this.confirmDelete(id);
      }
    });
  }

  /**
   * Отрисовка приложения
   */
  private render(): void {
    this.renderMovieList();
  }

  /**
   * Отрисовка списка фильмов
   */
  private renderMovieList(): void {
    const movieList = document.querySelector('.movie-list');
    if (!movieList) return;

    if (this.movies.length === 0) {
      movieList.innerHTML = `
        <div class="col-12 text-center py-5">
          <i class="bi bi-film display-1 text-muted"></i>
          <p class="text-muted mt-3">Фильмы не найдены</p>
          <button class="btn btn-danger mt-2" id="addFirstMovieBtn">
            <i class="bi bi-plus-lg"></i> Добавить первый фильм
          </button>
        </div>
      `;

      document.getElementById('addFirstMovieBtn')?.addEventListener('click', () => {
        window.location.href = 'movie-form.html';
      });
      return;
    }

    movieList.innerHTML = this.movies
      .map((movie) => renderMovieCard(movie))
      .join('');
  }

  /**
   * Подтверждение удаления
   */
  private async confirmDelete(id: ID): Promise<void> {
    const movie = this.movies.find((m) => m.id === id);
    if (!movie) return;

    const confirmed = await showConfirmDialog(
      'Удаление фильма',
      `Вы действительно хотите удалить фильм "${movie.title}"?`
    );

    if (confirmed) {
      await this.deleteMovie(id);
    }
  }

  private async deleteMovie(id: ID): Promise<void> {
    try {
      await this.movieService.deleteMovie(id);
      this.movies = this.movies.filter((m) => m.id !== id);
      this.renderMovieList();
      showToast('Фильм успешно удалён!');
    } catch (error) {
      console.error('Ошибка удаления фильма:', error);
      showToast('Ошибка удаления фильма', 'error');
    }
  }
}

// Инициализация приложения после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
  const app = new CinemaApp();
  app.init();
});
