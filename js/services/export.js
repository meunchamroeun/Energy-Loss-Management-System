'use strict';
/* ═══════════════════════════════════════════════════════════
   ExportService — CSV download (works offline, no library).
   Excel / PDF buttons in the prototype show what the real
   export will contain; the file itself is CSV with a BOM so
   Excel opens Khmer text correctly.
   ═══════════════════════════════════════════════════════════ */
const ExportService = (() => {
  function _cell(v) {
    if (v === null || v === undefined) return '';
    const s = String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function csv(filename, headers, rows) {
    const lines = [headers.map(_cell).join(',')].concat(rows.map(r => r.map(_cell).join(',')));
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename.endsWith('.csv') ? filename : filename + '.csv';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    Toast.show(i18n.L('បាននាំចេញ ' + a.download, 'Exported ' + a.download), 'success');
  }

  return { csv };
})();
