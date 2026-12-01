import { MOVIES } from './data.js';
import { CONFIG } from '../config.js';
import { storage } from './storage.js';
import { POPCORN_ITEMS } from '../popcorn.js';

// dar forma visual a las peliculas
function movieCardHTML(movie) {
    const inFav = storage.isInWatchlist(movie.id);
    return `
        <div class="movie-card" data-id="${movie.id}">
            <button class="btn-fav ${inFav ? 'active' : ''}" data-fav="${movie.id}">
                <i class="bi ${inFav ? 'bi-bookmark-heart-fill' : 'bi-bookmark-heart'}"></i>
            </button>
            <img src="${movie.poster}" alt="${movie.title}" loading="lazy" onerror="this.src='https://via.placeholder.com/500x750/1a1a1a/666666?text=Sin+Imagen'">
            <div class="card-title">${movie.title}</div>
        </div>
    `;
}

export function renderHero(heroEl) {
    const featured = MOVIES[Math.floor(Math.random() * MOVIES.length)];
    const bg = featured.backdrop || 'https://via.placeholder.com/1920x1080/1a1a1a/666666?text=Sin+Fondo';
    heroEl.style.backgroundImage = `url(${bg})`;
    heroEl.innerHTML = `
        <div class="hero-content">
            <span class="badge bg-danger mb-2">Destacado</span>
            <h1 class="hero-title">${featured.title}</h1>
            <p class="text-light opacity-75">${featured.synopsis}</p>
            <div class="d-flex gap-2 mt-3">
                <button class="btn btn-light fw-bold" data-open="${featured.id}"><i class="bi bi-play-fill"></i> Ver más</button>
                <button class="btn btn-outline-light" data-fav="${featured.id}"><i class="bi bi-plus-lg"></i> Mi Lista</button>
            </div>
        </div>
    `;
}

export function renderRows(container) {
    const rowsHTML = CONFIG.GENRES.map(genre => {
        const movies = MOVIES.filter(m => m.genres.includes(genre));
        if (!movies.length) return '';
        return `<div class="genre-row"><h3>${genre}</h3><div class="row-scroll">${movies.map(movieCardHTML).join('')}</div></div>`;
    }).join('');
    container.innerHTML = rowsHTML;
}
export function renderGrid(container, movies) {
    if (!movies.length) {
        container.innerHTML = `<div class="col-12 text-center text-secondary py-5"><i class="bi bi-emoji-frown fs-1 d-block mb-2"></i><p>No hay películas para mostrar.</p></div>`;
        return;
    }
    container.innerHTML = movies.map(m => `<div class="col-6 col-sm-4 col-md-3 col-lg-2">${movieCardHTML(m)}</div>`).join('');
}

export function renderPopcorn(container) {
    container.innerHTML = POPCORN_ITEMS.map(item => `
        <div class="col-12 col-sm-6 col-md-4 col-lg-3">
            <div class="popcorn-card">
                
                <img src="${item.img}" alt="${item.name}" class="popcorn-img" onerror="this.src='https://via.placeholder.com/150?text=Sin+Foto'">
                
                <h5 class="mb-1 mt-3">${item.name}</h5>
                <p class="text-secondary small mb-2">${item.desc}</p>
                <div class="popcorn-price">${item.price.toFixed(2)}Bs</div>
                <button class="btn btn-outline-danger btn-sm mt-2" data-buy="${item.id}" data-name="${item.name}" data-price="${item.price}">
                    <i class="bi bi-cart-plus"></i> Agregar
                </button>
            </div>
        </div>
    `).join('');
}