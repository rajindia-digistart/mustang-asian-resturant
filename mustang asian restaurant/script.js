document.addEventListener('DOMContentLoaded', function() {
    const navToggle = document.querySelector('.mobile-nav-toggle');
    const mobileNav = document.querySelector('.mobile-nav');

    // Function to handle opening and closing the mobile menu
    function toggleMobileNav() {
        // Check current visibility status using the 'data-visible' attribute
        const isVisible = mobileNav.getAttribute('data-visible') === 'true';

        // Toggle the attribute values
        mobileNav.setAttribute('data-visible', isVisible ? 'false' : 'true');
        navToggle.setAttribute('aria-expanded', isVisible ? 'false' : 'true');
    }

    // 1. Event listener for the menu button (hamburger icon)
    navToggle.addEventListener('click', toggleMobileNav);

    // 2. Close menu when a link inside it is clicked
    mobileNav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', function() {
            // Only close if it's currently open
            if (mobileNav.getAttribute('data-visible') === 'true') {
                toggleMobileNav();
            }
        });
    });

    // 3. Simple form submission handler (Placeholder)
    const reservationForm = document.querySelector('.reservation-form');
    if (reservationForm) {
        reservationForm.addEventListener('submit', function(event) {
            event.preventDefault(); // Stop the default form submit action
            
            // This is where you would integrate a real backend or booking service
            alert('Thank you! Your reservation request has been submitted.');

            // Clear the form fields after "successful" submission
            reservationForm.reset();
        });
    }

});

/*
  Lightweight client-side i18n loader using JSON files in /i18n/.
  - Expects i18n/ja.json and i18n/en.json
  - Data attributes supported:
    data-i18n                -> textContent
    data-i18n-placeholder    -> placeholder attribute
    data-i18n-alt            -> alt attribute
    data-i18n-aria           -> aria-label attribute
    data-i18n-title          -> title attribute
*/
const I18N_PATH = './i18n';
const DEFAULT_LANG = 'ja';
const STORAGE_KEY = 'site_lang';
const cache = {}; // loaded JSON cache

async function loadLangFile(lang) {
  if (cache[lang]) return cache[lang];
  try {
    const res = await fetch(`${I18N_PATH}/${lang}.json`);
    if (!res.ok) throw new Error('fetch error');
    const json = await res.json();
    cache[lang] = json;
    return json;
  } catch (err) {
    console.warn('Could not load translations for', lang, err);
    return null;
  }
}

function fadeBody(tempOpacity = 0.5, duration = 180) {
  const root = document.documentElement;
  root.style.transition = `opacity ${duration}ms ease`;
  root.style.opacity = tempOpacity;
  // restore to 1 after duration
  setTimeout(() => { root.style.opacity = '1'; }, duration);
}

async function applyTranslations(lang) {
  fadeBody(0.6, 160);
  const dict = (await loadLangFile(lang)) || cache[DEFAULT_LANG] || {};
  // document title
  if (dict.title) document.title = dict.title;
  // set html lang
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key]) el.setAttribute('placeholder', dict[key]);
  });

  document.querySelectorAll('[data-i18n-alt]').forEach(el => {
    const key = el.getAttribute('data-i18n-alt');
    if (dict[key]) el.setAttribute('alt', dict[key]);
  });

  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria');
    if (dict[key]) el.setAttribute('aria-label', dict[key]);
  });

  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const key = el.getAttribute('data-i18n-title');
    if (dict[key]) el.setAttribute('title', dict[key]);
  });

  // save preference
  localStorage.setItem(STORAGE_KEY, lang);
}

document.addEventListener('DOMContentLoaded', async () => {
  const selector = document.getElementById('lang');
  const saved = localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG;
  // ensure default json is preloaded
  await loadLangFile(DEFAULT_LANG);
  selector.value = saved;
  applyTranslations(saved);

  selector.addEventListener('change', async (e) => {
    const lang = e.target.value;
    await loadLangFile(lang);
    applyTranslations(lang);
  });

  // If url contains ?lang=en or ?lang=ja use that and persist
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('lang')) {
    const qlang = urlParams.get('lang');
    selector.value = qlang;
    await loadLangFile(qlang);
    applyTranslations(qlang);
  }
});