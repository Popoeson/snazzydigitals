// If an image hasn't been uploaded yet, show the coloured block instead
document.querySelectorAll('.media img').forEach((img) => {
  if (img.complete && !img.naturalWidth) img.remove();
  else img.addEventListener('error', () => img.remove());
});