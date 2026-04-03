
//CINESEARCH — app.js

const API_KEY = "c341853a"; // Uses OMDb API
// ─────────────────────────────────────────────────────────────────────────────

const BASE_URL = `https://www.omdbapi.com/?apikey=${API_KEY}`;

// ─── DOM REFS ────────────────────────────────────────────────────────────────
const searchInput    = document.getElementById("searchInput");
const searchBtn      = document.getElementById("searchBtn");
const moviesGrid     = document.getElementById("moviesGrid");
const trendingSection= document.getElementById("trendingSection");
const trendingGrid   = document.getElementById("trendingGrid");
const loader         = document.getElementById("loader");
const statusMsg      = document.getElementById("statusMsg");
const resultsHeader  = document.getElementById("resultsHeader");
const resultsCount   = document.getElementById("resultsCount");
const sortSelect     = document.getElementById("sortSelect");
const modal          = document.getElementById("modal");
const modalBody      = document.getElementById("modalBody");
const modalClose     = document.getElementById("modalClose");
const modalBackdrop  = document.getElementById("modalBackdrop");
const chips          = document.querySelectorAll(".chip");

// ─── STATE ───────────────────────────────────────────────────────────────────
let allMovies = [];   // holds current search results for sorting

// ─── UTILITY: FETCH WRAPPER ──────────────────────────────────────────────────
async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Network error: ${res.status}`);
  return res.json();
}

// ─── SEARCH ──────────────────────────────────────────────────────────────────
async function searchMovies(query) {
  if (!query.trim()) return;

  // Reset UI
  showLoader(true);
  hideStatus();
  moviesGrid.innerHTML = "";
  trendingSection.classList.add("hidden");
  resultsHeader.classList.add("hidden");
  sortSelect.value = "none";

  try {
    // OMDb search returns up to 10 results per page
    // We fetch page 1 (and optionally page 2 for more results)
    const [page1, page2] = await Promise.all([
      fetchJSON(`${BASE_URL}&s=${encodeURIComponent(query)}&type=movie&page=1`),
      fetchJSON(`${BASE_URL}&s=${encodeURIComponent(query)}&type=movie&page=2`)
    ]);

    if (page1.Response === "False") {
      showStatus(`😕 No movies found for "<strong>${query}</strong>" — try a different title.`);
      showLoader(false);
      return;
    }

    // Merge results (filter duplicates)
    const ids = new Set();
    const combined = [...(page1.Search || []), ...(page2.Search || [])]
      .filter(m => { if (ids.has(m.imdbID)) return false; ids.add(m.imdbID); return true; });

    // Enrich each movie with full details (ratings, plot, etc.)
    // We batch these requests using Promise.allSettled for resilience
    const enriched = await Promise.allSettled(
      combined.map(m => fetchJSON(`${BASE_URL}&i=${m.imdbID}&plot=short`))
    );

    allMovies = enriched
      .filter(r => r.status === "fulfilled" && r.value.Response !== "False")
      .map(r => r.value);

    showLoader(false);
    renderMovies(allMovies, moviesGrid);

    // Show results count + sort bar
    resultsHeader.classList.remove("hidden");
    resultsCount.textContent = `${allMovies.length} result${allMovies.length !== 1 ? "s" : ""} for "${query}"`;

  } catch (err) {
    showLoader(false);

    // Check if user forgot to set API key
    if (API_KEY === "YOUR_OMDB_API_KEY") {
      showStatus("⚠️ API key not set. Open <code>app.js</code> and replace <code>YOUR_OMDB_API_KEY</code> with your free key from <a href='https://www.omdbapi.com/apikey.aspx' target='_blank'>omdbapi.com</a>.");
    } else {
      showStatus("⚠️ Something went wrong. Check your internet connection or API key.");
    }
    console.error(err);
  }
}

// ─── RENDER GRID ─────────────────────────────────────────────────────────────
function renderMovies(movies, container) {
  container.innerHTML = "";

  if (!movies.length) {
    showStatus("No results to display.");
    return;
  }

  movies.forEach((movie, i) => {
    const card = createCard(movie, i);
    container.appendChild(card);
  });
}

// ─── CREATE CARD ─────────────────────────────────────────────────────────────
function createCard(movie, index = 0) {
  const card = document.createElement("div");
  card.className = "movie-card";
  card.style.animationDelay = `${index * 40}ms`;

  const hasPoster = movie.Poster && movie.Poster !== "N/A";
  const rating    = parseFloat(movie.imdbRating) || null;
  const year      = movie.Year || "—";

  card.innerHTML = `
    ${hasPoster
      ? `<img class="card-poster" src="${movie.Poster}" alt="${movie.Title}" loading="lazy">`
      : `<div class="card-poster no-poster">🎬</div>`
    }
    <div class="card-info">
      <p class="card-title" title="${movie.Title}">${movie.Title}</p>
      <div class="card-meta">
        <span>${year}</span>
        ${rating ? `<span class="card-rating">${rating}</span>` : ""}
      </div>
    </div>
  `;

  card.addEventListener("click", () => openModal(movie));
  return card;
}

// ─── MODAL ───────────────────────────────────────────────────────────────────
async function openModal(movie) {
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  // Fetch full details if not already present
  let data = movie;
  if (!movie.Plot || movie.Plot === "N/A") {
    try {
      data = await fetchJSON(`${BASE_URL}&i=${movie.imdbID}&plot=full`);
    } catch { /* use what we have */ }
  }

  const hasPoster = data.Poster && data.Poster !== "N/A";
  const genres    = data.Genre ? data.Genre.split(", ") : [];
  const rating    = parseFloat(data.imdbRating) || null;
  const votes     = data.imdbVotes !== "N/A" ? data.imdbVotes : "—";
  const runtime   = data.Runtime !== "N/A" ? data.Runtime : "—";
  const director  = data.Director !== "N/A" ? data.Director : "—";

  modalBody.innerHTML = `
    <div class="modal-inner">
      ${hasPoster
        ? `<img class="modal-poster" src="${data.Poster}" alt="${data.Title}">`
        : `<div class="modal-poster no-poster">🎬</div>`
      }
      <div class="modal-details">
        <h2 class="modal-title">${data.Title}</h2>
        <p class="modal-year">${data.Year} · ${data.Rated || "Not Rated"} · ${runtime}</p>

        <div class="modal-tags">
          ${genres.map(g => `<span class="modal-tag">${g}</span>`).join("")}
        </div>

        <p class="modal-plot">${data.Plot && data.Plot !== "N/A" ? data.Plot : "No synopsis available."}</p>

        <div class="modal-stats">
          <div class="stat-box">
            <p class="stat-label">IMDb Rating</p>
            <p class="stat-value gold">${rating ? `★ ${rating} / 10` : "N/A"}</p>
          </div>
          <div class="stat-box">
            <p class="stat-label">Votes</p>
            <p class="stat-value">${votes}</p>
          </div>
          <div class="stat-box">
            <p class="stat-label">Director</p>
            <p class="stat-value">${director}</p>
          </div>
          <div class="stat-box">
            <p class="stat-label">Cast</p>
            <p class="stat-value">${data.Actors !== "N/A" ? data.Actors : "—"}</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

function closeModal() {
  modal.classList.add("hidden");
  document.body.style.overflow = "";
}

// ─── SORT ────────────────────────────────────────────────────────────────────
function sortMovies(criteria) {
  if (!allMovies.length) return;

  const sorted = [...allMovies];

  if (criteria === "rating") {
    sorted.sort((a, b) => (parseFloat(b.imdbRating) || 0) - (parseFloat(a.imdbRating) || 0));
  } else if (criteria === "year") {
    sorted.sort((a, b) => (parseInt(b.Year) || 0) - (parseInt(a.Year) || 0));
  } else if (criteria === "title") {
    sorted.sort((a, b) => a.Title.localeCompare(b.Title));
  } else {
    renderMovies(allMovies, moviesGrid);
    return;
  }

  renderMovies(sorted, moviesGrid);
}

// ─── TRENDING (loaded on start) ───────────────────────────────────────────────
const TRENDING_TITLES = ["Inception", "Interstellar", "The Dark Knight", "Parasite", "Dune"];

async function loadTrending() {
  try {
    const results = await Promise.allSettled(
      TRENDING_TITLES.map(t => fetchJSON(`${BASE_URL}&t=${encodeURIComponent(t)}`))
    );

    const movies = results
      .filter(r => r.status === "fulfilled" && r.value.Response !== "False")
      .map(r => r.value);

    renderMovies(movies, trendingGrid);
  } catch (err) {
    console.warn("Could not load trending movies:", err);
  }
}

// ─── UI HELPERS ──────────────────────────────────────────────────────────────
function showLoader(show) {
  loader.classList.toggle("hidden", !show);
}

function showStatus(html) {
  statusMsg.innerHTML = html;
  statusMsg.classList.remove("hidden");
}

function hideStatus() {
  statusMsg.classList.add("hidden");
}

// ─── EVENT LISTENERS ─────────────────────────────────────────────────────────

// Search button click
searchBtn.addEventListener("click", () => searchMovies(searchInput.value));

// Enter key in input
searchInput.addEventListener("keydown", e => {
  if (e.key === "Enter") searchMovies(searchInput.value);
});

// Live search (debounced — waits 400ms after user stops typing)
let debounceTimer;
searchInput.addEventListener("input", () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    if (searchInput.value.length >= 3) searchMovies(searchInput.value);
  }, 400);
});

// Genre chip buttons
chips.forEach(chip => {
  chip.addEventListener("click", () => {
    chips.forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    searchInput.value = chip.dataset.query;
    searchMovies(chip.dataset.query);
  });
});

// Sort dropdown
sortSelect.addEventListener("change", () => sortMovies(sortSelect.value));

// Modal close
modalClose.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", closeModal);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

// ─── INIT ────────────────────────────────────────────────────────────────────
loadTrending();
