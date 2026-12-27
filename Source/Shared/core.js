'use strict';
const Keys = (() => {
  const samples = Object.freeze([
    'KBS1/LU4R/AZ12/VE7A/0001',
    'KBS2/NEV3/PR48/BR1L/0002',
    'KBS3/S0L9/AM56/RA1O/0003',
    'KBS4/M4RE/VD78/OND4/0004',
  ]);
  const raw = (s) => s.replaceAll('/', '');
  const format = (s) => (s.match(/.{1,4}/g) || []).join('/');
  function check(s) {
    if (/[^A-Z0-9/]/.test(s)) return 'chars';
    if (raw(s).length > 20) return 'long';
    if (s !== format(raw(s))) return 'bars';
    if (raw(s).length !== 20) return 'short';
    return samples.includes(s) ? 'ok' : 'unknown';
  }
  function analyze(s) {
    return {
      letters: (s.match(/[A-Za-z]/g) || []).length,
      numbers: (s.match(/[0-9]/g) || []).length,
      count: raw(s).length,
      total: s.length,
      groups: s.split('/'),
      result: check(s),
    };
  }
  function encode(key, user = '') {
    if (check(key) !== 'ok') throw Error('unknown');
    return JSON.stringify({ type: 'KBS-DEMO', version: 1, key, user }, null, 2) + '\n';
  }
  function decode(file, text) {
    if (!/\.key$/i.test(file) || text.length > 8192) throw Error('file');
    const d = JSON.parse(text);
    if (
      !d ||
      d.type !== 'KBS-DEMO' ||
      d.version !== 1 ||
      !samples.includes(d.key) ||
      typeof d.user !== 'string' ||
      d.user.length > 256 ||
      /[\r\n]/.test(d.user) ||
      Object.keys(d).length !== 4
    )
      throw Error('file');
    return d;
  }
  const score = (attempts, level) => Math.max(20, 100 - 10 * (attempts - 1)) * (level + 1);
  return { samples, raw, format, check, analyze, encode, decode, score };
})();
if (typeof module !== 'undefined') module.exports = Keys;
