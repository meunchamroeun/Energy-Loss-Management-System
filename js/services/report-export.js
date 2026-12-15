'use strict';
/* Structured local exports for the active Loss Reports view. Both formats use the same tables. */
const LossReportExport = (() => {
  const L = (km, en) => i18n.L(km, en);
  const t = key => i18n.t(key);
  const c = (label, width = 15) => ({ label, width });
  const plant = () => c(t('plant'), 36);
  const kwh = (key, width) => {
    const label = t(key);
    return c(label.includes('kWh') ? label : label + ' (kWh)', width);
  };
  const group = (label, span) => ({ label, span });
  const status = value => value === 'na' ? '—' : t('st_' + value);
  const totalLabel = () => t('total');
  const sum = values => {
    const numbers = values.filter(Number.isFinite);
    return numbers.length ? numbers.reduce((a, b) => a + b, 0) : null;
  };
  const zone = key => TrnData.ZONES[key] ? L(TrnData.ZONES[key].km, TrnData.ZONES[key].en) : '';

  function monthlyProduction(m) {
    const plants = GenReport.rows();
    const year = m.slice(0, 4);
    const months = Array.from({ length: 12 }, (_, i) => year + '-' + String(i + 1).padStart(2, '0'));
    const monthHeaders = months.map(month => c(UI.monthLabel(month, true), 13));
    const dispatch = plants.map(p => {
      const figures = months.map(month => month <= m ? GenReport.value(p, month) : null);
      return [p.src, p.name, GenForms.tab2Plan(p, m), ...figures, sum(figures)];
    });
    const monthly = plants.map(p => {
      const f = GenForms.figures(p, m);
      return [p.src, p.name, p.type, p.mw, f.hours == null ? null : Math.floor(f.hours / 60) + ':' + String(f.hours % 60).padStart(2, '0'),
        f.gross, f.imp, f.aux, f.loss, f.plan, f.disp, f.dispYtd, f.plan && f.dispYtd != null ? f.dispYtd / f.plan * 100 : null];
    });
    const [annualPlan, monthDispatch, yearDispatch] = [9, 10, 11].map(i => sum(monthly.map(row => row[i])));
    const outgoing = DataService.genEnergy(m).map(r => {
      const check = GenerationScreen.gsCheck(r, m);
      const name = r.name;
      return [name, r.kv, r.phys, r.test, r.preCod, r.billable, check?.recv, check?.diff, check?.pct, status(r.status)];
    });
    const formulas = plants.flatMap(p => {
      const id = GenFormula.useOf(p.id);
      const formula = id && GenFormula.get(id);
      const version = id && GenFormula.fxCurrent(id, SetupData.monthEnd(m));
      return formula && version ? [[p.name, formula.name, GenFormula.expr(version.terms), version.from]] : [];
    });
    return [
      { name: 'Monthly production', title: L('របាយការណ៍ផលិតកម្មប្រចាំខែ', 'Monthly production report'),
        groups: [group(L('ព័ត៌មានរោងចក្រ', 'Plant information'), 4), group(L('ដំណើរការ និងថាមពលសរុប', 'Operation and gross energy'), 5), group(L('ថាមពលបញ្ចេញ', 'Dispatching'), 4)],
        columns: [c(t('source'), 11), plant(), c(t('plant_type'), 14), c('MW', 10),
          c(L('ម៉ោងដំណើរការ', 'Running hours')), c(L('ផលិតសរុប (kWh)', 'Gross generation (kWh)')),
          c(L('នាំចូល (kWh)', 'Import (kWh)')), c(L('ប្រើប្រាស់ក្នុងរោងចក្រ (kWh)', 'Auxiliary (kWh)')),
          c(L('Loss ក្នុងរោងចក្រ (kWh)', 'Plant loss (kWh)')), kwh('plan', 21), c(UI.monthLabel(m, true) + ' (kWh)', 21), c(L('សរុបពីដើមឆ្នាំ (kWh)', 'Year to date (kWh)'), 21), c('%', 9)],
        rows: monthly, total: [totalLabel(), null, null, null, null, null, null, null, null, annualPlan, monthDispatch, yearDispatch,
          annualPlan && yearDispatch != null ? yearDispatch / annualPlan * 100 : null],
        note: L('វាលទទេមានន័យថាគ្មានទិន្នន័យក្នុង ELMS។ ថាមពលបញ្ចេញយកពីកំណត់ត្រាប្រចាំខែរបស់ផលិតកម្ម។', 'Blank cells indicate data unavailable in ELMS. Dispatch values come from the Generation monthly records.') },
      { name: 'Dispatching', title: L('ថាមពលបញ្ចេញប្រចាំខែតាមរោងចក្រ', 'Monthly dispatching by plant'),
        groups: [group(L('ព័ត៌មានរោងចក្រ', 'Plant information'), 2), group(L('ផែនការ', 'Plan'), 1), group(L('ថាមពលបញ្ចេញ (kWh)', 'Dispatching (kWh)'), 12), group(L('សរុប', 'Total'), 1)],
        columns: [c(t('source'), 11), plant(), kwh('plan'), ...monthHeaders, c(L('ពីដើមឆ្នាំ (kWh)', 'Year to date (kWh)'))],
        rows: dispatch, total: [totalLabel(), null, ...Array.from({ length: 14 }, (_, i) => sum(dispatch.map(r => r[i + 2])))] },
      { name: 'Fuel consumption', title: L('បរិមាណប្រេងប្រើប្រាស់ប្រចាំខែ', 'Monthly fuel consumption'),
        groups: [group(L('ព័ត៌មានរោងចក្រ', 'Plant information'), 2), group(L('បរិមាណប្រេង (លីត្រ)', 'Fuel consumption (litres)'), 13)],
        columns: [plant(), c(L('ប្រភេទប្រេង', 'Fuel type')), ...monthHeaders, c(totalLabel())],
        rows: GenForms.fuelUsage(m) },
      { name: 'Energy handover', title: L('ថាមពលប្រគល់ពីនាយកដ្ឋានផលិតកម្ម', 'Generation energy handover'),
        columns: [plant(), c(t('voltage')), c(L('ថាមពលបញ្ចេញសុទ្ធ (kWh)', 'Net dispatch (kWh)')), kwh('test_energy'), kwh('pre_cod'), kwh('out_billable'), kwh('gs_b'), c(L('គម្លាត (kWh)', 'Difference (kWh)')), c('Loss %'), c(t('status'))],
        rows: outgoing, total: [totalLabel(), null, ...[2, 3, 4, 5].map(i => sum(outgoing.map(r => r[i])))] },
      { name: 'Plant formulas', title: L('រូបមន្តគណនាថាមពលតាមរោងចក្រ', 'Generation calculation methods'),
        columns: [plant(), c(t('formula'), 32), c(L('កន្សោម', 'Expression'), 72), c(t('valid_from'))], rows: formulas },
    ];
  }

  function plantMeters() {
    const plants = GenReport.rows();
    const inventory = new Map();
    const allMeters = GenMeter.list();
    const brands = GenMeter.BRANDS;
    for (const meter of allMeters) {
      const p = plants.find(entry => entry.id === meter.plantId);
      if (!inventory.has(p?.id || 'unassigned')) {
        inventory.set(p?.id || 'unassigned', { type: p?.type || '', name: p?.name || L('មិនទាន់ភ្ជាប់រោងចក្រ', 'Unassigned'), counts: Array(brands.length).fill(0) });
      }
      const counts = inventory.get(p?.id || 'unassigned').counts;
      const index = brands.indexOf(meter.brand);
      counts[index < 0 ? brands.length - 1 : index]++;
    }
    const grouped = [...inventory.values()].map((entry, i) => [i + 1, entry.type, entry.name, ...entry.counts, sum(entry.counts)]);
    return [
      { name: 'Meter inventory', title: L('ទិន្នន័យនាឡិកាស្ទង់តាមបណ្តារោងចក្រអគ្គិសនី', 'Power plant meter inventory'),
        groups: [group(L('ព័ត៌មានរោងចក្រ', 'Plant information'), 3), group(L('ម៉ាកនាឡិកាស្ទង់', 'Meter brands'), brands.length), group(totalLabel(), 1)],
        columns: [c(L('ល.រ.', 'No.'), 7), c(t('plant_type')), plant(), ...brands.map(brand => c(brand)), c(totalLabel())],
        rows: grouped, total: [totalLabel(), null, null, ...brands.map((_, i) => sum(grouped.map(x => x[i + 3]))), allMeters.length],
        note: L('ចំនួននាឡិកាស្ទង់យកពីបញ្ជី ELMS បច្ចុប្បន្ន។', 'Meter counts use the current ELMS inventory.') },
      { name: 'Meter registers', title: L('បញ្ជីលម្អិតនាឡិកាស្ទង់រោងចក្រ', 'Plant meter register'),
        columns: [plant(), c(t('serial'), 23), c(t('brand')), c(t('mp_point'), 31), c('Main / Backup'), c(t('registers'), 24), c(t('source'))],
        rows: allMeters.map(x => [plants.find(p => p.id === x.plantId)?.name, String(x.serial ?? ''), x.brand, x.line || GenMeter.pointName(x.point, ''), x.role, (x.regs || []).join(', '), x.data]) },
    ];
  }

  function transmission(m) {
    /* the month, or January to the month when «ពីដើមឆ្នាំ» is chosen (TrnPeriod) */
    const P = typeof TrnPeriod !== 'undefined' ? TrnPeriod : { balance: DataService.balance, gsLoss: TrnData.gsLoss, lossByZone: TrnData.lossByZone, lineLoss: TrnData.lineLoss, isYtd: () => false };
    const b = P.balance(m);
    const parts = m === '2026-10' && !P.isYtd(m)
      ? DataService.TRN_OCT_PARTS.map(p => [L(p.km, p.en), p.kwh, p.pct, status(b['l' + p.level].status)])
      : [[t('nm_l1'), b.l1.kwh, b.l1.pct, status(b.l1.status)],
        [t('nm_l2'), b.l2.kwh, b.l2.kwh / b.aTrn * 100, status(b.l2.status)]];
    return [
      { name: 'Transmission summary', title: UI.isYtd() ? L('របាយការណ៍ Loss បញ្ជូនពីដើមឆ្នាំ', 'Year-to-date transmission loss report') : L('របាយការណ៍ Loss បញ្ជូនប្រចាំខែ', 'Monthly transmission loss report'),
        columns: [c(L('ផ្នែក', 'Part'), 36), c('Loss (kWh)'), c('Loss %'), c(t('status'), 23)],
        rows: parts,
        total: [totalLabel(), b.trn.kwh, b.trn.pct, status(b.trn.status)] },
      { name: 'Substations', title: L('Loss តាមអនុស្ថានីយ៍', 'Loss by substation'),
        columns: [c(t('gs'), 23), c(t('zone'), 26), kwh('energy_in'), kwh('tr_loss'), kwh('mv_loss'), c('22 kV import (kWh)'), c('Loss (kWh)'), c('Loss %'), c(t('status'), 22)],
        rows: P.gsLoss(m).map(r => [r.agg ? t('other_gs', { n: r.n }) : r.code, zone(r.zone), r.eIn, r.tr, r.mv, r.imp, r.loss, r.pct, status(r.status)]),
        total: [totalLabel(), null, b.B, null, null, null, b.l2.kwh, b.l2.pct] },
      { name: 'Zones', title: L('Loss ខ្សែបញ្ជូនតាមតំបន់', 'Transmission line loss by zone'),
        columns: [c(t('zone'), 30), c(t('segment')), kwh('sending'), c('Loss (kWh)'), c('Loss %'), c(t('highest_line'))],
        rows: P.lossByZone(m).map(z => [zone(z.zone), z.n, z.send, z.loss, z.pct, z.max?.id]) },
      { name: 'Line segments', title: L('Loss តាមខ្សែបញ្ជូន', 'Loss by line segment'),
        columns: [c(t('segment'), 24), c(t('from_to'), 32), c(t('zone'), 24), c(t('voltage')), kwh('sending'), kwh('receiving'), c('Loss (kWh)'), c('Loss %'), c(t('status'), 22)],
        rows: P.lineLoss(m).map(l => [l.id, l.agg ? '' : l.from + ' → ' + l.to, zone(l.zone), l.kv, l.send, l.recv, l.loss, l.pct, status(l.status)]) },
    ];
  }

  function distribution(m) {
    const b = DataService.balance(m);
    const d = DstData.month(m);
    return [
      { name: 'Distribution summary', title: L('របាយការណ៍ Loss ចែកចាយប្រចាំខែ', 'Monthly distribution loss report'),
        columns: [kwh('energy_in'), kwh('sale_kwh'), c('Loss (kWh)'), c('Loss %'), c(t('status'), 25)],
        rows: [[b.dst.inKwh, b.dst.sold, b.dst.kwh, b.dst.pct, status(b.dst.status)]] },
      { name: 'Provinces', title: t('rp_dst_prov'),
        columns: [c(t('province'), 34), c(t('plan_2026') + ' (%)'), c('2024 (%)'), c('2025 (%)'), c(t('ytd_2026') + ' (%)'), c(L('ខែអវិជ្ជមាន', 'Negative months'))],
        rows: DstData.PROVINCES.map(p => [L(p.km, p.en), p.plan, p.y24, p.y25, p.y26, p.neg]) },
      { name: 'Feeder pairs', title: L('Loss តាមគូ Feeder', 'Loss by feeder pair'),
        columns: [c(t('pair')), c(t('set')), c('Feeder 1', 21), c('Feeder 2', 21), kwh('energy_in'), c('Loss (kWh)'), c('Loss %'), c(t('status'), 22)],
        rows: d.pairs.map(p => [p.id, p.set, p.a, p.b, p.e, p.loss, p.pct, status(p.status)]) },
      { name: 'Cabins', title: L('Loss តាមកាប៊ីន EDC CHECK', 'Loss by EDC CHECK cabin'),
        columns: [c(t('cabin'), 22), c('Feeder', 22), c('kVA'), c('EDC CHECK (kWh)'), kwh('sale_kwh'), c('Loss (kWh)'), c('Loss %'), c(t('status'), 23)],
        rows: d.cabins.filter(c => c.type === 'check').map(c => [c.dp, c.feeder, c.kva, c.check, c.sale, c.lossKwh, c.lossPct, status(c.lossStatus || c.status)]) },
    ];
  }

  function allLevels(m) {
    const b = DataService.balance(m);
    const p = DstData.pilotLevels(m);
    return [
      { name: 'Energy balance', title: t('rp_all_title'),
        columns: [c(L('ចំណុច', 'Point'), 22), c(L('ធាតុ', 'Item'), 40), c('kWh')],
        rows: [['A', t('nm_a'), b.A], ['A(DS)', t('direct_supply'), b.direct], ['B', t('node_b'), b.B], ['C + D', t('customers'), b.CD],
          ['E', t('node_e'), b.E], ['', t('rp_sold'), b.dst.sold]] },
      { name: 'Loss levels', title: t('dash_levels'),
        columns: [c(L('កម្រិត', 'Level'), 32), c(t('department'), 25), c('Loss (kWh)'), c('Loss %'), c(t('status'), 22)],
        rows: [[t('nm_l1'), UI.deptLabel('trn'), b.l1.kwh, b.l1.pct, status(b.l1.status)],
          [t('nm_l2'), UI.deptLabel('trn'), b.l2.kwh, b.l2.pct, status(b.l2.status)],
          ...[['l3', t('nm_l3')], ['l4', L('Loss កាប៊ីន · GS01‑F40', 'Cabin loss · GS01‑F40')], ['l5', L('Loss កាប៊ីន · GS11‑F9', 'Cabin loss · GS11‑F9')]]
            .map(([key, name]) => [key.toUpperCase() + ' · ' + name + ' · ' + L('សាកល្បង', 'Pilot'), UI.deptLabel('dst'), p[key].kwh, p[key].pct, status(p[key].status)]),
          [t('nm_dst_tot'), UI.deptLabel('dst'), b.dst.kwh, b.dst.pct, status(b.dst.status)]],
        note: L('កម្រិត L3–L5 សាកល្បង មានវិសាលភាពខុសពី Loss ចែកចាយសរុប។', 'Pilot L3–L5 cover a different scope from total distribution loss.') },
    ];
  }

  const builders = { trn: transmission, dst: distribution, all: allLevels };
  const generationReports = {
    monthly: { label: () => L('របាយការណ៍ផលិតកម្មប្រចាំខែ', 'Monthly production report'),
      filename: 'ELMS_Monthly_Production', sheets: monthlyProduction },
    meters: { label: () => L('ទិន្នន័យនាឡិកាស្ទង់តាមរោងចក្រ', 'Power plant meter inventory'),
      filename: 'ELMS_Plant_Meter_Inventory', sheets: plantMeters, portrait: true },
  };
  const generationOptions = () => Object.entries(generationReports).map(([id, report]) => [id, report.label()]);

  function build(view, month, reportType = 'monthly') {
    const template = view === 'gen' ? generationReports[reportType] : null;
    const filename = template ? template.filename : 'ELMS_Loss_Report_' + view;
    return {
      filename: `${filename}_${view === 'trn' && UI.isYtd() ? 'YTD_' : ''}${month}`,
      organization: L('អគ្គិសនីកម្ពុជា · ELMS', 'Electricité du Cambodge · ELMS'),
      period: view === 'trn' ? TrnPeriod.label(month) : UI.monthLabel(month),
      signoff: [L('រៀបចំដោយ', 'Prepared by'), L('ពិនិត្យដោយ', 'Reviewed by')],
      portrait: template?.portrait === true,
      sheets: (template?.sheets || builders[view])(month),
    };
  }
  function workbook(report) {
    const url = URL.createObjectURL(ReportWorkbook.create(report));
    const link = document.createElement('a');
    link.href = url;
    link.download = report.filename + '.xlsx';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function printMarkup(report) {
    const esc = UI.esc;
    const cells = (row, header = false) => row.map(value => {
      const tag = header ? 'th' : 'td';
      const numeric = typeof value === 'number' && Number.isFinite(value);
      return `<${tag}${numeric ? ' class="report-number"' : ''}>${esc(numeric ? value.toLocaleString('en-US', { maximumFractionDigits: 2 }) : value ?? '')}</${tag}>`;
    }).join('');
    return report.sheets.map(sheet => `<section class="loss-export-sheet${report.portrait ? ' loss-export-portrait' : ''}${sheet.columns.length > 12 ? ' loss-export-wide' : ''}">
      <header><p>${esc(report.organization)}</p><h1>${esc(sheet.title)}</h1><p>${esc(report.period)}</p></header>
      <table><colgroup>${sheet.columns.map(col => `<col style="width:${col.width / sheet.columns.reduce((sum, c) => sum + c.width, 0) * 100}%">`).join('')}</colgroup>
        <thead>${sheet.groups ? `<tr>${sheet.groups.map(g => `<th colspan="${g.span}">${esc(g.label)}</th>`).join('')}</tr>` : ''}<tr>${cells(sheet.columns.map(c => c.label), true)}</tr></thead>
        <tbody>${sheet.rows.length ? sheet.rows.map(row => `<tr>${cells(row)}</tr>`).join('') : `<tr><td colspan="${sheet.columns.length}">${esc(t('no_data'))}</td></tr>`}
          ${sheet.total ? `<tr class="report-total">${cells(sheet.columns.map((_, index) => sheet.total[index]))}</tr>` : ''}</tbody>
      </table>
      ${sheet.note ? `<p class="loss-export-note">${esc(sheet.note)}</p>` : ''}
      <footer>${report.signoff.map(label => `<span>${esc(label)}</span>`).join('')}</footer>
    </section>`).join('');
  }
  function pdf(report) {
    document.querySelector('.loss-export-print')?.remove();
    const print = document.createElement('div');
    print.className = 'loss-export-print';
    print.innerHTML = printMarkup(report);
    document.body.appendChild(print);
    document.body.classList.add('printing-loss-report');
    const title = document.title;
    document.title = report.filename;
    window.addEventListener('afterprint', () => {
      print.remove();
      document.body.classList.remove('printing-loss-report');
      document.title = title;
    }, { once: true });
    window.print();
  }
  return { build, generationOptions, workbook, pdf, printMarkup };
})();
