'use strict';
/* Read-only details for records that do not have a screen-specific popup. */
const RecordDetails = (() => {
  const controls = 'button, a, input, select, textarea, label, summary, [contenteditable], [role="button"], [data-go], .ss-box';
  const customRow = '[data-meter-row], [data-au]';
  const actionRow = '[data-tf-ed], [data-fx-open]';
  const targets = 'table.data-table tbody tr, .fl-rank-row:not(summary), .fl-crit-item, .rank-row, .db-rail-row, .flow-node, .flow-arrow';
  const text = node => (node?.innerText ?? node?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const visualClasses = /^(loss-pct|critical|negative|warning|normal|badge(-(?:success|warning|error|info|neutral))?|st-chip|st-(?:measured|manual|estimated|missing|partial|na)|dept-chip|dept-(?:gen|trn|dst)|sub-date|muted-sm|unit|err-txt|warn-txt|ok-txt)$/;

  function valueMarkup(node) {
    if (node.nodeType === Node.TEXT_NODE) return UI.esc(node.textContent);
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches('button, select, input, textarea, svg, [aria-hidden="true"]')) return '';
    const body = [...node.childNodes].map(valueMarkup).join('');
    const cls = [...node.classList].filter(name => visualClasses.test(name)).join(' ');
    if (node.matches('br')) return '<br>';
    const tag = node.matches('strong, b, code, small, i') ? node.localName : node.matches('div') ? 'div' : 'span';
    return cls || node.matches('strong, b, code, small, i, div') ? `<${tag}${cls ? ` class="${cls}"` : ''}>${body}</${tag}>` : body;
  }

  function tableFields(row) {
    const table = row.closest('table');
    const columns = [];
    /* Use the lowest available header in each column, including grouped headers. */
    for (const headerRow of table.tHead?.rows || []) {
      let column = 0;
      for (const cell of headerRow.cells) {
        while (columns[column]?.bottom > headerRow.rowIndex) column++;
        for (let i = 0; i < cell.colSpan; i++) columns[column++] = {
          label: text(cell), bottom: headerRow.rowIndex + cell.rowSpan,
        };
      }
    }
    let column = 0;
    return [...row.cells].flatMap(cell => {
      const label = columns[column]?.label || '';
      column += cell.colSpan;
      const value = [...cell.childNodes].map(valueMarkup).join('').trim();
      return label && value && text(cell) !== '—' ? [[label, value]] : [];
    });
  }

  function cardFields(record) {
    const read = selector => text(record.querySelector(selector));
    const value = read('.fl-rank-pct, .fl-crit-header .badge, .rank-val, .db-rail-val, .kpi-card-value, .db-kpi-val, .flow-node-val, .flow-loss');
    const metric = record.querySelector('.fl-rank-pct, .rank-val, .flow-loss');
    const color = metric?.style.color;
    const notes = read('.fl-rank-sub, .fl-crit-sub, .rank-meta, .db-rail-meta, .kpi-card-label, .db-kpi-sub, .flow-node-extra, .flow-dept');
    const extra = read('.fl-rank-ntl, .fl-crit-meta, .kpi-card-delta, .flow-st');
    return [[i18n.L('តម្លៃ', 'Value'), value, color], [i18n.t('details'), notes], [i18n.L('ព័ត៌មានបន្ថែម', 'Additional information'), extra]]
      .filter(([, entry]) => entry);
  }

  function show(record, trigger) {
    const isRow = record.matches('tr');
    const fields = isRow ? tableFields(record) : cardFields(record);
    if (!fields.length) return;
    const card = record.closest('.card');
    const page = record.closest('#content')?.querySelector('.page-header h1');
    const context = text(card?.querySelector('.card-title')) || text(page);
    const firstCell = isRow ? record.cells[0].cloneNode(true) : null;
    firstCell?.querySelectorAll('button, select, input, textarea').forEach(el => el.remove());
    const name = isRow ? text(firstCell) : text(record.querySelector('.fl-rank-id, .fl-crit-id, .rank-where, .db-rail-where, .kpi-card-category, .db-kpi-label, .flow-node-label, .flow-lv'));
    if (isRow) {
      const rows = fields.map(([label, value]) => `<tr><th scope="row">${UI.esc(label)}</th><td>${value}</td></tr>`).join('');
      UI.detailModal({ id: UI.esc(name || context), sub: UI.esc(context), trigger,
        sections: [{ title: i18n.L('ព័ត៌មានលម្អិត', 'Details'), html: `<table class="dt-kv"><tbody>${rows}</tbody></table>` }] });
    } else {
      UI.detailModal({ id: UI.esc(name || context), sub: UI.esc(context), fields, trigger });
    }
  }

  function bind(record, open) {
    record.dataset.recordDetails = '';
    record.tabIndex = 0;
    if (!record.matches('tr')) record.setAttribute('role', 'button');
    record.addEventListener('click', e => {
      const control = e.target.closest(controls);
      if (!e.defaultPrevented && (!control || control === record)) open();
    });
    record.addEventListener('keydown', e => {
      if (e.target !== record || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      open();
    });
  }

  function attach(root) {
    for (const record of root.querySelectorAll(targets)) {
      if (record.matches(customRow) || record.closest('[data-go]') || record.hasAttribute('data-record-details') ||
          record.querySelector('.empty-cell') || (record.matches('tr') && record.cells.length < 2)) continue;
      if (record.matches(actionRow)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'record-detail-button';
        button.textContent = i18n.t('details');
        button.addEventListener('click', e => { e.stopPropagation(); show(record, button); });
        record.cells[0].append(button);
        continue;
      }
      if (record.onclick) continue;
      bind(record, () => show(record, record));
    }
  }

  return { attach, bind };
})();
