// Enable reveal animations only when JS is available
document.documentElement.classList.add('js');

// ---- Mobile menu ----
const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
menuBtn.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('hidden') === false;
  menuBtn.setAttribute('aria-expanded', String(open));
});
mobileMenu.addEventListener('click', (e) => {
  if (e.target.closest('a')) {
    mobileMenu.classList.add('hidden');
    menuBtn.setAttribute('aria-expanded', 'false');
  }
});

// ---- Accessible tabs (click + arrow keys) ----
const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(tab) {
  tabs.forEach((t) => {
    const active = t === tab;
    t.setAttribute('aria-selected', String(active));
    t.tabIndex = active ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !active;
  });
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});

// ---- Scroll reveal ----
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('visible');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('visible'));
}

// ---- Highlight active nav link (by page; scroll-spy for #about on home) ----
const links = [...document.querySelectorAll('header nav a.nav-link')];
const here = location.pathname.split('/').pop() || 'index.html';
const pageLinks = links.filter((l) => !l.getAttribute('href').includes('#'));
function markActive(link) {
  links.forEach((l) => {
    const on = l === link;
    l.classList.toggle('active', on);
    if (on) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current');
  });
}
markActive(pageLinks.find((l) => l.getAttribute('href') === here) || links[0]);
const aboutEl = document.getElementById('about');
const aboutLink = links.find((l) => l.getAttribute('href') === 'index.html#about');
if (aboutEl && aboutLink) {
  const homeLink = links.find((l) => l.getAttribute('href') === 'index.html');
  window.addEventListener('scroll', () => {
    markActive(aboutEl.offsetTop <= window.scrollY + 120 ? aboutLink : homeLink);
  }, { passive: true });
}

// ---- Screenshot slots: show a labelled placeholder until the image file exists ----
document.querySelectorAll('.photo img').forEach((img) => {
  const fail = () => img.closest('.photo').classList.add('missing');
  img.addEventListener('error', fail);
  if (img.complete && img.naturalWidth === 0) fail();
});

// ---- Copy Discord invite + toast ----
const INVITE = 'https://discord.gg/JYqfQSqgw8';
const toast = document.getElementById('toast');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
}
async function copyInvite() {
  try {
    await navigator.clipboard.writeText(INVITE);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = INVITE;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    if (!ok) return showToast('Copy failed — ' + INVITE);
  }
  showToast('Copied!');
}
document.querySelectorAll('[data-copy-invite]').forEach((b) => b.addEventListener('click', copyInvite));

// ---- Community feed (giscus): loads only once repo-id and category-id are filled in ----
const feed = document.getElementById('feed');
if (feed && feed.dataset.repoId && feed.dataset.categoryId) {
  const s = document.createElement('script');
  s.src = 'https://giscus.app/client.js';
  s.async = true;
  s.crossOrigin = 'anonymous';
  const attrs = {
    repo: feed.dataset.repo, 'repo-id': feed.dataset.repoId,
    category: feed.dataset.category, 'category-id': feed.dataset.categoryId,
    mapping: 'specific', term: 'Community Feed', strict: '0', 'reactions-enabled': '1',
    'emit-metadata': '0', 'input-position': 'top', theme: 'dark_dimmed', lang: 'en', loading: 'lazy'
  };
  Object.entries(attrs).forEach(([k, v]) => s.setAttribute('data-' + k, v));
  feed.replaceChildren(s);
}
