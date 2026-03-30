(function () {
  const BASE = "https://api.themoviedb.org/3";
  const IMG_BASE = "https://image.tmdb.org/t/p/w500";
  const STORAGE_KEY = "tmdb_api_key";

  const movieRow = document.getElementById("movie-row");
  const statusText = document.getElementById("status-text");
  const loading = document.getElementById("loading");
  const status = document.getElementById("status");
  const rowSubtitle = document.getElementById("row-subtitle");

  function showLoading(isLoading) {
    loading.hidden = !isLoading;
    statusText.textContent = isLoading ? "불러오는 중…" : "";
  }

  function showError(message) {
    showLoading(false);
    status.classList.add("status--error");
    statusText.textContent = message;
    movieRow.hidden = true;
  }

  function posterUrl(path) {
    if (!path) {
      return "data:image/svg+xml," + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="750" viewBox="0 0 500 750"><rect fill="%23222" width="500" height="750"/><text x="50%" y="50%" fill="%23666" font-family="sans-serif" font-size="18" text-anchor="middle" dy=".3em">No image</text></svg>'
      );
    }
    return IMG_BASE + path;
  }

  function tmdbMovieUrl(id) {
    return "https://www.themoviedb.org/movie/" + id;
  }

  function getApiKey() {
    // API 키를 레포에 하드코딩하지 않기 위해, 사용자가 브라우저에서 1회 입력 후 로컬에 저장합니다.
    let key = window.localStorage.getItem(STORAGE_KEY);
    if (key && typeof key === "string") return key.trim();

    key = window.prompt("TMDB API Key를 입력하세요:");
    if (!key) return "";

    key = key.trim();
    window.localStorage.setItem(STORAGE_KEY, key);
    return key;
  }

  async function fetchNowPlaying() {
    const API_KEY = getApiKey();
    if (!API_KEY) {
      throw new Error("TMDB API Key가 필요합니다. 페이지를 새로고침 후 키를 입력해주세요.");
    }

    const url =
      BASE +
      "/movie/now_playing?api_key=" +
      encodeURIComponent(API_KEY) +
      "&language=ko-KR&page=1";

    const res = await fetch(url);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(
        err.status_message || "영화 정보를 불러오지 못했습니다. (" + res.status + ")"
      );
    }
    return res.json();
  }

  function renderMovies(data) {
    const results = data.results || [];
    rowSubtitle.textContent =
      results.length > 0
        ? "총 " + results.length + "편 (한국·글로벌 극장 기준 데이터)"
        : "표시할 영화가 없습니다.";

    movieRow.innerHTML = "";
    results.forEach(function (movie) {
      const a = document.createElement("a");
      a.className = "movie-card";
      a.href = tmdbMovieUrl(movie.id);
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", movie.title + " 상세 정보");

      const wrap = document.createElement("div");
      wrap.className = "movie-card__poster-wrap";
      const img = document.createElement("img");
      img.className = "movie-card__poster";
      img.alt = "";
      img.loading = "lazy";
      img.src = posterUrl(movie.poster_path);
      img.width = 500;
      img.height = 750;
      wrap.appendChild(img);

      const body = document.createElement("div");
      body.className = "movie-card__body";
      const h3 = document.createElement("h3");
      h3.className = "movie-card__title";
      h3.textContent = movie.title || movie.original_title || "제목 없음";
      body.appendChild(h3);

      a.appendChild(wrap);
      a.appendChild(body);
      movieRow.appendChild(a);
    });

    showLoading(false);
    statusText.textContent = "";
    movieRow.hidden = false;
  }

  fetchNowPlaying()
    .then(renderMovies)
    .catch(function (err) {
      console.error(err);
      showError(err.message || "알 수 없는 오류가 발생했습니다.");
    });

  showLoading(true);
})();
