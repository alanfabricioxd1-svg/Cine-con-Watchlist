import { MOVIES } from './data.js';
import { storage } from './storage.js';
import { openPaymentModal } from './payment.js';

export function openBookingModal(movieId) {
    const movie = MOVIES.find(m => m.id === Number(movieId));
    if (!movie) return;

    const horarios = ['14:00', '16:30', '19:00', '21:30', '23:45'];
    
    document.getElementById('bookingTitle').innerHTML = `<i class="bi bi-ticket-perforated"></i> ${movie.title}`;
    
    let selectHorarios = `<select id="selectHorario" class="form-select mb-3">`;
    horarios.forEach(h => {
        selectHorarios += `<option value="${h}">${h} hs</option>`;
    });
    selectHorarios += `</select>`;

    document.getElementById('bookingBody').innerHTML = `
        <div class="mb-3">
            <label class="form-label text-secondary">Elegí tu horario:</label>
            ${selectHorarios}
        </div>
        <div class="mb-3">
            <label class="form-label text-secondary">Cantidad de entradas:</label>
            <input type="number" id="cantidadEntradas" class="form-control" value="1" min="1" max="10">
        </div>
        <div class="alert alert-dark border-secondary d-flex justify-content-between align-items-center">
            <span>Precio por entrada:</span>
            <strong class="text-warning fs-5">50</strong>
        </div>
        <button class="btn btn-danger w-100 btn-lg" id="btnConfirmarReserva">
            Continuar al Pago <i class="bi bi-arrow-right"></i>
        </button>
    `;

    const bookingModal = new bootstrap.Modal(document.getElementById('bookingModal'));
    bookingModal.show();

    document.getElementById('btnConfirmarReserva').onclick = () => {
        const horario = document.getElementById('selectHorario').value;
        const cantidad = parseInt(document.getElementById('cantidadEntradas').value);
        
        // Guardamos los datos temporalmente
        storage.set('reserva_temp', {
            movieId: movie.id,
            title: movie.title,
            horario: horario,
            cantidad: cantidad,
            total: cantidad * 50.00
        });

        bookingModal.hide();
        setTimeout(() => openPaymentModal(), 400); // Pequeña pausa para que no choquen los modales
    };
}