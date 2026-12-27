const chips = document.querySelector('.chips');
const cards = [...document.querySelectorAll('[data-tags]')];
const tags = ['All', ...new Set(cards.flatMap((card) => card.dataset.tags.split('|')))];

tags.forEach((tag) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = tag;
  button.setAttribute('aria-pressed', tag === 'All');
  button.addEventListener('click', () => {
    chips.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === button));
    cards.forEach((card) => {
      card.hidden = tag !== 'All' && !card.dataset.tags.split('|').includes(tag);
    });
  });
  chips.append(button);
});