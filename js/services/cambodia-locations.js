'use strict';

const CambodiaLocations = (() => {
  // Public NCDD-derived data via https://khmergeo.openplp.com/api/.
  // The local snapshot is from the same endpoint for offline use.
  const api = 'https://khmergeo.openplp.com/api/v1/full.json';
  const snapshot = 'assets/data/cambodia-gazetteer.json';
  const levels = ['province', 'district', 'commune', 'village'];
  const children = ['districts', 'communes', 'villages'];
  let pending;

  async function fetchGazetteer(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error('Gazetteer request failed');
      const data = await response.json();
      if (!Array.isArray(data) || data.length !== 25 || data.some(p => !p.code || !p.khmer || !Array.isArray(p.districts))) {
        throw new Error('Invalid gazetteer response');
      }
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  function load() {
    if (!pending) pending = fetchGazetteer(api).catch(() => fetchGazetteer(snapshot)).catch(error => {
      pending = null;
      throw error;
    });
    return pending;
  }

  function provinceForLegacy(provinces, legacy) {
    const normalize = name => String(name || '').toLowerCase().replace(/capital$/, '').replace(/[^\p{L}\p{M}]/gu, '');
    const aliases = { tbongkhmum: 'tboungkhmum', ratanakiri: 'ratanakkiri' };
    const key = normalize(legacy);
    return provinces.find(p => normalize(p.latin) === (aliases[key] || key) || normalize(p.khmer) === key);
  }

  const name = place => i18n.L(place.khmer, place.latin || place.khmer);
  /* the source names municipalities, khans and sangkats in full; a name without its unit word is a province, district, commune or village */
  const UNITS = {
    province: ['ខេត្ត', /^(ខេត្ត|រាជធានី)/, 'Province', /(Capital|Province)$/],
    district: ['ស្រុក', /^(ស្រុក|ខណ្ឌ|ក្រុង)/, 'District', /(Municipality|Khan|District)$/],
    commune: ['ឃុំ', /^(ឃុំ|សង្កាត់)/, 'Commune', /(Sangkat|Commune)$/],
    village: ['ភូមិ', /^ភូមិ/, 'Village', /^Phum\b|Village$/],
  };
  const unitName = (level, place) => {
    const [km, hasKm, en, hasEn] = UNITS[level], latin = place.latin || place.khmer;
    return i18n.L(hasKm.test(place.khmer) ? place.khmer : km + place.khmer, hasEn.test(latin) ? latin : latin + ' ' + en);
  };
  const format = (location, legacy = '') => levels.filter(level => location?.[level]).map(level => unitName(level, location[level])).join(' · ') || legacy;

  return { load, levels, children, name, format, provinceForLegacy };
})();
