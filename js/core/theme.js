'use strict';
/* ═══════════════════════════════════════════════════════════
   ThemeService — Light / Dark / System + Palette + Density
   ═══════════════════════════════════════════════════════════ */
const ThemeService = (() => {
  const SUPPORTED_MODES    = ['light', 'dark', 'system'];
  const SUPPORTED_PALETTES = ['blue', 'green', 'purple', 'orange', 'teal', 'red', 'pink'];
  const SUPPORTED_DENSITIES = ['comfortable', 'compact'];

  let _mode    = 'system';
  let _theme   = 'light';
  let _palette = 'blue';
  let _density = 'comfortable';

  const _mq = (() => { try { return window.matchMedia('(prefers-color-scheme: dark)'); } catch { return null; } })();
  const _osPrefers = () => (_mq && _mq.matches) ? 'dark' : 'light';
  const _resolve   = mode => mode === 'system' ? _osPrefers() : mode;

  function _apply(theme) {
    _theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    document.dispatchEvent(new CustomEvent('lms:themechange', { detail: { theme, mode: _mode, palette: _palette } }));
  }

  function setMode(mode) {
    if (!SUPPORTED_MODES.includes(mode)) return;
    _mode = mode;
    Storage.set('theme_mode', mode);
    _apply(_resolve(mode));
  }

  function setPalette(palette) {
    if (!SUPPORTED_PALETTES.includes(palette)) return;
    _palette = palette;
    Storage.set('theme_palette', palette);
    if (palette === 'blue') document.documentElement.removeAttribute('data-palette');
    else document.documentElement.setAttribute('data-palette', palette);
    document.dispatchEvent(new CustomEvent('lms:themechange', { detail: { theme: _theme, mode: _mode, palette: _palette } }));
  }

  function setDensity(density) {
    if (!SUPPORTED_DENSITIES.includes(density)) return;
    _density = density;
    Storage.set('theme_density', density);
    if (density === 'comfortable') document.documentElement.removeAttribute('data-density');
    else document.documentElement.setAttribute('data-density', density);
  }

  function setCustomColor(hex) {
    if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) return;
    Storage.set('theme_custom_color', hex);
    document.documentElement.style.setProperty('--c-primary', hex);
    document.documentElement.removeAttribute('data-palette');
  }

  function getMode()    { return _mode; }
  function getTheme()   { return _theme; }
  function getPalette() { return _palette; }
  function getDensity() { return _density; }
  function isDark()     { return _theme === 'dark'; }
  function toggle()     { setMode(_theme === 'light' ? 'dark' : 'light'); }

  function init() {
    const savedMode    = Storage.get('theme_mode');
    const savedPalette = Storage.get('theme_palette');
    const savedDensity = Storage.get('theme_density');

    _mode    = SUPPORTED_MODES.includes(savedMode)       ? savedMode    : 'system';
    _palette = SUPPORTED_PALETTES.includes(savedPalette) ? savedPalette : 'blue';
    _density = SUPPORTED_DENSITIES.includes(savedDensity) ? savedDensity : 'comfortable';

    if (_mq) _mq.addEventListener('change', () => { if (_mode === 'system') _apply(_osPrefers()); });

    if (_palette !== 'blue') document.documentElement.setAttribute('data-palette', _palette);
    if (_density !== 'comfortable') document.documentElement.setAttribute('data-density', _density);
    _apply(_resolve(_mode));
  }

  return {
    init, toggle,
    setMode, getMode,
    getTheme, isDark,
    setPalette, getPalette,
    setDensity, getDensity,
    setCustomColor,
    SUPPORTED_MODES, SUPPORTED_PALETTES, SUPPORTED_DENSITIES
  };
})();
