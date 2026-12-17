// The page before any translation: imported first by every other file.
export const DAY = 864e5;
export const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
export const sections = [...document.querySelectorAll('section.topic')];
export const boxes = [...document.querySelectorAll('.check input')];
export const enTitles = new Map(sections.map(s => [s, s.dataset.title]));
