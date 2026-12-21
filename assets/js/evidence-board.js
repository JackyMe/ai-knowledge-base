// The four examples and the one amendment are part of the article. Nothing is sent or saved.
(() => {
  for (const board of document.querySelectorAll('.evidence-board')) {
    const controls = board.querySelector('.evidence-controls');
    const choices = Array.from(controls.querySelectorAll('button[data-filter]'));
    const amend = controls.querySelector('input[type="checkbox"]');
    const query = controls.querySelector('input[type="search"]');
    const rows = Array.from(board.querySelectorAll('[data-task]'));
    const status = board.querySelector('[role="status"]');
    const clear = controls.querySelector('[data-clear]');
    const empty = board.querySelector('.evidence-empty');
    const normalize = value => value.normalize('NFKC').toLowerCase().trim();
    let filter = 'all';

    function render() {
      const term = normalize(query.value);
      const totals = {all: rows.length, confirmed: 0, pending: 0, suggested: 0};
      let shown = 0;
      for (const row of rows) {
        const changed = amend.checked && row.hasAttribute('data-amendment');
        const state = changed ? 'confirmed' : row.dataset.task;
        totals[state]++;
        row.dataset.state = state;
        const text = row.querySelector('[data-task-text]');
        const badge = row.querySelector('[data-task-state]');
        if (changed) {
          text.textContent = row.dataset.amendment;
          badge.textContent = amend.dataset.label;
        } else if (row.hasAttribute('data-amendment')) {
          text.textContent = text.dataset.original;
          badge.textContent = badge.dataset.original;
        }
        const matches = normalize(row.querySelector('strong').textContent).includes(term);
        row.hidden = !matches || (filter !== 'all' && state !== filter);
        if (!row.hidden) shown++;
      }
      for (const choice of choices) {
        choice.setAttribute('aria-pressed', String(choice.dataset.filter === filter));
        choice.querySelector('span').textContent = totals[choice.dataset.filter];
      }
      // Counts on the filters show the full dataset. The live count includes the search.
      status.textContent = status.dataset.label.replace('{n}', shown).replace('{total}', rows.length);
      empty.hidden = shown !== 0;
      clear.disabled = !query.value;
    }
    for (const field of board.querySelectorAll('[data-amendment] [data-task-text], [data-amendment] [data-task-state]')) {
      field.dataset.original = field.textContent;
    }
    for (const choice of choices) {
      choice.addEventListener('click', () => {
        filter = choice.dataset.filter;
        render();
      });
    }
    amend.addEventListener('change', render);
    query.addEventListener('input', render);
    clear.addEventListener('click', () => {
      query.value = '';
      query.focus();
      render();
    });
    render();
    controls.hidden = false;
  }
})();
