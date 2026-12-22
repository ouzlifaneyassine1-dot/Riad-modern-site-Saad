document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.getElementById('site-nav');

function setNav(open) {
  if (!navToggle || !siteNav) return;
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.textContent = open ? 'FERMER' : 'MENU';
  siteNav.classList.toggle('is-open', open);
  document.body.classList.toggle('nav-open', open);
}

if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    setNav(navToggle.getAttribute('aria-expanded') !== 'true');
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setNav(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
      setNav(false);
      navToggle.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) setNav(false);
  });
}

const revealItems = document.querySelectorAll('.reveal');

function showAllReveals() {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px 80px' });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  showAllReveals();
}

reduceMotion.addEventListener('change', (event) => {
  if (event.matches) showAllReveals();
});

const gallery = document.getElementById('gallery');
const galleryStatus = document.getElementById('gallery-status');
const galleryCards = gallery ? Array.from(gallery.querySelectorAll('.gallery-card')) : [];
let galleryTicking = false;

function currentGalleryIndex() {
  if (!gallery || galleryCards.length === 0) return 0;
  const galleryLeft = gallery.getBoundingClientRect().left;
  let closestIndex = 0;
  let closestDistance = Infinity;

  galleryCards.forEach((card, index) => {
    const distance = Math.abs(card.getBoundingClientRect().left - galleryLeft);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  });

  return closestIndex;
}

function updateGalleryStatus() {
  if (!galleryStatus || galleryCards.length === 0) return;
  const current = String(currentGalleryIndex() + 1).padStart(2, '0');
  const total = String(galleryCards.length).padStart(2, '0');
  galleryStatus.textContent = `${current} - ${total}`;
}

function scrollGallery(direction) {
  if (!gallery || galleryCards.length === 0) return;
  const nextIndex = Math.max(0, Math.min(galleryCards.length - 1, currentGalleryIndex() + direction));
  const card = galleryCards[nextIndex];
  const left = card.getBoundingClientRect().left - gallery.getBoundingClientRect().left + gallery.scrollLeft;
  gallery.scrollTo({ left, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
}

if (gallery) {
  const previousButton = document.querySelector('[data-gallery-prev]');
  const nextButton = document.querySelector('[data-gallery-next]');
  previousButton?.addEventListener('click', () => scrollGallery(-1));
  nextButton?.addEventListener('click', () => scrollGallery(1));

  gallery.addEventListener('scroll', () => {
    if (galleryTicking) return;
    galleryTicking = true;
    requestAnimationFrame(() => {
      updateGalleryStatus();
      galleryTicking = false;
    });
  });

  gallery.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollGallery(1);
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollGallery(-1);
    }
  });

  updateGalleryStatus();
}

const clock = document.getElementById('casablanca-time');

function updateClock() {
  if (!clock) return;
  try {
    clock.textContent = new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Africa/Casablanca'
    }).format(new Date());
  } catch {
    clock.textContent = 'CASABLANCA';
  }
}

updateClock();
window.setInterval(updateClock, 60000);

const footerYear = document.getElementById('footer-year');
if (footerYear) footerYear.textContent = String(new Date().getFullYear());

document.querySelectorAll('img').forEach((image) => {
  const markError = () => {
    const frame = image.closest('figure, .cycle-photo');
    if (frame) frame.classList.add('image-error');
  };

  image.addEventListener('error', markError);
  if (image.complete && image.naturalWidth === 0) markError();
});
