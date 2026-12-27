// Pre-select this service in the consultation forms
document.querySelectorAll('select[name="service"]').forEach((select) => {
  select.value = 'corporate-training';
});