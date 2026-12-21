/* The document already contains the complete worked examples. Replace static
   choices only after their handlers exist, including over slow connections. */
(() => {
  const labels = document.body.dataset;
  for (const quiz of document.querySelectorAll('.quiz')) {
    const options = quiz.querySelector('.quiz-options');
    const review = quiz.querySelector('.quiz-review');
    const explanation = review.querySelector('.explanation');
    const focusOnReview = review.contains(document.activeElement);
    const choices = Array.from(options.children, (item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.answer = index;
      button.textContent = item.textContent;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        const correct = button.dataset.answer === quiz.dataset.correct;
        for (const option of choices) option.setAttribute('aria-pressed', String(option === button));
        quiz.querySelector('[role=status]').textContent = correct ? labels.right : labels.wrong;
        explanation.hidden = false;
      });
      return button;
    });
    // A reader may already have requested the explanation while JS was loading.
    if (review.open) {
      review.replaceWith(review.querySelector('.quiz-solution'), explanation);
    } else {
      explanation.hidden = true;
      review.replaceWith(explanation);
    }
    options.replaceWith(...choices);
    if (focusOnReview) choices[0].focus({preventScroll:true});
  }

  const form = document.querySelector('.calculator');
  const rows = [...form.querySelectorAll('.metric-row')];
  const format = new Intl.NumberFormat(document.documentElement.lang, {
    style: 'percent', maximumFractionDigits: 2
  });
  function calculate() {
    let total = 0, present = 0, sum = 0;
    let valid = true;
    const fractions = [];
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
      fractions.push(k + ' ÷ ' + n);
    }
    const [combined, average] = form.querySelectorAll('.comparison strong');
    const [totals, means] = form.querySelectorAll('.comparison small');
    combined.textContent = valid ? format.format(present / total) : '—';
    average.textContent = valid ? format.format(sum / rows.length) : '—';
    totals.textContent = valid ? present + ' ÷ ' + total : '';
    means.textContent = valid ? '(' + fractions.join(' + ') + ') ÷ ' + rows.length : '';
    form.querySelector('[role=status]').textContent = valid ? '' : form.dataset.invalid;
  }
  form.addEventListener('input', calculate);
  form.addEventListener('reset', () => requestAnimationFrame(calculate));
  form.addEventListener('submit', event => event.preventDefault());
  window.addEventListener('pageshow', calculate);
  for (const control of form.querySelectorAll('input,button')) control.disabled = false;
  calculate();
  form.querySelector('.live-inputs').hidden = false;
  form.querySelector('.live-reset').hidden = false;
})();

(() => {
  const dataset = document.querySelector('.project-dataset');
  if (!dataset) return;
  const chart = document.querySelector('.project-chart');
  function showStep() {
    const step = Number(dataset.querySelector('[name="clean-step"]:checked').value);
    dataset.querySelectorAll('[data-reason]').forEach(note => {
      note.hidden = Number(note.dataset.reason) !== step;
    });
    dataset.querySelectorAll('[data-until]').forEach(row => {
      row.hidden = Number(row.dataset.until) <= step;
    });
    const full = dataset.querySelector('.all-records');
    full.querySelector('output').value = full.querySelectorAll('tbody tr:not([hidden])').length;
  }
  function showChart() {
    const mode = chart.querySelector('[name="chart-mode"]:checked').value;
    chart.querySelectorAll('[data-chart]').forEach(panel => {
      panel.hidden = panel.dataset.chart !== mode;
    });
  }
  dataset.addEventListener('change', showStep);
  chart.addEventListener('change', showChart);
  // A browser may restore form selections when returning from another chapter.
  window.addEventListener('pageshow', () => { showStep(); showChart(); });
  showStep();
  showChart();
  for (const element of document.querySelectorAll('[data-interactive]')) {
    element.textContent = element.dataset.interactive;
  }
  for (const heading of document.querySelectorAll('[data-reason] b, [data-chart] h4')) {
    heading.hidden = true;
  }
  dataset.querySelector('.project-steps').disabled = false;
  for (const control of chart.querySelectorAll('input')) control.disabled = false;
  dataset.querySelector('.project-steps').hidden = false;
  chart.querySelector('.chart-switch').hidden = false;
})();
