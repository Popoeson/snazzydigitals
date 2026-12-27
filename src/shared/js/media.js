// Show the coloured block if an image hasn't been uploaded yet
document.querySelectorAll('.media img').forEach((img) => {
  if (img.complete && !img.naturalWidth) img.remove();
  else img.addEventListener('error', () => img.remove());
});