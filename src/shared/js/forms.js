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

// Add your public Turnstile site key here
const SITE_KEY = '0x4AAAAAAHEeDey1VNu1asj7';
let turnstileLoading;

const loadTurnstile = () => {
  turnstileLoading ||= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  return turnstileLoading;
};

const showErrors = (form, fields) => {
  Object.entries(fields).forEach(([name, message]) => {
    const input = form.elements[name];
    if (!input) return;
    input.setAttribute('aria-invalid', 'true');
    const error = document.createElement('span');
    error.className = 'field-error';
    error.textContent = `⚠ ${message}`;
    input.after(error);
  });
  form.querySelector('[aria-invalid]')?.focus();
};

document.querySelectorAll('[data-form]').forEach((form) => {
  const type = form.dataset.form;
  const status = form.querySelector('.form-status');
  const submit = form.querySelector('button:not([type="button"])');
  const label = submit.textContent;
  let widget;

  form.insertAdjacentHTML('beforeend',
    '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">');

  if (SITE_KEY) {
    form.addEventListener('focusin', () => {
      loadTurnstile().then(() => {
        if (widget !== undefined) return;
        const box = document.createElement('div');
        submit.before(box);
        widget = window.turnstile.render(box, { sitekey: SITE_KEY });
      }).catch(() => {
        status.textContent = 'The spam check did not load. Please refresh or email hello@snazzydigitals.com.';
      });
    }, { once: true });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    form.querySelectorAll('.field-error').forEach((el) => el.remove());
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));

    const data = Object.fromEntries(new FormData(form));
    data.turnstileToken = data['cf-turnstile-response'] || '';
    delete data['cf-turnstile-response'];
    if (SITE_KEY && !data.turnstileToken) {
      status.textContent = 'Please wait for the spam check, then try again.';
      return;
    }

    submit.disabled = true;
    submit.textContent = 'Sending…';
    status.textContent = '';
    try {
      const response = await fetch(`/api/${type}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (result.ok) {
        try { sessionStorage.setItem('submitted', type); } catch (e) {}
        location.href = `/thank-you/?form=${type}`;
        return;
      }
      if (result.error === 'validation') {
        showErrors(form, result.fields || {});
        status.textContent = 'Please check your details.';
      } else {
        status.textContent = 'We could not send this. Please try again shortly or email hello@snazzydigitals.com.';
      }
    } catch (error) {
      status.textContent = 'You may be offline. Your entries are kept. Try again or email hello@snazzydigitals.com.';
    }
    submit.disabled = false;
    submit.textContent = label;
    if (widget !== undefined) window.turnstile.reset(widget);
  });
});