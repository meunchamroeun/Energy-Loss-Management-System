'use strict';
/* Small offline OOXML writer for the report tables. */
const ReportWorkbook = (() => {
  const encode = str => new TextEncoder().encode(str);
  const xml = value => String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[c]);
  const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const pkg = 'http://schemas.openxmlformats.org/package/2006';
  const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
  function column(index) {
    let result = '';
    for (let n = index + 1; n; n = Math.floor((n - 1) / 26)) result = String.fromCharCode(65 + (n - 1) % 26) + result;
    return result;
  }

  const styles = `<styleSheet xmlns="${ns}">
    <numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.##"/></numFmts>
    <fonts count="3"><font><sz val="10"/><name val="Khmer OS Battambang"/></font><font><b/><sz val="10"/><name val="Khmer OS Battambang"/></font><font><b/><sz val="14"/><name val="Khmer OS Battambang"/></font></fonts>
    <fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE9EDF2"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF3F3F3"/><bgColor indexed="64"/></patternFill></fill></fills>
    <borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/><diagonal/></border></borders>
    <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
    <cellXfs count="8">
      <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
      <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
      <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
      <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
      <xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1"/>
      <xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0" applyAlignment="1"><alignment wrapText="1"/></xf>
      <xf numFmtId="164" fontId="1" fillId="3" borderId="1" xfId="0" applyNumberFormat="1"/>
      <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    </cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

  function worksheet(report, sheet) {
    const width = sheet.columns.length, last = column(width - 1);
    const merges = [];
    let index = 0;
    function row(values, style, height) {
      index++;
      return `<row r="${index}" ht="${height}" customHeight="1">${values.map((value, i) => {
        const ref = column(i) + index;
        const numeric = typeof value === 'number' && Number.isFinite(value);
        const id = style === 3 && numeric ? 4 : style === 5 && numeric ? 6 : style;
        if (value == null || value === '') return `<c r="${ref}" s="${id}"/>`;
        return numeric ? `<c r="${ref}" s="${id}"><v>${value}</v></c>` :
          `<c r="${ref}" s="${id}" t="inlineStr"><is><t xml:space="preserve">${xml(value)}</t></is></c>`;
      }).join('')}</row>`;
    }
    function full(title, style, height) {
      if (width > 1) merges.push(`A${index + 1}:${last}${index + 1}`);
      return row([title], style, height);
    }
    const heading = full(report.organization, 7, 23) + full(sheet.title, 1, 30) + full(report.period, 7, 24) + row([], 0, 10);
    const headerStart = index + 1;
    const grouped = sheet.groups ? row(sheet.groups.flatMap(({ label, span }, i) => {
      const start = sheet.groups.slice(0, i).reduce((count, group) => count + group.span, 0);
      if (span > 1) merges.push(`${column(start)}${headerStart}:${column(start + span - 1)}${headerStart}`);
      return [label, ...Array(span - 1).fill(null)];
    }), 2, 24) : '';
    const header = row(sheet.columns.map(c => c.label), 2, 40);
    const top = index;
    const body = sheet.rows.map(data => row(data, 3, 26)).join('');
    const total = sheet.total ? row(sheet.total, 5, 25) : '';
    const note = sheet.note ? full(sheet.note, 7, 33) : '';
    const sign = row([], 0, 14) + full(report.signoff.join('                             '), 7, 24);
    return `<worksheet xmlns="${ns}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
      <sheetViews><sheetView showGridLines="0" workbookViewId="0"><pane ySplit="${top}" topLeftCell="A${top + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
      <cols>${sheet.columns.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.width}" customWidth="1"/>`).join('')}</cols>
      <sheetData>${heading}${grouped}${header}${body}${total}${note}${sign}</sheetData>
      <mergeCells count="${merges.length}">${merges.map(ref => `<mergeCell ref="${ref}"/>`).join('')}</mergeCells>
      <pageMargins left="0.25" right="0.25" top="0.35" bottom="0.35" header="0.15" footer="0.15"/>
      <pageSetup paperSize="9" orientation="${report.portrait ? 'portrait' : 'landscape'}" fitToWidth="1" fitToHeight="0"/>
      <headerFooter><oddFooter>&amp;R&amp;P / &amp;N</oddFooter></headerFooter></worksheet>`;
  }

  function workbookFiles(report) {
    const sheets = report.sheets;
    const relationships = ids => `<Relationships xmlns="${pkg}/relationships">${ids.join('')}</Relationships>`;
    return [
      ['[Content_Types].xml', `<Types xmlns="${pkg}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>
        <Override PartName="/xl/workbook.xml" ContentType="${mime}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
        ${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', relationships([`<Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/>`])],
      ['xl/workbook.xml', `<workbook xmlns="${ns}" xmlns:r="${rel}"><bookViews><workbookView/></bookViews><sheets>
        ${sheets.map((sheet, i) => `<sheet name="${xml(sheet.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames>
        ${sheets.map((sheet, i) => `<definedName name="_xlnm.Print_Titles" localSheetId="${i}">'${xml(sheet.name)}'!$1:$${sheet.groups ? 6 : 5}</definedName>`).join('')}</definedNames></workbook>`],
      ['xl/_rels/workbook.xml.rels', relationships([
        ...sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`),
        `<Relationship Id="rId${sheets.length + 1}" Type="${rel}/styles" Target="styles.xml"/>`,
      ])],
      ['xl/styles.xml', styles],
      ...sheets.map((sheet, i) => [`xl/worksheets/sheet${i + 1}.xml`, worksheet(report, sheet)]),
    ];
  }

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }
  function zip(files) {
    const parts = [], central = [];
    let offset = 0;
    for (const [path, contents] of files) {
      const name = encode(path), data = encode(declaration + contents), crc = crc32(data);
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true);
      local.setUint16(4, 20, true);
      local.setUint16(12, 33, true);
      local.setUint32(14, crc, true);
      local.setUint32(18, data.length, true);
      local.setUint32(22, data.length, true);
      local.setUint16(26, name.length, true);
      parts.push(local.buffer, name, data);
      const record = new DataView(new ArrayBuffer(46));
      record.setUint32(0, 0x02014b50, true);
      record.setUint16(4, 20, true);
      record.setUint16(6, 20, true);
      record.setUint16(14, 33, true);
      record.setUint32(16, crc, true);
      record.setUint32(20, data.length, true);
      record.setUint32(24, data.length, true);
      record.setUint16(28, name.length, true);
      record.setUint32(42, offset, true);
      central.push(record.buffer, name);
      offset += local.byteLength + name.length + data.length;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, central.reduce((sum, part) => sum + part.byteLength, 0), true);
    end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, end.buffer], { type: mime });
  }

  return { create: report => zip(workbookFiles(report)) };
})();
