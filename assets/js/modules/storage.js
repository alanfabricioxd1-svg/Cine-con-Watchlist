import { CONFIG } from '../config.js';

export const storage = {
    get(key, fallback = null) {
        try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
    },
    set(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.warn('Error en localStorage', e); }
    },
    getWatchlist() { 
        return this.get(CONFIG.STORAGE_KEYS.WATCHLIST, []); 
    },
    saveWatchlist(ids) { 
        this.set(CONFIG.STORAGE_KEYS.WATCHLIST, ids); 
    },
    isInWatchlist(id) { 
        return this.getWatchlist().includes(id); 
    },
    toggleWatchlist(id) {
        const list = this.getWatchlist();
        const idx = list.indexOf(id);
        if (idx >= 0) list.splice(idx, 1); else list.push(id);
        this.saveWatchlist(list);
        return list.includes(id);
    },
    getTheme() { return this.get(CONFIG.STORAGE_KEYS.THEME, 'dark'); },
    saveTheme(theme) { this.set(CONFIG.STORAGE_KEYS.THEME, theme); }
};