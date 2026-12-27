const form = new URLSearchParams(location.search).get('form');
let flag;
try { flag = sessionStorage.getItem('submitted'); } catch (e) {}

if (form && form === flag) {
  const variant = document.querySelector(`[data-variant="${CSS.escape(form)}"]`);
  if (variant) {
    document.querySelector('[data-variant="neutral"]').hidden = true;
    variant.hidden = false;
    if (form === 'brochure') variant.querySelector('.brochure-link').click();
  }
}