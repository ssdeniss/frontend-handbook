import './theme.js';
import './navigation.js';
import './demos-css.js';
import './demos-dom.js';
import './answers.js';
import './diagrams.js';
import './code-samples.js';
import './search.js';
import { renderReviews, update } from './progress.js';
import { renderChecked, renderReading } from './reading.js';
import { setLang } from './translate.js';
import { LKEY } from './ui-text.js';

update(); renderReviews(); renderReading(); renderChecked();
if (localStorage.getItem(LKEY) === 'ru') setLang('ru').catch(console.error);
