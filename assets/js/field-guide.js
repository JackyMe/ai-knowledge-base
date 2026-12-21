// The exercise is evaluated in this tab. No model or network call is needed.
(() => {
  const form = document.querySelector('.grade-lab');
  const result = form.querySelector('output');
  const key = form.querySelector('.grade-explanation');
  const runs = Array.from(form.querySelectorAll('fieldset'));
  function clear() {
    result.textContent = '';
    key.open = false;
    for (const row of runs) row.removeAttribute('aria-invalid');
  }
  form.addEventListener('reset', clear);
  form.addEventListener('change', clear);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const answers = runs.map(run => run.querySelector('input:checked')?.value);
    const missing = answers.indexOf(undefined);
    if (missing !== -1) {
      result.textContent = form.dataset.missing;
      runs[missing].querySelector('input').focus();
      return;
    }
    let errors = 0;
    runs.forEach((row, index) => {
      const wrong = answers[index] !== row.dataset.answer;
      row.setAttribute('aria-invalid', String(wrong));
      if (wrong) errors++;
    });
    result.textContent = errors ? form.dataset.wrong.replace('{n}', errors) : form.dataset.right;
    key.open = true;
  });
  // Keep the sample readable while loading. Never let a native GET erase the selections.
  form.querySelector('[type="submit"]').disabled = false;
})();
