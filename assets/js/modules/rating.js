import { storage } from './storage.js';
import { CONFIG } from '../config.js';
const RATINGS_KEY = CONFIG.STORAGE_KEYS.RATINGS;

export function getRatings() { 
    return storage.get(RATINGS_KEY, {}); 
}
export function getRating(movieId) {
    const ratings = getRatings();
    return ratings[movieId] || 0;
}

export function setRating(movieId, stars) {
    const ratings = getRatings();
    if (stars === 0) delete ratings[movieId]; else ratings[movieId] = stars;
    storage.set(RATINGS_KEY, ratings);
}

export function starsHTML(movieId, interactive = true) {
    const current = getRating(movieId);
    let html = '<div class="d-flex gap-1 align-items-center">';
    for (let i = 1; i <= 5; i++) {
        const filled = i <= current;
        html += `<i class="bi ${filled ? 'bi-star-fill' : 'bi-star'} fs-5 text-warning ${interactive ? 'star-btn' : ''}" ${interactive ? `data-rate="${movieId}" data-star="${i}" style="cursor:pointer;"` : ''}></i>`;
    }
    if (current > 0 && interactive) html += `<span class="text-secondary ms-2 small">(${current}/5)</span>`;
    html += '</div>';
    return html;
}