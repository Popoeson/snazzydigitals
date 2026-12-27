const setOpen = (button, open) => {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  panel.hidden = !open;
  button.setAttribute('aria-expanded', open);
  button.textContent = open ? '✕ Close booking form' : button.dataset.label;
  if (open) panel.querySelector('input').focus();
};

document.querySelectorAll('[data-form-toggle]').forEach((button) => {
  button.dataset.label = button.textContent;
  button.addEventListener('click', () => {
    setOpen(button, button.getAttribute('aria-expanded') !== 'true');
  });

  // A second close control at the top of the open form
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'form-close';
  close.textContent = '✕ Close form (your entries are kept)';
  close.addEventListener('click', () => {
    setOpen(button, false);
    button.focus();
  });
  document.getElementById(button.getAttribute('aria-controls'))
    .querySelector('form').prepend(close);
});

// On pages with a collapsible form, the header button opens it
const firstToggle = document.querySelector('[data-form-toggle]');
if (firstToggle && location.pathname === '/') {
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