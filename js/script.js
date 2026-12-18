const root = document.documentElement;
root.classList.add('js');
const themeToggle = document.querySelector('.theme-toggle');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const backToTop = document.querySelector('#back-to-top');

function setTheme(theme) {
  root.dataset.theme = theme;
  if (themeToggle) {
    const isDark = theme === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  }
}

const savedTheme = localStorage.getItem('portfolio-theme');
setTheme(savedTheme || 'light');

themeToggle?.addEventListener('click', () => {
  const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(nextTheme);
  localStorage.setItem('portfolio-theme', nextTheme);
});

function closeMenu() {
  navLinks?.classList.remove('is-open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.setAttribute('aria-label', 'Open navigation menu');
  if (menuToggle) menuToggle.querySelector('span').textContent = '☰';
}

menuToggle?.addEventListener('click', () => {
  const isOpen = navLinks?.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(Boolean(isOpen)));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  menuToggle.querySelector('span').textContent = isOpen ? '×' : '☰';
});

navLinks?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

const scrollTextItems = Array.from(document.querySelectorAll('.scroll-linked-text'));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function wrapTextNodes(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) {
    if (walker.currentNode.textContent.trim()) textNodes.push(walker.currentNode);
  }

  textNodes.forEach((textNode) => {
    const words = textNode.textContent.trim().split(/\s+/);
    const fragment = document.createDocumentFragment();
    words.forEach((word, index) => {
      const span = document.createElement('span');
      span.className = 'scroll-word';
      span.textContent = word;
      fragment.appendChild(span);
      if (index < words.length - 1) fragment.appendChild(document.createTextNode(' '));
    });
    textNode.replaceWith(fragment);
  });
}

scrollTextItems.forEach((item) => wrapTextNodes(item));

let scrollTextFrame = 0;
function updateScrollText() {
  scrollTextFrame = 0;
  if (reduceMotion.matches) {
    scrollTextItems.forEach((item) => item.querySelectorAll('.scroll-word').forEach((word) => {
      word.style.opacity = '';
      word.classList.add('is-visible-word');
    }));
    return;
  }

  const viewportHeight = window.innerHeight;
  const start = viewportHeight * 0.82;
  const end = viewportHeight * 0.22;

  const scrollTextRects = scrollTextItems.map((item) => ({
    item,
    rect: item.getBoundingClientRect()
  }));

  scrollTextRects.forEach(({ item, rect }) => {
    const progress = Math.max(0, Math.min(1, (start - rect.top) / (start - end)));
    const words = Array.from(item.querySelectorAll('.scroll-word'));
    words.forEach((word, index) => {
      const wordProgress = words.length === 1 ? 1 : index / (words.length - 1);
      const revealStart = wordProgress * 0.72;
      const opacity = Math.max(0.14, Math.min(1, (progress - revealStart) / 0.18));
      word.style.opacity = opacity.toFixed(2);
    });
  });
}

function requestScrollTextUpdate() {
  if (scrollTextFrame) return;
  scrollTextFrame = window.requestAnimationFrame(updateScrollText);
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

window.addEventListener('scroll', () => {
  backToTop?.classList.toggle('is-visible', window.scrollY > 500);
  requestScrollTextUpdate();
}, { passive: true });
window.addEventListener('resize', requestScrollTextUpdate, { passive: true });
reduceMotion.addEventListener?.('change', requestScrollTextUpdate);
requestScrollTextUpdate();
backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

document.querySelector('#current-year').textContent = new Date().getFullYear();

const contactForm = document.querySelector('#contact-form');
const fields = {
  name: { input: document.querySelector('#name'), error: document.querySelector('#name-error'), message: 'Please enter your name.' },
  email: { input: document.querySelector('#email'), error: document.querySelector('#email-error'), message: 'Please enter a valid email address.' },
  message: { input: document.querySelector('#message'), error: document.querySelector('#message-error'), message: 'Please include a short message.' }
};

function validateField(fieldName) {
  const field = fields[fieldName];
  if (!field.input) return true;
  const validEmail = fieldName !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.input.value.trim());
  const isValid = field.input.value.trim() !== '' && validEmail;
  field.input.closest('.form-field')?.classList.toggle('has-error', !isValid);
  if (field.error) field.error.textContent = isValid ? '' : field.message;
  field.input.setAttribute('aria-invalid', String(!isValid));
  return isValid;
}

Object.keys(fields).forEach((fieldName) => fields[fieldName].input?.addEventListener('blur', () => validateField(fieldName)));
contactForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const isValid = Object.keys(fields).map(validateField).every(Boolean);
  const status = document.querySelector('#form-status');
  if (!isValid) {
    if (status) status.textContent = 'Please check the highlighted fields.';
    return;
  }
  const formData = new FormData(contactForm);
  const subject = encodeURIComponent(`Portfolio enquiry from ${formData.get('name')}`);
  const body = encodeURIComponent(`${formData.get('message')}\n\nReply to: ${formData.get('email')}`);
  window.location.href = `mailto:binodrajregmi1@gmail.com?subject=${subject}&body=${body}`;
  if (status) status.textContent = 'Opening your email client...';
});
