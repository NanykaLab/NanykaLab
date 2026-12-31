/** "All games": cards open as they come into view, and their characters lean with the pointer. */
const root = document.documentElement;
const cards = [...document.querySelectorAll<HTMLElement>('.card')];

if (root.classList.contains('motion-on')) {
  root.classList.add('cards-on'); // only now may the cards start closed
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    seen.unobserve(e.target);
  }), { threshold: 0.2 });
  cards.forEach((card) => {
    seen.observe(card);
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      card.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    });
    card.addEventListener('pointerleave', () => { card.style.setProperty('--mx', '0'); card.style.setProperty('--my', '0'); });
  });

  // The eyes on the "All games" tag watch the pointer.
  const tag = document.querySelector<HTMLElement>('.skip')!;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || scrollY > document.querySelector<HTMLElement>('#games')!.offsetTop) return;
    const r = tag.getBoundingClientRect(), x = e.clientX - r.left - 24, y = e.clientY - r.top - r.height / 2, d = Math.max(Math.hypot(x, y), 1);
    const near = Math.min(d / 60, 1);
    tag.style.setProperty('--ex', ((x / d) * near).toFixed(2));
    tag.style.setProperty('--ey', ((y / d) * near).toFixed(2));
  }, { passive: true });
}
