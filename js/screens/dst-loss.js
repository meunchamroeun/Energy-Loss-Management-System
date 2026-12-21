'use strict';
/* Oone Billing loss analysis by level (/dst/loss/overview, /dst/loss/mv, /dst/loss/lv).
   Read-only view; preliminary variance is never presented as verified loss or fed to official reports. */
const DstLossScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  const n = v => Number.isFinite(v) ? UI.num(v, Number.isInteger(v) ? 0 : 2) : '—';
  const isVerified = r => !!r && r.physicalVerified === true && r.status === 'verified' && !(r.flags || []).length;
  const esc = x => UI.esc(x === undefined || x === null ? '' : String(x));
  const uniq = values => [...new Set(values)];
  const mLabel = m => (typeof UI.monthLabel === 'function' ? UI.monthLabel(m) : m);
  const dmy = s => s ? String(s).slice(0, 10).split('-').reverse().join('/') : '—';
  const filters = { branch: '', cabin: '', status: '' };
  const statusLabel = key => key === 'verified'
    ? L('Billing ផ្គូផ្គង · គម្លាតបឋម', 'Billing comparable · Preliminary variance')
    : L('រង់ចាំផ្ទៀងផ្ទាត់ · គម្លាតបឋម', 'Pending · Preliminary variance');

  const labels = {
    ambiguous_placement: ['វគ្គវិក្កយបត្រឆ្លងទីតាំង', 'Unresolved billing location'],
    unknown_side: ['មិនទាន់បញ្ជាក់ទីតាំងវាស់', 'Unknown meter side'],
    no_billing: ['ខ្វះ Billing', 'Missing billing'],
    partial_billing: ['Billing មិនគ្រប់', 'Partial billing'],
    zero_billing: ['Billing សូន្យ', 'Zero billing'],
    no_edc_check: ['គ្មាន EDC CHECK', 'No EDC CHECK'],
    no_transformer: ['គ្មានត្រង់ស្វូ', 'No transformer'],
    no_meter: ['គ្មាននាឡិកា', 'No meter'],
    period_mismatch: ['វគ្គស្រង់ខុសគ្នា', 'Period mismatch'],
    needs_review: ['រង់ចាំផ្ទៀងផ្ទាត់', 'Pending verification'],
    duplicate: ['ស្ទួន', 'Duplicate'],
    incomplete_boundary: ['ព្រំដែនវាស់មិនគ្រប់', 'Incomplete boundary'],
    negative_loss: ['គម្លាតអវិជ្ជមាន', 'Negative variance'],
    mixed_boundary: ['នាឡិកាស្ទង់ខាង MV និង LV លាយគ្នា', 'Mixed MV and LV meters'],
    missing_input: ['ខ្វះថាមពលចូល', 'Missing input'],
    zero_input: ['ថាមពលចូលសូន្យ', 'Zero input'],
    missing_output: ['ខ្វះថាមពលចេញ', 'Missing output'],
    missing_billing: ['ខ្វះ Billing', 'Missing billing'],
    incomplete_billing: ['Billing មិនគ្រប់', 'Incomplete billing'],
    missing_primary: ['ខ្វះនាឡិកា MV', 'Missing MV meter'],
    missing_secondary: ['ខ្វះនាឡិកា LV', 'Missing LV meter'],
    shared_meter: ['នាឡិកាវាស់រួម', 'Shared meter'],
    zero_sales: ['ការលក់សូន្យ', 'Zero sales'],
  };

  const statusTexts = r => {
    if (!r) return [L('រង់ចាំផ្ទៀងផ្ទាត់', 'Pending verification')];
    if (isVerified(r)) return [L('ផ្ទៀងផ្ទាត់បាន', 'Verified')];
    if (r.comparable === true) return [L('Billing ផ្គូផ្គង · គម្លាតបឋម', 'Billing matched · Preliminary variance')];
    const items = (r.flags || []).map(k => labels[k] ? L(...labels[k]) : String(k));
    return items.length ? items : [L('រង់ចាំផ្ទៀងផ្ទាត់', 'Pending verification')];
  };

  function flag(r) {
    if (!r) return `<span class="badge badge-warning">${L('រង់ចាំផ្ទៀងផ្ទាត់', 'Pending verification')}</span>`;
    if (isVerified(r)) {
      return `<span class="badge badge-success">${L('ផ្ទៀងផ្ទាត់បាន', 'Verified')}</span>`;
    }
    if (r.comparable === true) {
      return `<span class="badge badge-warning">${L('Billing ផ្គូផ្គង · គម្លាតបឋម', 'Billing matched · Preliminary variance')}</span>`;
    }
    const items = (r.flags || []).map(k => labels[k] ? L(...labels[k]) : esc(k));
    if (!items.length) return `<span class="badge badge-warning">${L('រង់ចាំផ្ទៀងផ្ទាត់', 'Pending verification')}</span>`;
    return `<span class="dlv-flags">${items.map(t => `<span class="badge badge-warning">${t}</span>`).join('')}</span>`;
  }

  const statusSummary = (r, index) => {
    const items = statusTexts(r);
    const details = items.join(' · ');
    const label = isVerified(r)
      ? L('ផ្ទៀងផ្ទាត់បាន', 'Verified')
      : `${L('ពិនិត្យ', 'Review')} · ${UI.num(items.length)}`;
    const accessibleName = `${L('ស្ថានភាព', 'Status')}: ${details}`;
    return `<button type="button" class="dlv-status-summary${isVerified(r) ? ' is-verified' : ''}" data-detail="${index}" aria-haspopup="dialog" aria-label="${esc(accessibleName)}" title="${esc(details)}">${esc(label)}</button>`;
  };

  function table(cols, rows, emptyText) {
    return UI.table(
      cols.map(label => ({ label, align: /kWh|%/.test(label) ? 'r' : '' })),
      rows,
      emptyText ? { empty: emptyText } : undefined
    );
  }

  const limit = key => {
    const t = typeof SetupData !== 'undefined' ? SetupData.thresholds().find(x => x.key === key) : null;
    return t && Number.isFinite(t.pct) ? t.pct : key === 'dst_fd' ? 4 : 5;
  };
  const limitKwh = key => {
    const t = typeof SetupData !== 'undefined' ? SetupData.thresholds().find(x => x.key === key) : null;
    return t && Number.isFinite(t.kwh) ? t.kwh : 1000;
  };
  const prelimText = (diff, diffPct) => Number.isFinite(diff)
    ? `${n(diff)} kWh` + (Number.isFinite(diffPct) ? ` (${UI.num(diffPct, 2)}%)` : '')
    : '—';
  const span = (a, b) => a && b ? esc(dmy(a)) + ' → ' + esc(dmy(b)) : '—';
  const sideLabel = side => {
    const s = String(side || 'unknown').toLowerCase();
    if (s === 'mv') return L('ខាង MV', 'MV side');
    if (s === 'lv') return L('ខាង LV', 'LV side');
    if (s === 'common') return L('វាស់រួម', 'Shared');
    if (s === 'outgoing') return L('ទ្វារចេញ', 'Outgoing');
    return L('មិនទាន់បញ្ជាក់ (គម្លាតបឋម)', 'Unconfirmed (preliminary)');
  };
  const basisLabel = (r, level) => {
    if (level === 'overview' || !r.levelBasis || r.levelBasis === 'confirmed') return sideLabel(r.side);
    const up = level.toUpperCase();
    if (r.levelBasis === 'tariff') return L(`${up} តាមប្រភេទថ្លៃ (មិនទាន់បញ្ជាក់)`, `${up} by tariff (unconfirmed)`);
    if (r.levelBasis === 'mixed') return L('MV + LV លាយគ្នា · CHECK មិនបែងចែកបាន', 'MV + LV mixed · CHECK cannot be split');
    return L('គ្មាន EDC CHECK ខាងនេះ', 'No EDC CHECK on this side');
  };
  const candidateTag = mp => {
    if (mp && mp.status === 'verified' && mp.elmsCabinCode) {
      return `<span class="badge badge-success">${esc(mp.elmsCabinCode)}</span>`;
    }
    if (mp && mp.candidate) {
      return `<span class="badge badge-warning">${L('តម្រុយមិនទាន់បញ្ជាក់', 'Unconfirmed')}: ${esc(mp.candidate)}</span>`;
    }
    return '<span class="muted-sm">—</span>';
  };
  const periodCell = r => {
    const chk = span(r.checkFrom, r.checkTo);
    const bills = (r.cycles || []).length ? r.cycles.map(c => span(...c.split('|'))).join('<br>') : '—';
    const mismatch = (r.flags || []).includes('period_mismatch')
      ? `<br><span class="badge badge-warning">${L('វគ្គស្រង់ខុសគ្នា', 'Period mismatch')}</span>` : '';
    return `<span class="dlv-per">EDC CHECK ${chk}<br>Billing ${bills}</span>${mismatch}`;
  };

  /* TL / NTL joins DstMaster.list('insp') ONLY by verified mapping.elmsCabinCode, never by unverified candidate. */
  function inspOf(row, month) {
    if (typeof DstMaster === 'undefined' || !row || !row.mapping || row.mapping.status !== 'verified' || !row.mapping.elmsCabinCode) {
      return null;
    }
    return DstMaster.list('insp').filter(x => x.cabin === row.mapping.elmsCabinCode && x.month === month).pop() || null;
  }
  function inspCell(x, row) {
    if (!row || !row.mapping || row.mapping.status !== 'verified' || !row.mapping.elmsCabinCode) {
      return `<span class="muted-sm">${L('មិនទាន់ភ្ជាប់កាប៊ីន ELMS', 'ELMS cabin not linked')}</span>`;
    }
    if (!x) return `<span class="muted-sm">${L('មិនទាន់ចុះពិនិត្យ', 'Not inspected yet')}</span>`;
    const c = DstMaster.cause(x.cause), kind = c ? c[1] : '';
    return (kind ? `<span class="badge ${kind === 'NTL' ? 'badge-warning' : kind === 'TL' ? 'badge-info' : 'badge-neutral'}">${kind === 'other' ? L('ផ្សេងៗ', 'Other') : esc(kind)}</span> ` : '') +
      (c ? esc(L(c[2], c[3])) : '') + ` <span class="muted-sm">(${esc(DstMaster.lab(DstMaster.INSP_STATUS, x.status))})</span>`;
  }

  function chart(slots, valueOf) {
    const vals = slots.map(valueOf);
    const max = Math.max(1, ...vals.map(v => Math.abs(v || 0)));
    return '<div class="dlv-chart">' + slots.map((slot, i) => {
      const val = vals[i];
      return `<div class="dlv-col" title="${esc(slot.month)} · ${n(val)} kWh"><strong>${n(val)}</strong>
       <div class="dlv-bar ${val !== null && val < 0 ? 'minus' : ''}" style="height:${val === null ? 0 : Math.abs(val) / max * 65}%"></div>
       <span>${esc(slot.month)}</span></div>`;
    }).join('') + '</div>';
  }

  function mount(params, path) {
    const root = document.getElementById('content');
    const level = path.split('/').pop();
    const D = DstLoss;
    const item = typeof Sidebar !== 'undefined' ? Sidebar.findItem(path) : null;
    const title = item ? i18n.t(item.label) : level;
    const B = typeof DstBilling !== 'undefined' && DstBilling.hasData() ? DstBilling : null;
    const month = typeof DataService !== 'undefined'
      ? DataService.getMonth()
      : (B && typeof B.lossMonth === 'function' ? B.lossMonth() : '');

    root.innerHTML = UI.pageHeader({
      title,
      sub: L('ព្រំដែន Loss និងគម្លាត Oone Billing បឋម · Loss រង់ចាំអំណាន និង Mapping ផ្ទៀងផ្ទាត់', 'Loss boundaries and preliminary Oone Billing variance · loss remains pending until readings and mappings are verified'),
      actions: '',
    }) + '<div class="dlv"><div class="dlv-body" aria-live="polite"></div></div>';

    root.querySelector('.filter-bar')?.classList.add('dlv-filter-bar');
    const fc = root.querySelector('.filter-bar .filter-controls');
    if (fc && typeof fc.insertAdjacentHTML === 'function') {
      fc.insertAdjacentHTML('afterbegin', '<div class="dlv-filters" style="display:contents"></div>');
    } else {
      const dlv = root.querySelector('.dlv');
      if (dlv && typeof dlv.insertAdjacentHTML === 'function') {
        dlv.insertAdjacentHTML('afterbegin', '<div class="dlv-filters"></div>');
      }
    }
    const form = root.querySelector('.dlv-filters');
    const body = root.querySelector('.dlv-body');
    if (typeof UI.bindPage === 'function') UI.bindPage(root);

    const snap = B && typeof B.getSnapshot === 'function' ? B.getSnapshot() : null;
    const snapData = (snap && snap.data) || {};
    const allBranches = snapData.branches || [];
    const allCabins = snapData.cabins || [];
    const branchById = new Map(allBranches.map(b => [b.id, b]));
    const branchText = id => {
      const b = branchById.get(id);
      return b ? `${b.code || b.id} · ${L(b.nameKm, b.nameEn)}` : (id || '—');
    };

    function render() {
      const branchOpts = allBranches.map(b => [b.id, `${b.code || b.id} · ${L(b.nameKm, b.nameEn)}`]);
      if (filters.branch && !branchOpts.some(o => o[0] === filters.branch)) filters.branch = '';
      const scopedCabins = filters.branch ? allCabins.filter(c => c.branchId === filters.branch) : allCabins;
      const cabinOpts = scopedCabins.map(c => [c.id, c.demoCode || c.code]);
      if (filters.cabin && !cabinOpts.some(o => o[0] === filters.cabin)) filters.cabin = '';
      const statusOpts = [['verified', statusLabel('verified')], ['pending', statusLabel('pending')]];
      if (filters.status && !statusOpts.some(o => o[0] === filters.status)) filters.status = '';

      const selectHtml = (key, label, opts) => {
        const allOpt = [['', `${label} · ${L('ទាំងអស់', 'All')}`]].concat(opts);
        return `<select class="filter-select" data-dlv="${key}" aria-label="${esc(label)}" title="${esc(label)}">${
          allOpt.map(([v, txt]) => `<option value="${esc(v)}"${v === filters[key] ? ' selected' : ''}>${esc(txt)}</option>`).join('')
        }</select>`;
      };
      if (form) {
        form.innerHTML = [
          selectHtml('branch', L('សាខា', 'Branch'), branchOpts),
          selectHtml('cabin', L('កាប៊ីន', 'Cabin'), cabinOpts),
          selectHtml('status', L('ស្ថានភាព', 'Status'), statusOpts),
        ].join('');
      }

      const model = D.fromBilling(B, month, {
        branch: filters.branch,
        cabin: filters.cabin,
        status: filters.status,
      });

      const models = [
        ['overview', L('គម្លាតបឋម EDC CHECK − Billing', 'Preliminary EDC CHECK − Billing'), 'Σ EDC CHECK − Σ Billing', model.overview],
        ['mv', L('MV CHECK − Billing បឋម', 'MV preliminary CHECK − Billing'), L('EDC CHECK (MV) − Billing អតិថិជន MV · កម្រិតរង់ចាំផ្ទៀងផ្ទាត់', 'EDC CHECK (MV) − MV customer billing · verification pending'), model.mv],
        ['lv', L('LV CHECK − Billing បឋម', 'LV preliminary CHECK − Billing'), L('EDC CHECK (LV) − Billing អតិថិជន LV · កម្រិតរង់ចាំផ្ទៀងផ្ទាត់', 'EDC CHECK (LV) − LV customer billing · verification pending'), model.lv],
      ];
      const activeModel = models.find(m => m[0] === level)?.[3] || model.overview;
      const levelModel = level === 'mv' || level === 'lv' ? model.levels[level] : null;
      /* Colour by preliminary variance using the /dst/cabin bands. */
      const sevColor = (v, lim) => !Number.isFinite(v) ? 'var(--c-muted)' : v < 0 ? '#3B82F6' : v >= lim * 2 ? '#EF4444' : v >= lim ? '#F59E0B' : '#10B981';
      const kpiCards = models.map(([key, name, formula, r]) => {
        const lim = limit('dst_cab');
        const shown = r.preliminaryPct;
        const value = Number.isFinite(shown)
          ? `<span style="color:${sevColor(shown, lim)}">${UI.num(shown, 2)}%</span> <span class="dlv-tag">${L('បឋម', 'Prelim.')}</span>`
          : '—';
        const sub = `${L('គម្លាតបឋម', 'Preliminary variance')} ${prelimText(r.preliminaryDiff, null)} · ${L('Loss', 'Loss')}: —`;
        return UI.kpi({
          icon: key === 'overview' ? 'activity' : 'layers',
          label: name,
          value,
          sub,
          status: formula,
          ringColor: sevColor(shown, lim),
        }).replace('class="kpi-card elms-kpi', `data-dlv-kpi="${key}" class="kpi-card elms-kpi${key === level ? ' dlv-on' : ''}`);
      }).join('');

      const ov = model.overview;
      const cur = levelModel ? activeModel : ov;
      const matchedCount = levelModel ? (activeModel.matched || 0)
        : model.rows.filter(r => Number.isFinite(r.check) && r.check > 0 && Number.isFinite(r.billed)).length;
      // The balance uses matched cabins only (both EDC CHECK and Billing), so CHECK − Billing = variance adds up on screen.
      const stages = [
        [L('ថាមពលចូលកាប៊ីន (EDC CHECK)', 'Energy into cabins (EDC CHECK)'), cur.preliminaryCheck ?? (isVerified(cur) ? cur.input : null),
          `${UI.num(matchedCount)} ${L('កាប៊ីនមានទាំង CHECK និង Billing', 'cabins with both CHECK and Billing')}`],
        [L('ថាមពលលក់ឲ្យអតិថិជន (Billing)', 'Energy sold to customers (Billing)'), cur.preliminaryBilled ?? (isVerified(cur) ? cur.output : null),
          Number.isFinite(cur.totalBilled) ? `${L('Billing សរុបទាំងអស់ (រួមកាប៊ីនគ្មាន CHECK)', 'All billing incl. cabins without CHECK')}: ${n(cur.totalBilled)} kWh` : ''],
        [L('គម្លាតបឋម CHECK − Billing', 'Preliminary CHECK − Billing variance'),
          cur.preliminaryDiff,
          Number.isFinite(cur.preliminaryPct) ? `${UI.num(cur.preliminaryPct, 2)}% ${L('នៃថាមពលចូល', 'of energy in')}` : ''],
      ];
      const ceiling = Math.max(1, ...stages.map(([, v]) => Math.abs(v || 0)));
      const lastStage = stages.length - 1;
      const flowRows = stages.map(([name, v, hint], i) => {
        const kind = i === lastStage ? (v < 0 ? ' wf-neg' : ' wf-loss') : '';
        const width = v === null || v === undefined ? 0 : Math.abs(v) / ceiling * 100;
        return `<div class="wf-row dlv-wf-row${kind}" data-dlv-stage="${i}">
          <span class="wf-label">${i === lastStage ? '= ' : i === lastStage - 1 ? '− ' : ''}${name}${hint ? `<small>${esc(hint)}</small>` : ''}</span>
          <span class="wf-track"><span class="wf-bar" style="width:${width}%"></span></span>
          <span class="wf-val">${n(v)} kWh</span>
        </div>`;
      }).join('');
      // Plain reading of the balance: out of every 100 kWh that enter the cabins, how much is sold and how much is lost.
      const inK = stages[lastStage - 2]?.[1], soldK = stages[lastStage - 1]?.[1];
      const soldPct = Number.isFinite(inK) && inK > 0 && Number.isFinite(soldK) ? soldK / inK * 100 : null;
      const lostPct = soldPct === null ? null : 100 - soldPct;
      const splitHtml = soldPct === null ? '' : `<div class="dlv-split" aria-hidden="true">
          <span class="dlv-split-sold" style="width:${Math.min(100, soldPct)}%"></span>
          ${lostPct > 0 ? `<span class="dlv-split-lost" style="width:${lostPct}%"></span>` : ''}
        </div>
        <p class="dlv-read">${lostPct >= 0
          ? L(`កម្រិតបឋមសម្រាប់ 100 kWh ចូលកាប៊ីន → Billing <b>${UI.num(soldPct, 1)} kWh</b> · គម្លាត <b>${UI.num(lostPct, 1)} kWh</b> · មិនមែន Loss ដែលបានផ្ទៀងផ្ទាត់`,
              `Preliminary basis for 100 kWh into cabins → Billing <b>${UI.num(soldPct, 1)} kWh</b> · variance <b>${UI.num(lostPct, 1)} kWh</b> · not verified loss`)
          : L(`Billing លើស EDC CHECK <b style="color:#3B82F6">${UI.num(-lostPct, 1)}%</b> · គម្លាតបឋមមិនមែន Loss`,
              `Billing is <b style="color:#3B82F6">${UI.num(-lostPct, 1)}%</b> above EDC CHECK · preliminary variance is not loss`)}</p>`;
      const physicalFlowHtml = level === 'mv'
        ? `<div class="dlv-physical-boundary">
             <div><span class="dlv-physical-name">${L('បាត់បង់ MV / លើត្រង់ស្វូ', 'MV loss / above transformer')}</span><strong>— kWh</strong></div>
             <p>${L('GS → Feeder 22 kV → Transformer primary', 'GS → Feeder 22 kV → transformer primary')}</p>
             <code>${L('Loss MV = ថាមពលចូលតាម Feeder 22 kV + transfer-in − transfer-out − ថាមពលអតិថិជន MV ផ្ទាល់ − អំណានខាង Primary', 'MV loss = feeder input + transfer-in − transfer-out − direct-MV delivery − transformer-primary input')}</code>
           </div>`
        : level === 'lv'
          ? `<div class="dlv-physical-boundary dlv-physical-transformer">
               <div><span class="dlv-physical-name">${L('បាត់បង់ត្រង់ស្វូ (សមាសភាគដាច់ដោយឡែក)', 'Transformer loss (separate component)')}</span><strong>— kWh</strong></div>
               <code>${L('Loss ត្រង់ស្វូ = អំណាន Primary − អំណាន Secondary', 'Transformer loss = primary input − secondary output')}</code>
             </div>`
             + `<div class="dlv-physical-boundary">
               <div><span class="dlv-physical-name">${L('បាត់បង់ LV / ក្រោមត្រង់ស្វូ', 'LV loss / below transformer')}</span><strong>— kWh</strong></div>
               <p>${L('Transformer secondary → កាប៊ីន EDC CHECK → Billing អតិថិជន', 'Transformer secondary → cabin EDC CHECK → customer billing')}</p>
               <p>${L('EDC CHECK ជាចំណុចផ្គូផ្គងកម្រិតកាប៊ីន មិនមែនអំណាន Secondary ទេ', 'Cabin EDC CHECK is an intermediate reconciliation point, not the transformer-secondary reading')}</p>
               <code>${L('Loss LV = អំណានថាមពលចេញពី Secondary − ថាមពលលក់ឲ្យអតិថិជន', 'LV loss = transformer-secondary output − billed customer energy')}</code>
             </div>`
          : `<div class="dlv-physical-boundaries">
               <div class="dlv-physical-boundary">
                 <div><span class="dlv-physical-name">${L('បាត់បង់ MV / លើត្រង់ស្វូ', 'MV loss / above transformer')}</span><strong>— kWh</strong></div>
                 <p>${L('GS → Feeder 22 kV → Transformer primary', 'GS → Feeder 22 kV → transformer primary')}</p>
                 <code>${L('Loss MV = ថាមពលចូលតាម Feeder 22 kV + transfer-in − transfer-out − ថាមពលអតិថិជន MV ផ្ទាល់ − អំណានខាង Primary', 'MV loss = feeder input + transfer-in − transfer-out − direct-MV delivery − transformer-primary input')}</code>
               </div>
               <div class="dlv-physical-boundary dlv-physical-transformer">
                 <div><span class="dlv-physical-name">${L('បាត់បង់ត្រង់ស្វូ', 'Transformer loss')}</span><strong>— kWh</strong></div>
                 <code>${L('អំណាន Primary − អំណាន Secondary', 'Primary input − secondary output')}</code>
               </div>
               <div class="dlv-physical-boundary">
                 <div><span class="dlv-physical-name">${L('បាត់បង់ LV / ក្រោមត្រង់ស្វូ', 'LV loss / below transformer')}</span><strong>— kWh</strong></div>
                 <p>${L('Transformer secondary → កាប៊ីន EDC CHECK → Billing អតិថិជន', 'Transformer secondary → cabin EDC CHECK → customer billing')}</p>
                 <p>${L('EDC CHECK ជាចំណុចផ្គូផ្គងកម្រិតកាប៊ីន មិនមែនអំណាន Secondary ទេ', 'Cabin EDC CHECK is an intermediate reconciliation point, not the transformer-secondary reading')}</p>
                 <code>${L('Loss LV = អំណាន Secondary − ថាមពលលក់ឲ្យអតិថិជន', 'LV loss = transformer-secondary output − billed customer energy')}</code>
               </div>
             </div>`;
      const flowHtml = splitHtml + `<div class="dlv-wf">${flowRows}</div>` +
        physicalFlowHtml +
        `<p class="dlv-physical-pending">${L('Loss រង់ចាំអំណាន meter ដែលបានអនុម័ត, Mapping ដែលបានផ្ទៀងផ្ទាត់ និងទិន្នន័យគ្រប់គ្រាន់ក្នុងវគ្គដូចគ្នា។ គ្មានការជំនួសដោយ synthetic totals ទេ។',
          'Loss is pending approved meter readings, verified mappings, and same-period coverage. No synthetic totals are substituted.')}</p>`;

      const scopeText = filters.cabin
        ? (allCabins.find(c => c.id === filters.cabin)?.demoCode || filters.cabin)
        : filters.branch
          ? branchText(filters.branch)
          : L('គ្រប់សាខា', 'All branches');

      const isActiveRow = r => levelModel
        ? r.levelCheck !== null || r.levelBilled !== null || r.levelInvoices > 0
        : r.check !== null || r.billed !== null || r.invoices > 0;
      const rowsForLevel = levelModel ? levelModel.filteredRows : model.filteredRows;
      const vCheck = r => levelModel ? r.levelCheck : r.check;
      const vBilled = r => levelModel ? r.levelBilled : r.billed;
      const vDiff = r => levelModel ? r.levelDiff : r.difference;
      const vDiffPct = r => levelModel ? r.levelDiffPct : r.differencePct;
      const sortedRows = rowsForLevel.slice().sort((a, b) => {
        const aa = isActiveRow(a) ? 0 : 1, bb = isActiveRow(b) ? 0 : 1;
        if (aa !== bb) return aa - bb;
        const da = Number.isFinite(vDiff(a)) ? Math.abs(vDiff(a)) : -1;
        const db = Number.isFinite(vDiff(b)) ? Math.abs(vDiff(b)) : -1;
        if (da !== db) return db - da;
        return String(a.cabin.demoCode || a.cabin.code).localeCompare(String(b.cabin.demoCode || b.cabin.code));
      });

      const rowLim = limit('dst_cab'), rowKwh = limitKwh('dst_cab');
      const detailIndex = new Map(sortedRows.map((r, i) => [r.cabin.id, i]));
      const buildDetailRow = r => {
        const idx = detailIndex.get(r.cabin.id);
        const btn = `<button type="button" class="record-title-link" data-detail="${idx}" aria-haspopup="dialog">${esc(r.cabin.demoCode || r.cabin.code)}</button>`;
        const dp = vDiffPct(r);
        return [
          btn,
          esc(branchText(r.cabin.branchId)),
          esc(basisLabel(r, level)),
          periodCell(r),
          n(vCheck(r)),
          n(vBilled(r)),
          n(vDiff(r)),
          !Number.isFinite(dp) ? '—'
            : r.excluded ? `<span class="muted-sm">${UI.num(dp, 2)}%</span> <span class="dlv-tag">${L('មិនរាប់', 'Not counted')}</span>`
            : `<b style="color:${sevColor(dp, rowLim)}">${UI.num(dp, 2)}%</b> <span class="dlv-tag">${L('បឋម', 'Prelim.')}</span>`,
          statusSummary(r, idx),
        ];
      };

      const detailHeaders = [L('កាប៊ីន', 'Cabin'), L('សាខា', 'Branch'), L('ទីតាំងវាស់', 'Meter side'), L('វគ្គអំណាន', 'Reading period'),
           levelModel ? `EDC CHECK (${level.toUpperCase()}) kWh` : 'EDC CHECK kWh',
           levelModel ? `Billing (${level.toUpperCase()}) kWh` : 'Billing kWh',
           L('គម្លាតបឋម kWh', 'Preliminary variance kWh'), L('គម្លាតបឋម %', 'Preliminary variance %'), L('ស្ថានភាព', 'Status')];

      /* Ranking (left) and "requires attention" (right), as in the sample loss pages. */
      const rankable = sortedRows.filter(r => Number.isFinite(vDiffPct(r)) && !r.excluded);
      const rankMax = Math.max(1, ...rankable.map(r => Math.abs(vDiffPct(r))));
      const rankHtml = UI.rankRows(rankable.slice().sort((a, b) => vDiffPct(b) - vDiffPct(a)).map(r => ({
        key: String(detailIndex.get(r.cabin.id)),
        id: esc(r.cabin.demoCode || r.cabin.code),
        sub: esc(branchText(r.cabin.branchId)),
        val: UI.num(vDiffPct(r), 2) + '%',
        bar: Math.abs(vDiffPct(r)) / rankMax * 100,
        color: sevColor(vDiffPct(r), rowLim),
        right: n(vDiff(r)) + ' kWh',
      })), L('គ្មានកាប៊ីនដែលមានទាំង EDC CHECK និង Billing', 'No cabin has both EDC CHECK and Billing'));
      const overviewPct = isVerified(model.overview) ? model.overview.pct : model.overview.preliminaryPct;
      const overviewLoss = isVerified(model.overview) ? model.overview.loss : model.overview.preliminaryDiff;
      const hierarchyPct = level === 'mv'
        ? model.mv.preliminaryPct
        : level === 'lv'
          ? model.lv.preliminaryPct
          : overviewPct;
      const hierarchyLoss = level === 'mv'
        ? model.mv.preliminaryDiff
        : level === 'lv'
          ? model.lv.preliminaryDiff
          : overviewLoss;
      const hierarchySub = level === 'mv'
        ? L('គម្លាតបឋម EDC CHECK (MV) − Billing អតិថិជន MV', 'Preliminary EDC CHECK (MV) − MV customer billing')
        : level === 'lv'
          ? L('គម្លាតបឋម EDC CHECK (LV) − Billing អតិថិជន LV', 'Preliminary EDC CHECK (LV) − LV customer billing')
          : L('L1 + L2 · គម្លាតបឋម EDC CHECK − Billing', 'L1 + L2 · Preliminary EDC CHECK − Billing');
      const hierarchyRankHtml = rankable.length
        ? `<details class="rank-disclosure dlv-edc-disclosure" open>
            <summary class="fl-rank-row">
              <span class="fl-rank-left">
                <span class="fl-rank-id">${UI.icon('chevron-right', { cls: 'dlv-rank-chevron' })}<span>${esc(L('EDC អគ្គិសនីកម្ពុជា', 'EDC Électricité du Cambodge'))}</span></span>
                <span class="fl-rank-sub">${esc(hierarchySub)}</span>
              </span>
              <span class="fl-rank-bar-col">
                <span class="loss-bar-cell"><span class="loss-bar-track" style="max-width:none;"><span class="loss-bar-fill" style="display:block;width:${Number.isFinite(hierarchyPct) ? Math.abs(hierarchyPct) / 6 * 100 : 0}%;background:${Number.isFinite(hierarchyPct) ? sevColor(hierarchyPct, rowLim) : 'var(--c-muted)'};"></span></span></span>
              </span>
              <span class="fl-rank-right">
                <span class="fl-rank-pct" style="color:${Number.isFinite(hierarchyPct) ? sevColor(hierarchyPct, rowLim) : 'var(--c-muted)'}">${Number.isFinite(hierarchyPct) ? UI.num(hierarchyPct, 2) + '%' : '—'}</span>
                <span class="fl-rank-ntl">${Number.isFinite(hierarchyLoss) ? UI.num(hierarchyLoss / 1000, 2) + ' MWh' : '—'}</span>
              </span>
            </summary>
            <div class="rank-disclosure-list">
              <div class="rank-disclosure-head"><span>${esc(L('កាប៊ីន', 'Cabins'))} · ${UI.num(rankable.length)}</span></div>
              ${rankHtml}
            </div>
          </details>`
        : rankHtml;
      const attItems = [];
      sortedRows.forEach(r => {
        const key = String(detailIndex.get(r.cabin.id)), id = esc(r.cabin.demoCode || r.cabin.code), dp = vDiffPct(r);
        if (r.excluded) attItems.push({ key, id, sev: 'warning', val: L('មិនរាប់', 'Not counted'),
          sub: L(`Billing មិនគ្រប់ · គម្លាត ${prelimText(vDiff(r), dp)} មិនរាប់ក្នុងសរុប`, `Billing incomplete · gap ${prelimText(vDiff(r), dp)} left out of totals`) });
        else if (Number.isFinite(dp) && dp >= rowLim && vDiff(r) >= rowKwh) attItems.push({ key, id, sev: dp >= rowLim * 2 ? 'error' : 'warning', val: UI.num(dp, 2) + '%',
          sub: L(`គម្លាតបឋម ≥ ${rowLim}% និង ≥ ${UI.num(rowKwh)} kWh`, `Preliminary variance ≥ ${rowLim}% and ≥ ${UI.num(rowKwh)} kWh`) });
        else if (Number.isFinite(dp) && dp < 0) attItems.push({ key, id, sev: 'info', val: UI.num(dp, 2) + '%',
          sub: L('Billing លើស EDC CHECK · ពិនិត្យអំណាន ឬថ្ងៃស្រង់', 'Billing above EDC CHECK · check readings or cut-off') });
        if (r.levelBasis === 'mixed') attItems.push({ key, id, sev: 'warning', val: 'MV + LV',
          sub: L('អតិថិជន MV និង LV លាយគ្នា · CHECK មិនអាចបែងចែកបាន', 'MV and LV customers mixed · CHECK cannot be split') });
        if ((r.flags || []).includes('period_mismatch') && isActiveRow(r)) attItems.push({ key, id, sev: 'warning', val: L('វគ្គខុស', 'Period'),
          sub: L('វគ្គអំណាន CHECK និង Billing ខុសគ្នា', 'CHECK and Billing reading periods differ') });
      });
      const noCheck = sortedRows.filter(r => !(vCheck(r) > 0) && Number.isFinite(vBilled(r)) && vBilled(r) > 0).length;
      if (noCheck) attItems.push({ plain: true, id: L(`${UI.num(noCheck)} កាប៊ីន`, `${UI.num(noCheck)} cabins`), sev: 'neutral', val: L('គ្មាន CHECK', 'No CHECK'),
        sub: L('មាន Billing តែគ្មាននាឡិកាស្ទង់ EDC CHECK · គម្លាតបឋមមិនអាចគណនាបាន', 'Billed but no EDC CHECK meter · preliminary variance cannot be calculated') });
      const attCount = attItems.filter(a => !a.plain).length;
      const attHtml = `<div class="card"><div class="card-header"><div><div class="card-title">${UI.icon('alert-triangle')} ${L('ត្រូវយកចិត្តទុកដាក់', 'Requires attention')}</div>
          <div class="card-subtitle">${L('ចុចកាប៊ីន ដើម្បីមើលលម្អិត', 'Click a cabin for details')}</div></div>
          <span class="badge ${attCount ? 'badge-error' : 'badge-success'}">${attCount}</span></div>
        <div class="dlv-att">${UI.attention(attItems, L('គ្មានបញ្ហា', 'Nothing to review'))}</div></div>`;

      const splitActive = !filters.cabin && sortedRows.length > 15;
      const primaryRows = splitActive ? sortedRows.filter(isActiveRow) : sortedRows;
      const restRows = splitActive ? sortedRows.filter(r => !isActiveRow(r)) : [];
      const emptyDetailMsg = !B
        ? L('មិនមានទិន្នន័យ', 'No data')
        : filters.status === 'verified'
          ? L('គ្មានកាប៊ីនដែលមាន Billing ផ្គូផ្គងទេ · Mapping និងខាងវាស់នៅរង់ចាំផ្ទៀងផ្ទាត់', 'No Billing-comparable cabins · mapping and meter side remain pending verification')
          : level === 'mv'
            ? L('មិនមានអតិថិជន MV ក្នុងវិសាលភាពនេះ', 'No MV customers in this scope')
            : level === 'lv'
              ? L('មិនមានអតិថិជន LV ក្នុងវិសាលភាពនេះ', 'No LV customers in this scope')
              : L('គ្មានទិន្នន័យកាប៊ីនត្រូវនឹងតម្រង', 'No cabin rows match the current filter');

      const detailBodyHtml = '<div data-dlv-det>' + table(detailHeaders, primaryRows.map(buildDetailRow), emptyDetailMsg) + '</div>' +
        (restRows.length
          ? `<details class="obu-rest" style="margin-top:12px"><summary>${L('កាប៊ីនគ្មានទិន្នន័យថាមពលក្នុងខែនេះ', 'Cabins without energy data this month')} (${restRows.length})</summary>${table(detailHeaders, restRows.map(buildDetailRow))}</details>`
          : '');

      const curLevel = activeModel;
      const chartValue = slot => level === 'mv'
        ? slot.mvPreliminaryDiff
        : level === 'lv'
          ? slot.lvPreliminaryDiff
          : slot.preliminaryDiff;
      const isChartVerified = level === 'overview' ? isVerified(curLevel) : false;
      const chartTitle = level === 'mv'
        ? `${title} · ${scopeText} · ${isChartVerified ? 'kWh' : L('គម្លាតបឋមខាង MV (kWh)', 'Preliminary MV variance (kWh)')}`
        : level === 'lv'
          ? `${title} · ${scopeText} · ${isChartVerified ? 'kWh' : L('គម្លាតបឋមខាង LV (kWh)', 'Preliminary LV variance (kWh)')}`
        : isChartVerified
          ? `${title} · ${scopeText} · kWh`
          : `${title} · ${L('គម្លាតបឋម (kWh)', 'Preliminary variance (kWh)')} · ${scopeText}`;
      const chartSub = level === 'mv'
        ? L('១២ ខែចុងក្រោយ · គម្លាត MV CHECK − Billing បឋម · Loss MV រង់ចាំអំណាន GS', 'Last 12 months · preliminary MV CHECK − Billing variance · MV loss still awaits GS readings')
        : L('១២ ខែចុងក្រោយ · ខែគ្មានទិន្នន័យបង្ហាញ «—» · គម្លាត CHECK − Billing បឋមមិនមែនជា Loss ដែលបានផ្ទៀងផ្ទាត់', 'Last 12 months · missing months show «—» · CHECK − Billing variance is not verified loss');

      const balanceTitle = level === 'mv'
        ? L('តុល្យភាពថាមពលខាង MV', 'MV energy balance')
        : level === 'lv'
          ? L('តុល្យភាពថាមពលខាង LV', 'LV energy balance')
          : L('លំហូរថាមពល Oone Billing', 'Oone Billing energy flow');
      body.innerHTML = `<div class="kpi-grid dlv-kpis">${kpiCards}</div>` +
        UI.card({
          title: balanceTitle + ' · ' + esc(scopeText),
          sub: mLabel(month) + ' · ' + (level === 'mv'
            ? L('ការបែងចែកបឋម MV CHECK − Billing · ព្រំដែនបាត់បង់ MV និងព្រំដែនត្រង់ស្វូបង្ហាញដាច់ដោយឡែក', 'MV preliminary CHECK − Billing split · MV and transformer boundaries are shown separately')
            : level === 'lv'
              ? L('ការបែងចែកបឋម LV CHECK − Billing · Cabin EDC CHECK គឺជាចំណុចផ្គូផ្គងមួយ', 'LV preliminary CHECK − Billing split · cabin EDC CHECK is the reconciliation point')
                : L('សរុប៖ គម្លាត Oone Billing មិនមែនជា Loss បណ្តាញសរុបទេ', 'Overview: Oone Billing variance is not total network loss')),
          cls: 'mb-md',
          right: `<span class="badge badge-warning">${L('Loss រង់ចាំអំណានផ្ទៀងផ្ទាត់', 'Loss awaits verified readings')}</span>`,
          body: `<div class="dlv-balance">${flowHtml}</div>`,
        }) +
        `<div class="fl-main-grid elms-main-row dlv-main mb-md">` +
          UI.card({
            title: UI.icon('trend-down') + ' ' + L('ចំណាត់ថ្នាក់កាប៊ីនតាម % គម្លាតបឋម', 'Cabins ranked by preliminary variance %'),
            sub: L(`តែកាប៊ីនដែលមានទាំង EDC CHECK និង Billing · គម្លាតបឋម ≥ ${rowLim}%`, `Only cabins with both EDC CHECK and Billing · preliminary variance ≥ ${rowLim}%`),
            body: `<div class="dlv-rank">${hierarchyRankHtml}</div>`,
          }) +
          `<div style="display:flex;flex-direction:column;gap:var(--space-md);min-width:0">${attHtml}</div>` +
        `</div>` +
        UI.card({
          title: chartTitle,
          sub: chartSub,
          cls: 'mb-md',
          body: model.history.length
            ? `<div class="dlv-chart-wrap">${chart(model.history, chartValue)}</div>`
            : `<div class="empty-cell">${L('មិនមានទិន្នន័យ', 'No data')}</div>`,
        }) +
        UI.card({
          title: (level === 'mv'
            ? L('កាប៊ីនមានអតិថិជន MV', 'Cabins with MV customers')
            : level === 'lv'
              ? L('កាប៊ីនមានអតិថិជន LV', 'Cabins with LV customers')
              : L('លម្អិតតាមកាប៊ីន', 'Detail by cabin')) + ' · ' + esc(title),
          sub: L('តម្រងស្ថានភាព និងប្រអប់ស្វែងរកត្រងតែបញ្ជីលម្អិត · KPI និងក្រាហ្វ ១២ ខែរក្សាតាមសាខា/កាប៊ីន', 'Status filter and search filter only detail rows · KPIs and 12-month chart follow branch/cabin scope'),
          body: detailBodyHtml,
        });

      if (typeof UI.drawRings === 'function') UI.drawRings(body);

      const clickable = (el, fn) => {
        el.classList.add('kpi-click', 'dlv-click');
        el.setAttribute('role', 'button');
        el.tabIndex = 0;
        el.setAttribute('aria-haspopup', 'dialog');
        el.onclick = e => { if (!e.target.closest('button, a')) fn(el); };
        el.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); fn(el); } };
      };
      const lossTone = pct => Number.isFinite(pct) ? sevColor(pct, rowLim) : '';
      const colored = (value, pct) => Number.isFinite(pct) ? `<strong style="color:${lossTone(pct)}">${value}</strong>` : value;
      const kwhRow = (label, v, lossPct) => ({ label, color: lossTone(lossPct), value: v === null || v === undefined ? '—' : n(v) + ' kWh' });
      const openBtn = key => key === level ? '' : `<button type="button" class="btn btn-primary btn-sm" data-dlv-open="/dst/loss/${key}">${L('បើកទំព័រ', 'Open page')} ${esc(models.find(m => m[0] === key)[1])} →</button>`;
      const bindOpen = dlg => dlg?.querySelectorAll('[data-dlv-open]').forEach(b => b.onclick = () => {
        const to = b.dataset.dlvOpen;
        dlg.close();
        if (typeof Router !== 'undefined') Router.go(to);
      });

      const levelRowsTable = key => table(
        [L('កាប៊ីន', 'Cabin'), L('សាខា', 'Branch'), 'EDC CHECK kWh', 'Billing kWh', L('គម្លាតបឋម kWh', 'Preliminary variance kWh'), L('គម្លាតបឋម %', 'Preliminary variance %'), L('ស្ថានភាព', 'Status')],
        (() => {
          const list = key === 'overview' ? model.rows : model.levels[key].rows;
          const lvl = key !== 'overview';
          const active = r => lvl ? (r.levelCheck !== null || r.levelBilled !== null) : (r.check !== null || r.billed !== null || r.invoices > 0);
          return list.filter(r => active(r) || list.length <= 15).map(r => [
            esc(r.cabin.demoCode || r.cabin.code),
            esc(branchText(r.cabin.branchId)),
            n(lvl ? r.levelCheck : r.check),
            n(lvl ? r.levelBilled : r.billed),
            colored(prelimText(lvl ? r.levelDiff : r.difference, lvl ? r.levelDiffPct : r.differencePct), lvl ? r.levelDiffPct : r.differencePct),
            colored(Number.isFinite(lvl ? r.levelDiffPct : r.differencePct) ? UI.num(lvl ? r.levelDiffPct : r.differencePct, 2) + '%' : '—', lvl ? r.levelDiffPct : r.differencePct),
            statusSummary(r, detailIndex.get(r.cabin.id)),
          ]);
        })()
      );

      body.querySelectorAll('[data-dlv-kpi]').forEach(c => clickable(c, () => {
        const key = c.dataset.dlvKpi;
        if (key !== level) { goLevel('/dst/loss/' + key); return; }
        const [, name, formula, r] = models.find(m => m[0] === key);
        bindOpen(UI.detailModal({
          id: esc(name),
          badge: `<span class="badge badge-warning">${L('Loss រង់ចាំផ្ទៀងផ្ទាត់', 'Loss pending verification')}</span>`,
          trigger: c,
          sub: `${mLabel(month)} · ${esc(scopeText)} · Oone Billing`,
          kpis: [
            { label: L('Loss %', 'Loss %'), value: '—', color: '' },
            kwhRow(L('Loss kWh', 'Loss kWh'), null, null),
            { label: L('គម្លាតបឋម', 'Preliminary variance'), value: prelimText(r.preliminaryDiff, r.preliminaryPct), color: lossTone(r.preliminaryPct) },
            kwhRow('EDC CHECK', r.preliminaryCheck),
            kwhRow(L('Billing សរុប', 'Total billing'), r.totalBilled),
            { label: L('រូបមន្ត', 'Formula'), value: esc(formula) },
          ],
          sections: [
            { title: L('តាមកាប៊ីនក្នុងវិសាលភាព', 'By cabin in scope'), html: levelRowsTable(key) },
            ...(openBtn(key) ? [{ title: '', html: openBtn(key) }] : []),
          ],
          insight: { level: 'warning', text: L('Mapping ទៅ ELMS និងអំណាន meter មិនទាន់ផ្ទៀងផ្ទាត់សម្រាប់គណនា Loss · ដូច្នេះ Loss រក្សាជា «—» ហើយបង្ហាញតែ «គម្លាតបឋម»។', 'ELMS mappings and meter readings are not yet verified for loss calculation · loss stays «—» and only preliminary variance is shown.') },
        }));
      }));

      const who = level === 'mv' ? L(' អតិថិជនថ្លៃ MV (U64/U65/U66)', ' MV-tariff customers (U64/U65/U66)')
        : level === 'lv' ? L(' អតិថិជនថ្លៃ LV', ' LV-tariff customers') : '';
      const stageMeta = [
        L('ផលបូក EDC CHECK នៃកាប៊ីនដែលមានទាំង CHECK និង Billing' + who, 'Sum of EDC CHECK of cabins that have both CHECK and Billing' + who),
        L('ថាមពលលក់ឲ្យ' + (who || ' អតិថិជន') + ' ក្នុងកាប៊ីនដូចគ្នា · Billing សរុបរួមកាប៊ីនគ្មាន CHECK បង្ហាញខាងក្រោម', 'Energy sold to' + (who || ' customers') + ' in the same cabins · all billing incl. cabins without CHECK shown below'),
        L('គម្លាតបឋម = EDC CHECK − Billing · មិនមែន Loss ដែលបានផ្ទៀងផ្ទាត់', 'Preliminary variance = EDC CHECK − Billing · not verified loss'),
      ];
      const stageBilledIdx = stages.length - 2;
      body.querySelectorAll('[data-dlv-stage]').forEach(el => clickable(el, () => {
        const i = +el.dataset.dlvStage;
        const [name, v] = stages[i];
        const extra = i === stageBilledIdx ? [kwhRow(L('Billing សរុបទាំងអស់', 'All billing'), cur.totalBilled)] : [];
        UI.detailModal({
          id: esc(name),
          sub: `${mLabel(month)} · ${esc(scopeText)} · Oone Billing`,
          trigger: el,
          kpis: [kwhRow(L('សរុប', 'Total'), v), ...extra, { label: L('អត្ថន័យ', 'Meaning'), value: esc(stageMeta[i]) }],
          sections: v === null ? [] : [{ title: L('តាមកាប៊ីន', 'By cabin'), html: levelRowsTable(level) }],
          insight: v === null ? { level: 'warning', text: L('គ្មានទិន្នន័យគ្រប់គ្រាន់សម្រាប់គណនាតម្លៃសរុបក្នុងខែនេះ។', 'No sufficient data to compute this stage in the selected month.') } : null,
        });
      }));

      body.querySelectorAll('.dlv-col').forEach((el, i) => clickable(el, () => {
        const slot = model.history[i];
        if (!slot) return;
        const val = chartValue(slot);
        const variancePct = level === 'mv' ? slot.mvPreliminaryPct : level === 'lv' ? slot.lvPreliminaryPct : slot.preliminaryPct;
        UI.detailModal({
          id: `${esc(title)} · ${esc(mLabel(slot.month))}`,
          sub: `${esc(scopeText)} · Oone Billing`,
          trigger: el,
          kpis: [
            kwhRow(L('Loss', 'Loss'), null, null),
            { label: L('គម្លាតបឋម', 'Preliminary variance'), color: lossTone(variancePct), value: level === 'mv'
              ? prelimText(slot.mvPreliminaryDiff, slot.mvPreliminaryPct)
              : level === 'lv' ? prelimText(slot.lvPreliminaryDiff, slot.lvPreliminaryPct) : prelimText(slot.preliminaryDiff, slot.preliminaryPct) },
            kwhRow('EDC CHECK', level === 'mv' ? slot.mvCheck : level === 'lv' ? slot.lvCheck : slot.check),
            kwhRow(L('Billing សរុប', 'Total billing'), level === 'mv' ? slot.mvBilled : level === 'lv' ? slot.lvBilled : slot.billed),
            ...(levelModel ? [] : [kwhRow(L('Billing ផ្គូផ្គង', 'Matched billing'), slot.preliminaryBilled)]),
          ],
          insight: val === null
            ? { level: 'info', text: L('គ្មានទិន្នន័យ EDC CHECK និង Billing ផ្គូផ្គងសម្រាប់ខែនេះ។', 'No matched EDC CHECK and Billing data for this month.') }
            : !slot.comparable
              ? { level: 'warning', text: L('តម្លៃបង្ហាញជា «គម្លាតបឋម» ដោយសារ Mapping និងខាងវាស់មិនទាន់ផ្ទៀងផ្ទាត់។', 'Displayed value is preliminary variance because mapping and meter side are not yet verified.') }
              : null,
        });
      }));

      body.querySelectorAll('[data-dlv-det] tbody tr, .obu-rest tbody tr').forEach(row => {
        const b = row.querySelector('[data-detail]');
        if (b) clickable(row, () => b.click());
      });

      if (typeof SearchKit !== 'undefined') {
        SearchKit.attach(root, path);
        SearchKit.apply(root);
      }

      const insts = snapData.installations || [];
      const custs = snapData.customers || [];
      const custById = new Map(custs.map(c => [c.id, c]));
      const gatesById = new Map((snapData.gates || []).map(g => [g.id, g]));
      const metersAll = snapData.meters || [];
      const checksAll = snapData.demoCheckReadings || [];
      const invAll = snapData.invoices || [];
      const consAll = snapData.consumption || [];
      const validInvFn = B && typeof B.validInv === 'function' ? B.validInv : () => true;
      const placementFn = B && typeof B.getBilledEnergy === 'function' ? null : null;

      body.querySelectorAll('[data-detail]').forEach(b => {
        b.onclick = () => {
          const r = sortedRows[+b.dataset.detail];
          if (!r) return;
          const cabId = r.cabin.id;
          const mp = r.mapping || {};
          const cabInsts = insts.filter(i => i.cabinId === cabId);
          const cabInstIds = new Set(cabInsts.map(i => i.id));
          const chkRec = checksAll.find(x => x.cabinId === cabId && x.month === month) || null;
          const registers = chkRec && Array.isArray(chkRec.registers) ? chkRec.registers : [];
          const checkMeters = Array.isArray(mp.checkMeters) ? mp.checkMeters : [];
          const custMeters = metersAll.filter(mt => cabInstIds.has(mt.installationId));

          const mappingRows = [
            ...checkMeters.map(cm => [
              'EDC CHECK',
              esc(cm.id),
              esc(sideLabel(r.side)),
              mp.status === 'verified' ? `<span class="badge badge-success">${L('បញ្ជាក់រួច', 'Confirmed')}</span>` : `<span class="badge badge-warning">${L('មិនទាន់បញ្ជាក់', 'Not confirmed')}</span>`,
              esc(mp.elmsFeeder || '—'),
              esc(mp.elmsTransformerCode || '—'),
              esc(mp.elmsCabinCode || '—'),
              esc(mp.candidate || '—'),
            ]),
            ...custMeters.map(mt => [
              L('អតិថិជន', 'Customer'),
              esc(mt.id),
              esc(mt.installationId || '—'),
              mt.status === 'active' ? `<span class="badge badge-success">${L('កំពុងប្រើ', 'Active')}</span>` : `<span class="badge badge-neutral">${L('ដកចេញ', 'Removed')}</span>`,
              esc(mp.elmsFeeder || '—'),
              esc(mp.elmsTransformerCode || '—'),
              esc(mp.elmsCabinCode || '—'),
              esc(mp.candidate || '—'),
            ]),
          ];
          const metersHtml = table(
            [L('ប្រភេទ', 'Kind'), L('លេខកូដនាឡិកា', 'Meter ID'), L('ខាងវាស់ / ទីតាំង', 'Side / IN'), L('ស្ថានភាព', 'Status'),
             L('ទ្វារចរន្ត ELMS', 'Feeder ELMS'), L('ត្រង់ស្វូ ELMS', 'ELMS TR'), L('កាប៊ីន ELMS', 'ELMS cabin'), L('តម្រុយ DP', 'DP candidate')],
            mappingRows,
            L('គ្មានទិន្នន័យនាឡិកាស្ទង់', 'No meter records')
          );

          const regHtml = table(
            [L('នាឡិកា EDC CHECK', 'EDC CHECK meter'), L('អំណានចាស់', 'Previous'), L('អំណានថ្មី', 'Current'), L('មេគុណ', 'MF'), 'kWh'],
            registers.map(rg => [esc(rg.meterId), n(rg.prev), n(rg.curr), n(rg.mf), n(rg.kwh)]),
            L('គ្មានអំណាន EDC CHECK ក្នុងខែនេះ', 'No EDC CHECK readings this month')
          );

          const instTariff = id => B && typeof B.tariffLevel === 'function' ? B.tariffLevel(cabInsts.find(i => i.id === id)) : 'lv';
          const levelInv = x => !levelModel || instTariff(x.installationId) === level;
          const monthInvs = invAll.filter(x => x.month === month && validInvFn(x) && cabInstIds.has(x.installationId) && levelInv(x));
          const custRows = monthInvs.map(inv => {
            const inst = cabInsts.find(i => i.id === inv.installationId);
            const cu = custById.get(inv.customerId);
            const gate = inst && inst.gateId ? gatesById.get(inst.gateId) : null;
            return [
              esc(inv.installationId),
              esc(inv.customerId),
              esc(cu ? L(cu.nameKm, cu.nameEn) : '—'),
              esc(gate ? gate.no : '—'),
              esc(dmy(inv.from)),
              esc(dmy(inv.to)),
              n(inv.kwh),
            ];
          });
          const custHtml = table(
            ['IN', 'ID', L('ឈ្មោះអតិថិជន', 'Customer name'), L('ទ្វារ', 'Gate'), L('ចាប់ពី', 'From'), L('ដល់', 'To'), 'kWh'],
            custRows,
            L('គ្មានវិក្កយបត្រក្នុងខែនេះ', 'No customer invoices this month')
          );

          const histInvs = invAll
            .filter(x => x.month <= month && validInvFn(x) && cabInstIds.has(x.installationId))
            .sort((a, b) => b.month.localeCompare(a.month) || a.installationId.localeCompare(b.installationId))
            .map(x => {
              const con = consAll.find(c => c.installationId === x.installationId && c.month === x.month && c.from === x.from && c.to === x.to);
              return [esc(x.installationId), esc(mLabel(x.month)), `${dmy(x.from)} → ${dmy(x.to)}`, n(con ? con.kwhCalc : null), n(x.kwh)];
            });
          const histHtml = table(
            ['IN', L('ខែ', 'Month'), L('វគ្គស្រង់', 'Cycle'), L('គណនា kWh', 'Calculated kWh'), 'Billing kWh'],
            histInvs,
            L('គ្មានប្រវត្តិប្រើប្រាស់', 'No consumption history')
          );

          const insp = inspOf(r, month);
          const inspHtml = `<p>${inspCell(insp, r)}${insp && insp.detail ? ' · ' + esc(insp.detail) : ''}</p>
            <p class="muted-sm">${L('TL / NTL សម្រេចក្រោយចុះពិនិត្យនៅទីតាំង ហើយភ្ជាប់បានតែតាមកាប៊ីន ELMS ដែលបានបញ្ជាក់ប៉ុណ្ណោះ។', 'TL / NTL is decided after a site inspection and linked only by a verified ELMS cabin code.')}</p>`;

          UI.detailModal({
            id: esc(r.cabin.demoCode || r.cabin.code),
            badge: flag(r),
            sub: `Oone Billing · ${mLabel(month)} · ${esc(branchText(r.cabin.branchId))} · ${L('គម្លាតបឋម', 'Preliminary variance')}: ${prelimText(vDiff(r), vDiffPct(r))}`,
            trigger: b,
            kpis: [
              { label: L('Loss %', 'Loss %'), value: '—', color: '' },
              kwhRow(L('Loss kWh', 'Loss kWh'), null, null),
              { label: L('គម្លាតបឋម', 'Preliminary variance'), value: prelimText(vDiff(r), vDiffPct(r)), color: lossTone(vDiffPct(r)) },
              kwhRow('EDC CHECK', vCheck(r)),
              kwhRow(levelModel ? `Billing ${level.toUpperCase()}` : 'Billing', vBilled(r)),
              { label: L('ទីតាំងវាស់', 'Meter side'), value: esc(basisLabel(r, level)) },
              { label: L('តម្រុយ DP (មិនទាន់បញ្ជាក់)', 'DP candidate (unconfirmed)'), value: mp.elmsCabinCode ? esc(mp.elmsCabinCode) : (mp.candidate ? esc(mp.candidate) : '—') },
              { label: L('អតិថិជន', 'Customers'), value: UI.num(r.customers) },
              { label: 'EDC CHECK', value: span(r.checkFrom, r.checkTo) },
              { label: L('វគ្គ Billing', 'Billing cycle'), value: (r.cycles || []).length ? r.cycles.map(c => span(...c.split('|'))).join('<br>') : '—' },
            ],
            sections: [
              { title: L('នាឡិកាស្ទង់ និង Mapping', 'Meters and mapping'), html: metersHtml },
              { title: 'TL / NTL', html: inspHtml },
              { title: L('អំណាន EDC CHECK (តាម Register)', 'EDC CHECK register readings'), html: regHtml },
              { title: L('ការប្រើប្រាស់អតិថិជន (Oone Billing)', 'Customer consumption (Oone Billing)'), html: custHtml },
              { title: L('ប្រវត្តិប្រើប្រាស់តាមទីតាំង', 'Consumption history by installation'), html: histHtml },
            ],
          });
        };
      });
    }

    if (form) {
      form.onchange = e => {
        const key = e.target.dataset && e.target.dataset.dlv;
        if (!key) return;
        filters[key] = e.target.value;
        if (key === 'branch') filters.cabin = '';
        render();
        root.querySelector('[data-dlv="' + key + '"]')?.focus({ preventScroll: true });
      };
    }
    render();
  }

  return { mount, unmount() {} };
})();
