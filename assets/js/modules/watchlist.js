import { MOVIES } from './data.js';
import { storage } from './storage.js';
import { renderGrid } from './render.js';

export function renderWatchlist(container) {
    const ids = storage.getWatchlist();
    const movies = MOVIES.filter(m => ids.includes(m.id));
    renderGrid(container, movies);
}