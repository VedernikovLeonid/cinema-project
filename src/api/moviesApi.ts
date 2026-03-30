import type { Movie, Genre, Director, CreateMovieDto, UpdateMovieDto } from '../types/models.js';

const API_BASE_URL = 'http://localhost:3001';

/**
 * Базовый класс для API запросов
 */
export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Выполнение GET запроса
   */
  protected async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Выполнение POST запроса
   */
  protected async post<T>(endpoint: string, data: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Выполнение PUT запроса
   */
  protected async put<T>(endpoint: string, data: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Выполнение PATCH запроса
   */
  protected async patch<T>(endpoint: string, data: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Выполнение DELETE запроса
   */
  protected async delete(endpoint: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
  }
}

/**
 * API клиент для работы с фильмами
 */
export class MoviesApi extends ApiClient {
  private readonly endpoint = '/movies';

  /**
   * Получить все фильмы
   */
  async getAll(): Promise<Movie[]> {
    return this.get<Movie[]>(this.endpoint);
  }

  /**
   * Получить фильм по ID
   */
  async getById(id: number): Promise<Movie> {
    return this.get<Movie>(`${this.endpoint}/${id}`);
  }

  /**
   * Создать новый фильм
   */
  async create(data: CreateMovieDto): Promise<Movie> {
    return this.post<Movie>(this.endpoint, data);
  }

  /**
   * Обновить фильм
   */
  async update(id: number, data: UpdateMovieDto): Promise<Movie> {
    return this.put<Movie>(`${this.endpoint}/${id}`, data);
  }

  /**
   * Удалить фильм
   */
  async deleteById(id: number): Promise<void> {
    return super.delete(`${this.endpoint}/${id}`);
  }
}

/**
 * API клиент для работы с жанрами
 */
export class GenresApi extends ApiClient {
  private readonly endpoint = '/genres';

  /**
   * Получить все жанры
   */
  async getAll(): Promise<Genre[]> {
    return this.get<Genre[]>(this.endpoint);
  }

  /**
   * Получить жанр по ID
   */
  async getById(id: number): Promise<Genre> {
    return this.get<Genre>(`${this.endpoint}/${id}`);
  }
}

/**
 * API клиент для работы с режиссерами
 */
export class DirectorsApi extends ApiClient {
  private readonly endpoint = '/directors';

  /**
   * Получить всех режиссеров
   */
  async getAll(): Promise<Director[]> {
    return this.get<Director[]>(this.endpoint);
  }

  /**
   * Получить режиссера по ID
   */
  async getById(id: number): Promise<Director> {
    return this.get<Director>(`${this.endpoint}/${id}`);
  }
}
