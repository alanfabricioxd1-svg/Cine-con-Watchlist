import { renderHero, renderRows, renderGrid, renderPopcorn } from './modules/render.js';
import { initModal, openMovieModal } from './modules/modal.js';
import { renderWatchlist } from './modules/watchlist.js';
import { initSearch } from './modules/search.js';
import { storage } from './modules/storage.js';
import { showToast } from './modules/ui.js';
import { MOVIES } from './modules/data.js';
import { setRating, starsHTML } from './modules/rating.js';
import { openBookingModal } from './modules/booking.js';

// cuerpo de javascript

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initModal();

    renderHero(document.getElementById('hero'));
    renderRows(document.getElementById('sectionHome'));
    renderPopcorn(document.getElementById('popcornGrid'));
    renderWatchlist(document.getElementById('watchlistGrid'));

    initSearch((results) => {
        switchSection('search');
        renderGrid(document.getElementById('searchGrid'), results);
    });

    document.querySelectorAll('[data-section]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            switchSection(link.dataset.section);
        });
    });

    document.body.addEventListener('click', handleGlobalClick);
});

function switchSection(section) {
    console.log("Cambiando a la sección:", section); // <-- Esto nos dirá si el botón funciona

    ['home', 'watchlist', 'search', 'popcorn', 'tickets'].forEach(s => {
        const el = document.getElementById(`section${capitalize(s)}`);
        if (el) el.classList.toggle('d-none', s !== section);
    });
    
    document.querySelectorAll('[data-section]').forEach(l => {
        l.classList.toggle('active', l.dataset.section === section);
    });
    
    if (section === 'watchlist') {
        renderWatchlist(document.getElementById('watchlistGrid'));
    }
    
    if (section === 'tickets') {
        renderTickets(document.getElementById('ticketsGrid'));
    }
}
function renderTickets(container) {
    // Leemos del localStorage directo para evitar problemas
    const compras = JSON.parse(localStorage.getItem('historial_compras')) || [];
    
    if (compras.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center text-secondary py-5">
                <i class="bi bi-ticket-perforated fs-1 d-block mb-2"></i>
                <p>No tenés entradas compradas todavía. ¡Andá a ver una peli!</p>
            </div>`;
        return;
    }

    container.innerHTML = compras.map(c => `
        <div class="col-12 col-md-6 col-lg-4">
            <div class="card bg-dark text-light border-danger h-100 shadow-sm">
                <div class="card-header border-danger d-flex justify-content-between align-items-center">
                    <strong>Ticket #${c.id_ticket || '000'}</strong>
                    <span class="badge bg-danger">${c.fecha || 'Hoy'}</span>
                </div>
                <div class="card-body">
                    <h5 class="card-title text-warning">${c.title}</h5>
                    <p class="mb-1"><i class="bi bi-clock me-2"></i> ${c.horario} hs</p>
                    <p class="mb-1"><i class="bi bi-person-video me-2"></i> ${c.cantidad} entrada(s)</p>
                    <p class="mb-0"><i class="bi bi-currency-dollar me-2"></i> Total: ${c.total.toFixed(2)}</p>
                </div>
                <!-- NUEVO: Botón de cancelar compra -->
                <div class="card-footer border-danger bg-transparent text-end">
                    <button class="btn btn-sm btn-outline-danger" data-cancel="${c.id_ticket}">
                        <i class="bi bi-x-circle me-1"></i> Cancelar Compra
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function capitalize(str) { return str.charAt(0).toUpperCase() + str.slice(1); }

function handleGlobalClick(e) {
        // NUEVO: Cancelar un ticket
    const cancelBtn = e.target.closest('[data-cancel]');
    if (cancelBtn) {
        e.stopPropagation();
        
        // Le pedimos confirmación al usuario
        if (confirm('¿Estás seguro de que querés cancelar esta compra?')) {
            const ticketId = Number(cancelBtn.dataset.cancel);
            
            // Traemos las compras guardadas
            let compras = JSON.parse(localStorage.getItem('historial_compras')) || [];
            
            // Filtramos para sacar el ticket que queremos borrar
            compras = compras.filter(c => c.id_ticket !== ticketId);
            
            // Guardamos la nueva lista sin ese ticket
            localStorage.setItem('historial_compras', JSON.stringify(compras));
            
            // Volvemos a pintar la pantalla para que desaparezca la tarjeta
            renderTickets(document.getElementById('ticketsGrid'));
            
            // Mostramos el mensajito
            showToast('Compra cancelada con éxito', 'info');
        }
        return;
    }
    const star = e.target.closest('[data-rate]');
    if (star) {
        e.stopPropagation();
        const movieId = Number(star.dataset.rate);
        const value = Number(star.dataset.star);
        setRating(movieId, value);
        const wrap = star.closest('.d-flex');
        if (wrap) wrap.outerHTML = starsHTML(movieId, true);
        showToast(`Calificaste con ${value} estrella${value > 1 ? 's' : ''}`, 'success');
        return;
    }

    const favBtn = e.target.closest('[data-fav]');
    if (favBtn) {
        e.stopPropagation();
        const id = Number(favBtn.dataset.fav);
        const isNowFav = storage.toggleWatchlist(id);
        const movie = MOVIES.find(m => m.id === id);

        document.querySelectorAll(`[data-fav="${id}"]`).forEach(btn => {
            btn.classList.toggle('active', isNowFav);
            const icon = btn.querySelector('i');
            if (icon) icon.className = `bi ${isNowFav ? 'bi-bookmark-heart-fill' : 'bi-bookmark-heart'}`;
        });

        showToast(isNowFav ? `"${movie.title}" agregada a Mi Lista` : `"${movie.title}" quitada de Mi Lista`, isNowFav ? 'success' : 'info');
        return;
    }

    const buy = e.target.closest('[data-buy]');
    if (buy) {
        e.stopPropagation();
        showToast('¡Agregado al carrito de snacks!', 'success');
        return;
    }
        // Si el usuario hace clic en "Comprar Entradas"
    const bookBtn = e.target.closest('[data-book]');
    if (bookBtn) {
        e.stopPropagation();
        // Cerramos el modal de la peli
        const modalPeli = bootstrap.Modal.getInstance(document.getElementById('movieModal'));
        if (modalPeli) modalPeli.hide();
        
        // Abrimos el de reserva con una pequeña pausa
        setTimeout(() => {
            openBookingModal(bookBtn.dataset.book);
        }, 400);
        return;
    }
    const openBtn = e.target.closest('[data-open]');
    if (openBtn) {
        openMovieModal(openBtn.dataset.open);
        return;
    }

    const card = e.target.closest('.movie-card');
    if (card && card.dataset.id) {
        openMovieModal(card.dataset.id);
    }
}

function initTheme() {
    const html = document.documentElement;
    const btn = document.getElementById('themeToggle');
    const saved = storage.getTheme();
    html.setAttribute('data-bs-theme', saved);

    btn.addEventListener('click', () => {
        const current = html.getAttribute('data-bs-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-bs-theme', next);
        storage.saveTheme(next);
        btn.innerHTML = next === 'dark' ? '<i class="bi bi-sun-fill"></i>' : '<i class="bi bi-moon-fill"></i>';
        showToast(`Modo ${next === 'dark' ? 'oscuro' : 'claro'} activado`, 'info');
    });
}