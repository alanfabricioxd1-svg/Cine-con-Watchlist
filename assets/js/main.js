import { renderHero, renderRows, renderGrid, renderPopcorn } from './modules/render.js';
import { initModal, openMovieModal } from './modules/modal.js';
import { renderWatchlist } from './modules/watchlist.js';
import { initSearch } from './modules/search.js';
import { storage } from './modules/storage.js';
import { showToast } from './modules/ui.js';
import { MOVIES } from './modules/data.js';
import { setRating, starsHTML } from './modules/rating.js';
import { openBookingModal } from './modules/booking.js';

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initModal();

    // Renderizar las secciones principales
    renderHero(document.getElementById('hero'));
    renderRows(document.getElementById('sectionHome'));
    renderPopcorn(document.getElementById('popcornGrid'));
    renderWatchlist(document.getElementById('watchlistGrid'));

    // Botón para abrir el carrito de snacks
    document.getElementById('btnOpenSnackCart')?.addEventListener('click', (e) => {
        e.preventDefault();
        renderSnackCart();
        new bootstrap.Modal(document.getElementById('snackCartModal')).show();
    });

    // Iniciar buscador
    initSearch((results) => {
        switchSection('search');
        renderGrid(document.getElementById('searchGrid'), results);
    });

    // Navegación del Navbar
    document.querySelectorAll('[data-section]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            switchSection(link.dataset.section);
        });
    });

    // Escuchar TODOS los clics de la página (delegación de eventos)
    document.body.addEventListener('click', handleGlobalClick);
});

// funciones d navegación

function switchSection(section) {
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

function capitalize(str) { return str.charAt(0).toUpperCase() + str.slice(1); }

function renderTickets(container) {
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
                    <p class="mb-0"><i class="bi bi-currency-dollar me-2"></i> Total: ${c.total.toFixed(2)}Bs</p>
                </div>
                <div class="card-footer border-danger bg-transparent text-end">
                    <button class="btn btn-sm btn-outline-danger" data-cancel="${c.id_ticket}">
                        <i class="bi bi-x-circle me-1"></i> Cancelar Compra
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// logica

function handleGlobalClick(e) {
    // 1. CANCELAR TICKET
    const cancelBtn = e.target.closest('[data-cancel]');
    if (cancelBtn) {
        e.stopPropagation();
        if (confirm('¿Estás seguro de que querés cancelar esta compra? 🍿')) {
            const ticketId = Number(cancelBtn.dataset.cancel);
            let compras = JSON.parse(localStorage.getItem('historial_compras')) || [];
            compras = compras.filter(c => c.id_ticket !== ticketId);
            localStorage.setItem('historial_compras', JSON.stringify(compras));
            renderTickets(document.getElementById('ticketsGrid'));
            showToast('Compra cancelada con éxito', 'info');
        }
        return;
    }

    // 2. calificación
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

    // 3. compra de entradas
    const bookBtn = e.target.closest('[data-book]');
    if (bookBtn) {
        e.stopPropagation();
        const modalPeli = bootstrap.Modal.getInstance(document.getElementById('movieModal'));
        if (modalPeli) modalPeli.hide();
        setTimeout(() => {
            openBookingModal(bookBtn.dataset.book);
        }, 400);
        return;
    }

    // 4. agregar y quitar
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

    // 5. compra de palomitas
    const buy = e.target.closest('[data-buy]');
    if (buy) {
        e.stopPropagation();
        const id = Number(buy.dataset.buy);
        const name = buy.dataset.name;
        const price = Number(buy.dataset.price);

        let cart = JSON.parse(localStorage.getItem('cineapp_cart')) || [];
        const existingItem = cart.find(item => item.id === id);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ id, name, price, quantity: 1 });
        }

        localStorage.setItem('cineapp_cart', JSON.stringify(cart));
        showToast(`¡${name} agregado al carrito!`, 'success');
        
        // Si el carrito está abierto, lo actualizamos
        if (document.getElementById('snackCartModal').classList.contains('show')) {
            renderSnackCart();
        }
        return;
    }

    // 6. boton ver más dle hero
    const openBtn = e.target.closest('[data-open]');
    if (openBtn) {
        openMovieModal(openBtn.dataset.open);
        return;
    }

    // 7. modal
    const card = e.target.closest('.movie-card');
    if (card && card.dataset.id) {
        openMovieModal(card.dataset.id);
    }
}

// carrito de snacks
function renderSnackCart() {
    const cart = JSON.parse(localStorage.getItem('cineapp_cart')) || [];
    const container = document.getElementById('snackCartBody');
    
    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = `<p class="text-center text-secondary py-4">Tu carrito está vacío xD</p>`;
        return;
    }

    let total = 0;
    let html = `<ul class="list-group list-group-flush bg-transparent mb-3">`;
    
    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;
        html += `
            <li class="list-group-item bg-dark text-light border-secondary d-flex justify-content-between align-items-center">
                <div>
                    <h6 class="mb-0 text-warning">${item.name}</h6>
                    <small class="text-secondary">${item.price.toFixed(2)}Bs x ${item.quantity}Bs</small>
                </div>
                <div>
                    <span class="text-success fw-bold me-3">${subtotal.toFixed(2)}Bs</span>
                    <button class="btn btn-sm btn-outline-danger" onclick="removeSnack(${item.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </li>
        `;
    });
    
    html += `</ul>
        <div class="d-flex justify-content-between align-items-center mt-3 border-top border-secondary pt-3">
            <h5 class="mb-0">Total:</h5>
            <h4 class="mb-0 text-success">${total.toFixed(2)}Bs</h4>
        </div>`;
    
    container.innerHTML = html;
}

window.removeSnack = function(id) {
    let cart = JSON.parse(localStorage.getItem('cineapp_cart')) || [];
    cart = cart.filter(item => item.id !== id);
    localStorage.setItem('cineapp_cart', JSON.stringify(cart));
    renderSnackCart();
    showToast('Snack eliminado del carrito', 'info');
};

// modo oscuro y claro

function initTheme() {
    const html = document.documentElement;
    const btn = document.getElementById('themeToggle');
    if (!btn) return;
    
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