const menuButton = document.querySelector('.menu-button');
const nav = document.querySelector('.main-nav');
const dropdowns = document.querySelectorAll('.main-nav details');

menuButton?.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', open);
});

document.addEventListener('click', (event) => {
  dropdowns.forEach((d) => { if (!d.contains(event.target)) d.open = false; });
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  dropdowns.forEach((d) => { d.open = false; });
  nav?.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
});

document.querySelectorAll('.main-nav a').forEach((link) => {
  if (link.pathname === location.pathname) link.setAttribute('aria-current', 'page');
});