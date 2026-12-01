import { storage } from './storage.js';
import { showToast } from './ui.js';

// pagos
export function openPaymentModal() {
    const reserva = storage.get('reserva_temp');
    if (!reserva) return;

    document.getElementById('paymentBody').innerHTML = `
        <div class="card bg-black border-secondary mb-4">
            <div class="card-body">
                <h5 class="card-title text-danger mb-3">Resumen de compra</h5>
                <p class="mb-1"><strong>Peli:</strong> ${reserva.title}</p>
                <p class="mb-1"><strong>Horario:</strong> ${reserva.horario}Bs</p>
                <p class="mb-1"><strong>Entradas:</strong> ${reserva.cantidad}</p>
                <hr class="border-secondary">
                <h4 class="text-success text-end mb-0">Total: ${reserva.total.toFixed(2)}Bs</h4>
            </div>
        </div>

        <form id="paymentForm">
            <div class="mb-3">
                <label class="form-label text-secondary">Nombre en la tarjeta</label>
                <input type="text" class="form-control bg-dark text-light border-secondary" required placeholder="Ej: Juan Perez">
            </div>
            <div class="mb-3">
                <label class="form-label text-secondary">Número de Tarjeta</label>
                <input type="text" class="form-control bg-dark text-light border-secondary" required placeholder="0000 0000 0000 0000" maxlength="19" id="cardNumber">
            </div>
            <div class="row">
                <div class="col-6 mb-3">
                    <label class="form-label text-secondary">Vencimiento</label>
                    <input type="text" class="form-control bg-dark text-light border-secondary" required placeholder="MM/YY" maxlength="5">
                </div>
                <div class="col-6 mb-3">
                    <label class="form-label text-secondary">CVV</label>
                    <input type="password" class="form-control bg-dark text-light border-secondary" required placeholder="123" maxlength="3">
                </div>
            </div>
            <button type="submit" class="btn btn-success w-100 btn-lg mt-3" id="btnPagar">
                Pagar ${reserva.total.toFixed(2)}Bs
            </button>
        </form>
    `;

    const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));
    paymentModal.show();

    // Formateador lindo para la tarjeta (pone los espacios)
    document.getElementById('cardNumber').addEventListener('input', function (e) {
        this.value = this.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
    });

    // Magia del pago (Simulación)
    document.getElementById('paymentForm').onsubmit = (e) => {
        e.preventDefault();
        
        const btn = document.getElementById('btnPagar');
        btn.innerHTML = `<span class="spinner-border spinner-border-sm"></span> Procesando Pago...`;
        btn.disabled = true;

        // Simulamos que tarda 2.5 segundos en procesar
        setTimeout(() => {
            paymentModal.hide();
            
            // Guardamos el ticket final en el historial
            const misCompras = storage.get('historial_compras', []);
            misCompras.push({
                ...reserva, 
                id_ticket: Math.floor(Math.random() * 100000), // Un ID random
                fecha: new Date().toLocaleDateString()
            });
            storage.set('historial_compras', misCompras);
            
            // Limpiamos la memoria temporal
            localStorage.removeItem('cineapp_reserva_temp');

            showToast('¡Pago Exitoso! Revisá tu historial.', 'success');
            
        }, 2500);
    };
}