(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count = el => {
    const end = +el.dataset.count, t0 = performance.now();
    (function step(now) {
      const p = Math.min(1, Math.max(0, now - t0) / 1300);
      el.textContent = (end * (1 - (1 - p) ** 3)).toFixed(2);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  };
  const watch = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    watch.unobserve(e.target);
    e.target.classList.add('seen');
    if (!still) e.target.querySelectorAll('[data-count]').forEach(count);
  }), { threshold: .25 });
  document.querySelectorAll('.v-score,.story,.road,.v-sim').forEach(el => watch.observe(el));

  document.querySelectorAll('.quiz').forEach(quiz => {
    const buttons = quiz.querySelectorAll('[data-pick]');
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      quiz.querySelector('.you').textContent = button.dataset.pick === quiz.dataset.answer ? 'Great minds. ' : button.dataset.pick === 'go' ? 'Hmm, bold. ' : 'Very polite. ';
      quiz.classList.add('done', 'seen');
      quiz.querySelector('.reveal').focus({ preventScroll: true });
    }));
  });

  const human = document.querySelector('#human');
  const sync = () => document.querySelector('.v-roads').classList.toggle('hide-human', !human.checked);
  human.addEventListener('change', sync); sync();

  const typed = document.querySelector('#typed');
  if (!still) {
    const text = typed.textContent;
    typed.style.minHeight = typed.offsetHeight + 'px';
    typed.setAttribute('aria-label', text);
    let n = 0; typed.textContent = '';
    const timer = setInterval(() => { typed.textContent = text.slice(0, ++n); if (n >= text.length) clearInterval(timer); }, 32);
  }
})();
