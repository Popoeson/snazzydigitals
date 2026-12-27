const setOpen = (button, open) => {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  panel.hidden = !open;
  button.setAttribute('aria-expanded', open);
  if (open) panel.querySelector('input').focus();
};

document.querySelectorAll('[data-form-toggle]').forEach((button) => {
  button.addEventListener('click', () => {
    setOpen(button, button.getAttribute('aria-expanded') !== 'true');
  });
});

// On pages with a collapsible form, the header button opens it
const firstToggle = document.querySelector('[data-form-toggle]');
if (firstToggle) {
  document.querySelector('.header-cta')?.addEventListener('click', (event) => {
    event.preventDefault();
    firstToggle.scrollIntoView({ block: 'center' });
    setOpen(firstToggle, true);
  });
}

// Real sending is added in Stage 9
document.querySelectorAll('[data-form]').forEach((form) => {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    form.querySelector('.form-status').textContent = 'Preview only: nothing has been sent.';
  });
});