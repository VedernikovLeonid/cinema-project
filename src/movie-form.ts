import { MovieService } from './services/movieService.js';
import { renderMovieForm, showToast } from './ui/movieUI.js';
import type { MovieWithRelations, Genre, Director } from './types/models.js';

/**
 * Приложение для страницы формы фильма
 */
class MovieFormApp {
  private movieService: MovieService;
  private genres: Genre[] = [];
  private directors: Director[] = [];
  private isEditMode: boolean = false;
  private editingMovieId: number | null = null;

  constructor() {
    this.movieService = new MovieService();
  }

  /**
   * Инициализация приложения
   */
  async init(): Promise<void> {
    await this.loadData();
    this.checkEditMode();
    this.bindEvents();
  }

  /**
   * Загрузка данных с сервера
   */
  private async loadData(): Promise<void> {
    try {
      [this.genres, this.directors] = await Promise.all([
        this.movieService.getAllGenres(),
        this.movieService.getAllDirectors(),
      ]);
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
      showToast('Ошибка загрузки данных. Проверьте, запущен ли JSON сервер.', 'error');
    }
  }

  /**
   * Проверка режима редактирования через URL параметры
   */
  private checkEditMode(): void {
    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('edit');

    if (editId) {
      this.isEditMode = true;
      this.editingMovieId = parseInt(editId, 10);
      this.loadMovieForEdit(this.editingMovieId);
    } else {
      this.renderForm();
    }
  }

  /**
   * Загрузка фильма для редактирования
   */
  private async loadMovieForEdit(id: number): Promise<void> {
    try {
      const movie = await this.movieService.getMovieWithRelations(id);
      if (movie) {
        this.renderForm(movie);
        document.getElementById('formTitle')!.innerHTML =
          '<i class="bi bi-pencil"></i> Редактировать фильм';
        document.title = `CinemaPlus - Редактировать: ${movie.title}`;
      } else {
        showToast('Фильм не найден', 'error');
        setTimeout(() => {
          window.location.href = 'catalog.html';
        }, 2000);
      }
    } catch (error) {
      console.error('Ошибка загрузки фильма:', error);
      showToast('Ошибка загрузки фильма', 'error');
    }
  }

  /**
   * Отрисовка формы
   */
  private renderForm(movie?: MovieWithRelations): void {
    const formContainer = document.getElementById('movieFormContainer');
    if (formContainer) {
      formContainer.innerHTML = renderMovieForm(this.genres, this.directors, movie);
    }
  }

  /**
   * Привязка обработчиков событий
   */
  private bindEvents(): void {
    document.addEventListener('submit', (e) => {
      const form = e.target as HTMLFormElement;
      if (form.id === 'movieForm') {
        e.preventDefault();
        this.handleFormSubmit();
      }
    });

    document.getElementById('cancelFormBtn')?.addEventListener('click', () => {
      window.location.href = 'catalog.html';
    });
  }

  /**
   * Обработка отправки формы
   */
  private async handleFormSubmit(): Promise<void> {
    const form = document.getElementById('movieForm') as HTMLFormElement;
    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return;
    }

    const formData = {
      title: (document.getElementById('movieTitle') as HTMLInputElement).value.trim(),
      genre_id: (document.getElementById('movieGenre') as HTMLSelectElement).value,
      director_id: (document.getElementById('movieDirector') as HTMLSelectElement).value,
      year: (document.getElementById('movieYear') as HTMLInputElement).value,
      description: (document.getElementById('movieDescription') as HTMLTextAreaElement).value.trim(),
      poster: (document.getElementById('moviePoster') as HTMLInputElement).value.trim(),
      rating: (document.getElementById('movieRating') as HTMLInputElement).value,
    };

    const year = parseInt(formData.year, 10);
    if (year < 1900 || year > new Date().getFullYear()) {
      showToast('Пожалуйста, введите корректный год (1900 - текущий год)', 'error');
      return;
    }

    if (!formData.title || !formData.genre_id || !formData.director_id || !formData.description) {
      showToast('Заполните все обязательные поля', 'error');
      return;
    }

    const movieData = {
      title: formData.title,
      genre_id: parseInt(formData.genre_id, 10),
      director_id: parseInt(formData.director_id, 10),
      year,
      description: formData.description,
      poster: formData.poster || 'Логотип.png',
      rating: formData.rating ? parseFloat(formData.rating) : 0,
    };

    try {
      if (this.isEditMode && this.editingMovieId !== null) {
        await this.movieService.updateMovie(this.editingMovieId, movieData);
        showToast('Фильм успешно обновлён!');
      } else {
        await this.movieService.createMovie(movieData);
        showToast('Фильм успешно добавлен!');
      }

      window.location.href = 'catalog.html';
    } catch (error) {
      console.error('Ошибка сохранения фильма:', error);
      showToast('Ошибка сохранения фильма', 'error');
    }
  }
}

// Инициализация приложения после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
  const app = new MovieFormApp();
  app.init();
});
