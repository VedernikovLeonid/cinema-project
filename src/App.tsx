import { MovieForm } from './components/MovieForm.js';
import { MovieList } from './components/MovieList.js';
import { SectionCard } from './components/SectionCard.js';
import { useMoviesManager } from './hooks/useMoviesManager.js';

function getPosterPath(poster: string): string {
  return poster.startsWith('http') ? poster : `/${poster}`;
}

export default function App() {
  const {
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
  } = useMoviesManager();

  const featuredMovie = selectedMovie ?? movies[0] ?? null;
  const averageRating =
    movies.length > 0
      ? (movies.reduce((sum, movie) => sum + movie.rating, 0) / movies.length).toFixed(1)
      : '0.0';

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container py-3">
          <div className="d-flex align-items-center gap-3">
            <img className="brand-logo" src="/Логотип.png" alt="CinemaPlus" />
            <div>
              <strong className="d-block fs-5">CinemaPlus</strong>
              <span className="muted-text">Онлайн-кинотеатр и каталог фильмов</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container py-4">
        <section className="hero">
          <div className="hero__panel">
            <div className="row g-4 align-items-center">
              <div className="col-lg-7">
                <div className="hero__eyebrow">Популярные фильмы и удобное управление каталогом</div>
                <h1>CinemaPlus</h1>
                <p className="hero__lead mb-0">
                  Просматривайте карточки фильмов, добавляйте новые записи, редактируйте
                  сведения и поддерживайте каталог в актуальном состоянии на одной странице.
                </p>
              </div>
              <div className="col-lg-5">
                <div className="stats-grid">
                  <div className="stat-card">
                    <span className="stat-card__value">{movies.length}</span>
                    <span className="muted-text">Фильмов в каталоге</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-card__value">{directors.length}</span>
                    <span className="muted-text">Режиссёров в базе</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-card__value">{averageRating}</span>
                    <span className="muted-text">Средний рейтинг</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {notice ? (
          <div
            className={`toast-message mb-4 p-3 ${
              notice.type === 'success' ? 'toast-message--success' : 'toast-message--error'
            }`}
          >
            <div className="d-flex justify-content-between align-items-start gap-3">
              <div>
                <strong className="d-block mb-1">
                  {notice.type === 'success' ? 'Операция выполнена' : 'Есть проблема'}
                </strong>
                <span>{notice.text}</span>
              </div>
              <button type="button" className="btn btn-sm btn-outline-light" onClick={clearNotice}>
                Закрыть
              </button>
            </div>
          </div>
        ) : null}

        {error && !notice ? (
          <div className="toast-message toast-message--error mb-4 p-3">
            <strong className="d-block mb-1">Ошибка загрузки</strong>
            <span>{error}</span>
          </div>
        ) : null}

        <section className="section-block">
          <div className="row g-4 align-items-start">
            <div className="col-xl-7">
              <SectionCard
                title="Каталог фильмов"
                action={
                  <button type="button" className="btn btn-danger" onClick={startCreate}>
                    <i className="bi bi-plus-lg me-2" />
                    Добавить фильм
                  </button>
                }
              >
                <MovieList
                  movies={movies}
                  loading={loading}
                  onEdit={startEdit}
                  onDelete={deleteMovie}
                />
              </SectionCard>
            </div>

            <div className="col-xl-5">
              <SectionCard title={formMode === 'edit' ? 'Редактирование фильма' : 'Добавление фильма'}>
                <MovieForm
                  mode={formMode}
                  movie={selectedMovie}
                  genres={genres}
                  directors={directors}
                  actors={actors}
                  awards={awards}
                  loading={loading}
                  saving={saving}
                  onSubmit={submitMovie}
                  onCancel={cancelForm}
                />
              </SectionCard>
            </div>
          </div>
        </section>

        <section className="section-block">
          <SectionCard title="Карточка выбранного фильма">
            {featuredMovie ? (
              <div className="row g-4 align-items-start">
                <div className="col-lg-8">
                  <div className="detail-panel">
                    <h2 className="text-danger mb-3">{featuredMovie.title}</h2>
                    <p className="mb-2">
                      <strong><i className="bi bi-calendar me-2" />Год:</strong> {featuredMovie.year}
                    </p>
                    <p className="mb-2">
                      <strong><i className="bi bi-tags me-2" />Жанр:</strong>{' '}
                      {featuredMovie.genre?.name ?? 'Не указан'}
                    </p>
                    <p className="mb-2">
                      <strong><i className="bi bi-camera-reels me-2" />Режиссёр:</strong>{' '}
                      {featuredMovie.director?.name ?? 'Не указан'}
                    </p>
                    <p className="mb-2">
                      <strong><i className="bi bi-star-fill me-2" />Рейтинг:</strong>{' '}
                      {featuredMovie.rating.toFixed(1)}
                    </p>
                    <p className="mb-2">
                      <strong><i className="bi bi-trophy me-2" />Награда:</strong>{' '}
                      {featuredMovie.award?.title ?? 'Нет'}
                    </p>
                    <p className="mb-3">
                      <strong><i className="bi bi-people me-2" />В ролях:</strong>{' '}
                      {(featuredMovie.actors ?? []).map((actor) => actor.name).join(', ') || 'Не указаны'}
                    </p>
                    <p className="muted-text mb-4">{featuredMovie.description}</p>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => startEdit(featuredMovie.id)}
                      >
                        <i className="bi bi-pencil-square me-2" />
                        Редактировать
                      </button>
                      <button type="button" className="btn btn-outline-light" onClick={startCreate}>
                        Новый фильм
                      </button>
                    </div>
                  </div>
                </div>
                <div className="col-lg-4">
                  <img
                    className="detail-poster"
                    src={getPosterPath(featuredMovie.poster)}
                    alt={featuredMovie.title}
                  />
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <i className="bi bi-film fs-1 text-danger d-block mb-3" />
                <p className="mb-0">Добавьте первый фильм, чтобы карточка появилась на странице.</p>
              </div>
            )}
          </SectionCard>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-4">
              <h3 className="h5 text-danger mb-3"><i className="bi bi-telephone me-2" />Контакты</h3>
              <p className="mb-2">+7 (999) 123-45-67</p>
              <p className="mb-2">info@cinemaplus.ru</p>
              <p className="mb-0">Москва, ул. Кино, д. 1</p>
            </div>
            <div className="col-md-4">
              <h3 className="h5 text-danger mb-3"><i className="bi bi-clock me-2" />Время работы</h3>
              <p className="mb-2">Круглосуточно</p>
              <p className="mb-0">Поддержка 24/7</p>
            </div>
            <div className="col-md-4">
              <h3 className="h5 text-danger mb-3"><i className="bi bi-share me-2" />Социальные сети</h3>
              <div className="d-flex gap-3 fs-4">
                <a href="#" aria-label="TikTok"><i className="bi bi-tiktok" /></a>
                <a href="#" aria-label="Instagram"><i className="bi bi-instagram" /></a>
                <a href="#" aria-label="Facebook"><i className="bi bi-facebook" /></a>
                <a href="#" aria-label="VK"><i className="bi bi-vk" /></a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
