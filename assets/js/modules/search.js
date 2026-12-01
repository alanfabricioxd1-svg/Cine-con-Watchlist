import { MOVIES } from './data.js';

let debounceTimer = null;

export function initSearch(onResults) {
    const input = document.getElementById('searchInput');
    const form = document.getElementById('searchForm');

    form.addEventListener('submit', (e) => e.preventDefault());

    input.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            const query = input.value.trim().toLowerCase();
            const results = query ? MOVIES.filter(m => m.title.toLowerCase().includes(query) || m.genres.some(g => g.toLowerCase().includes(query))) : [];
            // Acá simplemente le pasamos los resultados a la función que nos pasen
            onResults(results);
        }, 300);
    });
}