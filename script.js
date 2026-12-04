'use strict';
const selector = document.querySelector('#language');
const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navigation');
let currentLanguage = 'en';
let translationTimeout;
function setLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-en]').forEach(element => {
    element.textContent = element.dataset[language] || element.dataset.en;
  });
  selector.value = language;
  document.title = language === 'ar' ? 'مؤسسة الصفوة | للاستيراد والتصدير' : 'Al-Safwa | Import & Export — Egypt to the World';
  try { localStorage.setItem('alsafwa-language', language); } catch (_) {}
}
function notice(message) {
  let node = document.querySelector('.translation-status');
  if (!node) { node = document.createElement('div'); node.className = 'translation-status'; node.setAttribute('role', 'status'); document.body.append(node); }
  node.textContent = message;
  clearTimeout(translationTimeout);
  translationTimeout = setTimeout(() => node.remove(), 12000);
}
// English and Arabic are authored locally. Additional languages use Google's client-side widget.
window.googleTranslateElementInit = function () {
  new google.translate.TranslateElement({pageLanguage: 'en', includedLanguages: 'ru,zh-CN,es,fr', autoDisplay: false}, 'google_translate_element');
};
function resetAutomaticTranslation() {
  const combo = document.querySelector('.goog-te-combo');
  if (combo && combo.value) { combo.value = 'en'; combo.dispatchEvent(new Event('change')); }
  document.cookie = 'googtrans=; Max-Age=0; path=/';
}
selector.addEventListener('change', () => {
  const language = selector.value;
  if (language === 'en' || language === 'ar') { resetAutomaticTranslation(); setLanguage(language); return; }
  resetAutomaticTranslation();
  setLanguage('en');
  selector.value = language;
  if (!document.querySelector('#google_translate_element')) {
    const container = document.createElement('div'); container.id = 'google_translate_element';
    document.querySelector('header').after(container);
    const script = document.createElement('script');
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.onerror = () => notice('Automatic translation is unavailable. Please use English, العربية, or your browser’s Translate option.');
    document.body.append(script);
  }
  notice('Loading automatic translation…');
  let attempts = 0;
  const timer = setInterval(() => {
    const combo = document.querySelector('.goog-te-combo');
    if (combo && [...combo.options].some(option => option.value === language)) {
      combo.value = language; combo.dispatchEvent(new Event('change')); clearInterval(timer);
      notice('Automatic translation by Google. Contact details remain unchanged.');
    } else if (++attempts > 40) {
      clearInterval(timer);
      notice('Automatic translation could not load. Please use English, العربية, or your browser’s Translate option.');
    }
  }, 250);
});
menu.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navigation.classList.remove('open'); menu.setAttribute('aria-expanded', 'false');
}));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') { navigation.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
});
document.querySelector('#enquiry').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const labels = {name:'Name / الاسم',email:'Email / البريد الإلكتروني',phone:'WhatsApp / واتساب',company:'Company / الشركة',role:'Role / الوظيفة',website:'Website / الموقع',address:'Address / العنوان',message:'Requirements / تفاصيل الطلب'};
  const lines = ['Al-Safwa — Quotation enquiry / طلب عرض سعر'];
  for (const [key,value] of data) if (String(value).trim()) lines.push(`${labels[key]}: ${String(value).trim()}`);
  window.location.href = 'https://wa.me/201012617524?text=' + encodeURIComponent(lines.join('\n\n'));
});
const allGalleryItems = [...document.querySelectorAll('.gallery-item')];
let visibleGallery = [...allGalleryItems];
const dialog = document.querySelector('#lightbox');
let activePhoto = 0;

const filterButtons = document.querySelectorAll('.gallery-filter');
filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const category = btn.dataset.filter;
    allGalleryItems.forEach(item => {
      if (category === 'all' || item.dataset.category === category) {
        item.style.display = 'flex';
        item.style.animation = 'appear 0.4s ease both';
      } else {
        item.style.display = 'none';
      }
    });
    visibleGallery = allGalleryItems.filter(item => item.style.display !== 'none');
  });
});

function showPhoto(index) {
  if (visibleGallery.length === 0) return;
  activePhoto = (index + visibleGallery.length) % visibleGallery.length;
  const source = visibleGallery[activePhoto].querySelector('img');
  const target = document.querySelector('#lightbox-image');
  target.src = source.src;
  target.alt = visibleGallery[activePhoto].querySelector('span').textContent;
  document.querySelector('#photo-count').textContent = `${activePhoto + 1} / ${visibleGallery.length}`;
}

allGalleryItems.forEach((button) => {
  button.addEventListener('click', () => {
    const idx = visibleGallery.indexOf(button);
    if (idx !== -1) {
      showPhoto(idx);
      dialog.showModal();
    }
  });
});
document.querySelector('#close-gallery').addEventListener('click', () => dialog.close());
document.querySelector('#previous').addEventListener('click', () => showPhoto(activePhoto - 1));
document.querySelector('#next').addEventListener('click', () => showPhoto(activePhoto + 1));
dialog.addEventListener('click', event => {if(event.target === dialog) dialog.close();});
dialog.addEventListener('keydown', event => {if(event.key === 'ArrowRight') showPhoto(activePhoto + 1);if(event.key === 'ArrowLeft') showPhoto(activePhoto - 1);});
document.querySelector('#year').textContent = new Date().getFullYear();
try {const saved = localStorage.getItem('alsafwa-language'); if(saved === 'ar') setLanguage('ar');} catch (_) {}
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if(entry.isIntersecting) {entry.target.classList.add('reveal');observer.unobserve(entry.target);}
  }), {threshold:.12});
  document.querySelectorAll('.service,.global,.why-grid article').forEach(node => observer.observe(node));
}
