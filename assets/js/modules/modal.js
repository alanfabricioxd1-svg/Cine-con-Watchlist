import { MOVIES } from './data.js';
import { storage } from './storage.js';
import { starsHTML } from './rating.js';

// ventana flotante 
let modalInstance = null;

export function initModal() {
    const modalEl = document.getElementById('movieModal');
    modalInstance = new bootstrap.Modal(modalEl);
}

export function openMovieModal(id) {
    const movie = MOVIES.find(m => m.id === Number(id));
    if (!movie) return;

    document.getElementById('modalTitle').textContent = movie.title;
    const inFav = storage.isInWatchlist(movie.id);

    document.getElementById('modalBody').innerHTML = `
        <!-- Tráiler con bordes redondeados -->
        <div class="ratio ratio-16x9 mb-3 rounded overflow-hidden shadow">
            <iframe src="https://www.youtube.com/embed/${movie.trailer}" title="Trailer" allowfullscreen></iframe>
        </div>

        <!-- Info y Etiquetas -->
        <div class="d-flex flex-wrap gap-2 mb-3 align-items-center">
            <span class="badge bg-warning text-dark fs-6"><i class="bi bi-star-fill"></i> ${movie.rating}</span>
            <span class="badge bg-secondary fs-6">${movie.year}</span>
            ${movie.genres.map(g => `<span class="badge bg-danger fs-6">${g}</span>`).join('')}
        </div>
        
        <p class="fs-6 text-light opacity-75">${movie.synopsis}</p>
        
        <!-- Calificación -->
        <div class="mb-4 bg-dark p-2 rounded border border-secondary d-inline-block">
            <span class="text-secondary small me-2">Tu calificación:</span>
            ${starsHTML(movie.id, true)}
        </div>

        <!-- Botones de Acción JUNTOS -->
        <div class="d-flex gap-2 mt-2">
            <button class="btn btn-danger flex-grow-1 py-2 fw-bold" data-book="${movie.id}">
                <i class="bi bi-ticket-perforated-fill me-1"></i> Comprar Entradas
            </button>
            <button class="btn ${inFav ? 'btn-outline-danger' : 'btn-outline-light'} flex-grow-1 py-2 fw-bold" data-fav="${movie.id}">
                <i class="bi ${inFav ? 'bi-bookmark-heart-fill' : 'bi-bookmark-heart'} me-1"></i>
                ${inFav ? 'Quitar de Mi Lista' : 'Agregar a Mi Lista'}
            </button>
        </div>
    `;

    modalInstance.show();
}