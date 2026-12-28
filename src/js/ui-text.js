// Texts that the script itself writes, in both languages.
export const LKEY = 'fe-prep-lang';
export let lang = 'en';
export const useLang = next => { lang = next; };
export const UI = {
  en: {
    topics: (d, n) => `${d} of ${n} topics`, allDone: 'Everything ticked',
    notReviewed: 'Not reviewed yet. Mark it after you can answer every question without peeking.',
    reviewed: (n, last) => `Reviewed ${n}× · last ${last}`, markReviewed: 'Mark reviewed today',
    nothingDue: 'Nothing here. Questions you mark "review again" in the quiz show up here by section.',
    quizChipTitle: 'You marked a quiz question here as review again',
    showAll: 'Show all answers', hideAll: 'Hide all answers', copy: 'Copy', copied: 'Copied',
    scopeStudied: "Sections I've started", scopeMissed: 'Only "review again"', scopeAll: 'All sections',
    tally: (k, a) => `This session: ${k} knew · ${a} review again`,
    noStudied: 'No questions yet: tick a topic in a section, or choose "All sections" above.', nothingHere: 'Nothing here right now. Pick another set of questions above.',
    search: 'Search', clear: 'Clear search', kinds: ['section', 'heading', 'question', 'text', 'code'], found: (n, max) => n > max ? `Found ${n}, showing the best ${max}. Add a word to narrow it.` : n ? `Found ${n}` : 'Nothing found. Try one word or a shorter one.',
    checked: d => `Checked ${d}`, checkedOld: d => `Checked ${d}, may be out of date`, prev: 'Previous', next: 'Next', onPage: 'In this section', title: 'Frontend Handbook', overall: 'Overall progress', home: 'Home', sections: 'Sections', quiz: 'Quiz', close: 'Close', fullScreen: 'Full screen', last: 'Last opened', of: (d, n) => `${d} of ${n} topics ticked`, theme: 'Toggle light or dark theme',
    langBtn: 'RU', langLabel: 'Переключить на русский', langBtnLang: 'ru',
    groups: {},
  },
  ru: {
    topics: (d, n) => `${d} из ${n} тем`, allDone: 'Всё отмечено',
    notReviewed: 'Ещё не повторяли. Отметьте, когда сможете ответить на все вопросы, не подглядывая.',
    reviewed: (n, last) => `Повторено ${n}× · последний раз ${last}`, markReviewed: 'Отметить: повторил сегодня',
    nothingDue: 'Пока пусто. Здесь появятся разделы с вопросами, которые вы отметили в квизе «повторить».',
    quizChipTitle: 'Здесь есть вопрос из квиза, отмеченный «повторить»',
    showAll: 'Показать все ответы', hideAll: 'Скрыть все ответы', copy: 'Копировать', copied: 'Скопировано',
    scopeStudied: 'Начатые разделы', scopeMissed: 'Только «повторить»', scopeAll: 'Все разделы',
    tally: (k, a) => `За сессию: знал ${k} · повторить ${a}`,
    noStudied: 'Вопросов пока нет: отметьте тему в любом разделе или выберите «Все разделы» выше.', nothingHere: 'Здесь пока пусто. Выберите другой набор вопросов выше.',
    search: 'Поиск', clear: 'Очистить поиск', kinds: ['раздел', 'заголовок', 'вопрос', 'текст', 'код'], found: (n, max) => n > max ? `Найдено: ${n}, показаны лучшие ${max}. Добавьте слово, чтобы уточнить.` : n ? `Найдено: ${n}` : 'Ничего не нашлось. Попробуйте одно слово, короче или по-английски.',
    checked: d => `Проверено: ${d}`, checkedOld: d => `Проверено: ${d}, могло устареть`, prev: 'Назад', next: 'Дальше', onPage: 'В этом разделе', title: 'Справочник по фронтенду', overall: 'Общий прогресс', home: 'Главная', sections: 'Разделы', quiz: 'Квиз', close: 'Закрыть', fullScreen: 'На весь экран', last: 'Последнее открытое', of: (d, n) => `отмечено тем: ${d} из ${n}`, theme: 'Светлая или тёмная тема',
    langBtn: 'EN', langLabel: 'Switch to English', langBtnLang: 'en',
    groups: {
      'Start here': 'С чего начать', 'Algorithms': 'Алгоритмы', 'Code quality': 'Качество кода', 'HTML, CSS & UI': 'HTML, CSS и UI',
      'Browser & network': 'Браузер и сеть', 'Performance & rendering': 'Скорость и рендеринг', 'Tools & backend': 'Инструменты и бэкенд',
      'React & Angular': 'React и Angular', 'Quality & teamwork': 'Качество и команда', 'Security': 'Безопасность', 'Architecture': 'Архитектура', 'Interview': 'Собеседование',
    },
  },
};
export const t = (key, ...args) => { const v = UI[lang][key] ?? UI.en[key]; return typeof v === 'function' ? v(...args) : v; };
