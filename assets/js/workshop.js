(() => {
  const labels = document.body.dataset;
  document.querySelectorAll('.quiz').forEach(quiz => {
    const choices = quiz.querySelectorAll('button');
    for (const choice of choices) {
      choice.addEventListener('click', () => {
        const correct = choice.dataset.answer === quiz.dataset.correct;
        for (const option of choices) option.setAttribute('aria-pressed', String(option === choice));
        quiz.querySelector('[role=status]').textContent = correct ? labels.right : labels.wrong;
        quiz.querySelector('.explanation').hidden = false;
      });
    }
  });

  const form = document.querySelector('.calculator');
  const rows = [...form.querySelectorAll('.metric-row')];
  const format = new Intl.NumberFormat(document.documentElement.lang, {
    style: 'percent', maximumFractionDigits: 2
  });
  function calculate() {
    let total = 0, present = 0, sum = 0;
    let valid = true;
    for (const row of rows) {
      const [size, count] = row.querySelectorAll('input');
      const n = size.valueAsNumber;
      const k = count.valueAsNumber;
      const ok = size.validity.valid && count.validity.valid && k <= n;
      row.querySelector('output').value = ok ? format.format(k / n) : '—';
      count.setAttribute('aria-invalid', String(!count.validity.valid || k > n));
      size.setAttribute('aria-invalid', String(!size.validity.valid));
      valid = valid && ok;
      total += n;
      present += k;
      sum += k / n;
    }
    const [combined, average] = form.querySelectorAll('.comparison strong');
    combined.textContent = valid ? format.format(present / total) : '—';
    average.textContent = valid ? format.format(sum / rows.length) : '—';
    form.querySelector('[role=status]').textContent = valid ? '' : form.dataset.invalid;
  }
  form.addEventListener('input', calculate);
  form.addEventListener('reset', () => requestAnimationFrame(calculate));
  form.addEventListener('submit', event => event.preventDefault());
  calculate();
})();
