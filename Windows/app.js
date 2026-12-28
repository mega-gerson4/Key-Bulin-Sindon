const activate = app === 'Activate',
  $ = (s) => document.querySelector(s),
  slot = 'kbs2:' + app,
  defaults = { lang: 'pt', theme: 'auto', motion: true, large: false, contrast: false };
let db = { prefs: { ...defaults }, items: [], license: null, next: 0 },
  failed = false;
try {
  db = JSON.parse(localStorage.getItem(slot)) || db;
} catch {
  failed = true;
}
const tr = (a, b) => (db.prefs.lang === 'pt' ? a : b),
  safe = (s) =>
    String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('"', '&quot;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;');
const sys = matchMedia('(prefers-color-scheme: dark)'),
  modal = $('dialog');
let user = db.license?.user || '',
  key = db.license?.key || '',
  file = '',
  online = false,
  outage = false,
  stage = 0,
  busy = false,
  err = '',
  invalid = '',
  timer,
  page = 'home',
  filter = '',
  generated = null;
const paths = {
  home: 'M4 4h16v16H4z M4 10h16M10 10v10',
  log: 'M3 5v5h5 M3 10a9 9 0 1 1 1 7 M12 7v5l4 2',
  settings: 'M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9 M6 4h4v4H6zM14 10h4v4h-4zM8 16h4v4H8z',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 11v5m0-9v.3',
  offline: 'M3 4h18v13H3z M8 21h8m-4-4v4',
  online: 'M2 9Q12 0 22 9M6 13q6-6 12 0M9 17q3-3 6 0M12 20h.1',
  copy: 'M8 8h12v13H8zM4 16V3h12',
  paste: 'M8 5H4v16h16V5h-4M8 3h8v4H8zM8 12h8M8 16h6',
  load: 'M3 20V5h7l2 3h9v12z M12 10v7m-3-3 3 3 3-3',
  save: 'M4 15v5h16v-5M12 15V3M7 10l5 5 5-5',
  trash: 'M4 6h16m-14 0 1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  check: 'M4 12l5 5L20 6',
  spark: 'M10 4Q10 12 2 13Q10 13 10 22Q11 13 19 13Q10 12 10 4ZM19 2v6M16 5h6',
  reset: 'M4 4v6h6M4 10a8 8 0 1 1 0 5',
};
const icon = (id) =>
  id ? `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[id]}"/></svg>` : '';
const btn = (a, s, img = '', cls = '', props = '') =>
  `<button type="button" data-act="${a}" class="${cls}" ${props}>${icon(img)}${s}</button>`;
const msg = () => ({
  name: tr('Digite um nome de usuário.', 'Enter a username.'),
  short: tr(
    'Complete os cinco grupos de quatro caracteres.',
    'Complete all five groups of four characters.',
  ),
  chars: tr('Use letras de A a Z, números e traços.', 'Use A–Z, digits and hyphens.'),
  bars: tr(
    'Substitua as barras da versão 1.0 por traços.',
    'Replace version 1.0 slashes with hyphens.',
  ),
  format: tr('Use o formato XXXX-XXXX-XXXX-XXXX-XXXX.', 'Use the format XXXX-XXXX-XXXX-XXXX-XXXX.'),
  long: tr('Use apenas 20 letras e números.', 'Use only 20 letters and digits.'),
  unknown: tr(
    'O código não pertence aos quatro exemplos KBS.',
    'Code does not match the four KBS samples.',
  ),
  old: tr(
    'Arquivo da versão 1.0. Exporte outro pelo Inspector 2.0.',
    'Version 1.0 file. Export a new one in Inspector 2.0.',
  ),
  file: tr(
    'Arquivo incompatível. Selecione um .key do KBS 2.0.',
    'Incompatible file. Select a KBS 2.0 .key file.',
  ),
  size: tr('O limite é de 8 KiB por arquivo.', 'Maximum file size is 8 KiB.'),
  network: tr('Sem rede. Reconecte ou use Offline.', 'No network. Reconnect or use Offline.'),
  service: tr(
    'Serviço indisponível. Restaure o serviço ou use Offline.',
    'Service unavailable. Restore service or use Offline.',
  ),
  ok: activate
    ? tr('Ativação aprovada', 'Activation approved')
    : tr('Código gerado', 'Code generated'),
  copied: tr('Código copiado.', 'Code copied.'),
  saved: tr('Arquivo salvo.', 'File saved.'),
  write: tr(
    'Erro ao salvar. Mantenha a extensão .key.',
    'Could not save. Keep the .key extension.',
  ),
  clip: tr(
    'Área de transferência indisponível. Use Ctrl+V no campo.',
    'Clipboard unavailable. Use Ctrl+V in the field.',
  ),
  empty: tr('A área de transferência está vazia.', 'The clipboard is empty.'),
  storage: tr('Falha ao salvar os dados locais.', 'Could not save local data.'),
});
function toast(s) {
  clearTimeout(timer);
  $('#notice').textContent = s;
  $('#notice').hidden = false;
  timer = setTimeout(() => ($('#notice').hidden = true), 3100);
}
window.kbsNotice = (id) => toast(msg()[id]);
function persist() {
  try {
    localStorage.setItem(slot, JSON.stringify(db));
  } catch {
    toast(msg().storage);
  }
}
function normalize(input, editing = false) {
  if (input.includes('/')) return { error: 'bars' };
  if (/[^a-zA-Z0-9-]/.test(input)) return { error: 'chars' };
  const raw = input.replaceAll('-', '').toUpperCase();
  if (raw.length > 20) return { error: 'long' };
  const formatted = (raw.match(/.{1,4}/g) || []).join('-');
  if (!editing && input.includes('-') && input.toUpperCase() !== formatted)
    return { error: 'format' };
  return { key: formatted };
}
const validate = (k) => (k.length !== 24 ? 'short' : !samples.includes(k) ? 'unknown' : '');
function decode(name, text) {
  if (!/\.key$/i.test(name)) throw 'file';
  const d = JSON.parse(text);
  if (d?.type === 'KBS-DEMO' && d.version === 1) throw 'old';
  if (
    d?.type !== 'KBS-DEMO' ||
    d.version !== 2 ||
    Object.keys(d).length !== 4 ||
    typeof d.user !== 'string' ||
    d.user.length > 80 ||
    /[\x00-\x1f]/.test(d.user) ||
    typeof d.key !== 'string'
  )
    throw 'file';
  if (!samples.includes(d.key)) throw normalize(d.key).error || validate(d.key) || 'file';
  return d;
}
function theme() {
  const p = db.prefs;
  document.documentElement.lang = p.lang === 'pt' ? 'pt-BR' : 'en';
  document.body.className = [
    app,
    (p.theme === 'auto' ? sys.matches : p.theme === 'dark') ? 'dark' : '',
    p.large ? 'large' : '',
    p.contrast ? 'contrast' : '',
    p.motion ? '' : 'still',
  ].join(' ');
}
const title = () => ({
  home: activate ? tr('Ativação', 'Activation') : tr('Gerador', 'Generator'),
  log: tr('Histórico', 'History'),
  settings: tr('Preferências', 'Settings'),
  info: tr('Sobre', 'About'),
});
function render() {
  theme();
  const links = ['home', 'log', 'settings']
    .map((k) =>
      btn(k, title()[k], k, page === k ? 'selected' : '', page === k ? 'aria-current="page"' : ''),
    )
    .join('');
  $('#frame').innerHTML =
    `<header><div class="brand"><img src="${logo}" alt=""><b>KBS <span>${app}</span></b></div><nav>${links}</nav></header><main>${{ home, log: historyView, settings, info }[page]()}</main>
 <footer>${btn('info', 'Key Bulin Sindon · 2.0.0', 'info', 'flat')}<span>${tr('Somente para fins educacionais', 'For educational use only')}</span></footer>`;
  if (page === 'log') drawList();
  if (page === 'home') {
    showError(err);
    $('#source').textContent = file;
  }
}
function home() {
  const lead = activate
    ? tr('Ativar licença', 'Activate license')
    : tr('Gerar código', 'Generate code');
  return `<div class="workspace"><section><h1>${lead}</h1><p>${activate ? tr('Use um código de demonstração do KBS Inspector.', 'Use a demo code from KBS Inspector.') : tr('Escolha um nome para associar a um dos quatro exemplos.', 'Choose a name to pair with one of four samples.')}</p>
 ${activate ? `<div class="modes">${['Offline', 'Online'].map((x, i) => btn(x, x, x.toLowerCase(), !!i === online ? 'on' : '', `aria-pressed="${!!i === online}"`)).join('')}</div>` : ''}
 <label for="user">${tr('Nome de usuário', 'Username')}</label><input id="user" value="${safe(user)}" autocomplete="off" maxlength="80" placeholder="${tr('Digite seu nome ou apelido', 'Enter your name or nickname')}">
 ${activate ? `<div class="line"><label for="key">${tr('Chave demonstrativa', 'Demo key')}</label>${btn('paste', tr('Colar', 'Paste'), 'paste', 'flat')}</div><input id="key" spellcheck="false" autocomplete="off" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" value="${safe(key)}">` : ''}
 <div class="import">${btn('load', tr('Importar .key', 'Import .key'), 'load', 'flat')}<small id="source"></small></div><div role="alert" id="error"></div>
 <div class="row">${btn('run', activate ? tr('Ativar', 'Activate') : tr('Gerar', 'Generate'), activate ? 'check' : 'spark', 'primary')}${btn('clear', tr('Limpar', 'Clear'), '', 'flat')}<kbd>Enter</kbd></div></section><aside>${preview()}</aside></div>`;
}
function preview() {
  const r = activate ? db.license : generated;
  const status = r
    ? activate
      ? tr('Licença ativa', 'Active license')
      : tr('Código pronto', 'Code ready')
    : activate
      ? tr('Inativa', 'Inactive')
      : tr('Aguardando geração', 'Awaiting generation');
  const wave = `<svg class="curves" viewBox="0 0 340 160" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<path d="M-20 ${90 + i * 3} C100 ${135 - i * 6} 213 ${i * 8} 370 ${17 + i * 4}" />`).join('')}</svg>`;
  return `<div class="ticket">${wave}<div class="line"><strong>${activate ? tr('Licença demonstrativa', 'Demo license') : tr('Resultado', 'Result')}</strong><span class="tag">${r ? 'Demo 0' + (samples.indexOf(r.key) + 1) : 'KBS'}</span></div>
 <img src="${logo}" alt=""><div class="status" role="status"><i class="${r ? 'lit' : ''}"></i>${status}</div><output id="output">${r ? r.key : '····-····-····-····-····'}</output><div class="tear"></div><div class="owner">${r ? safe(r.user || tr('Exemplo público', 'Public sample')) : tr('Sem usuário associado', 'No user assigned')}</div></div>
 ${r ? `<div class="row">${btn('copy', tr('Copiar', 'Copy'), 'copy')}${btn('save', tr('Exportar .key', 'Export .key'), 'save')}</div>` : ''}
 ${activate && r ? btn('reset', tr('Redefinir ativação', 'Reset activation'), 'reset', 'flat') : ''}
 ${online ? network() : busy ? `<progress aria-label="${tr('Processando', 'Processing')}"></progress>` : ''}`;
}
function network() {
  const status = !navigator.onLine
    ? tr('Sem rede', 'No network')
    : outage
      ? tr('Indisponível', 'Unavailable')
      : tr('Disponível', 'Available');
  return `<div class="network"><div class="line"><b>${tr('Serviço simulado', 'Simulated service')}</b><small>${status}</small></div><ol aria-live="polite">${[tr('Conexão', 'Connect'), tr('Consulta', 'Query'), tr('Resposta', 'Response')].map((x, i) => `<li class="${i < stage ? 'done' : ''}">${x}</li>`).join('')}</ol>${btn('outage', outage ? tr('Restaurar serviço', 'Restore service') : tr('Simular indisponibilidade', 'Simulate outage'), '', 'flat')}</div>`;
}
function historyView() {
  return `<section class="wide"><div class="line"><h1>${title().log}</h1>${btn('erase', tr('Limpar histórico', 'Clear history'), 'trash', 'flat')}</div><input id="filter" type="search" aria-label="${tr('Pesquisar', 'Search')}" placeholder="${tr('Pesquisar por nome ou código', 'Search by name or code')}" value="${safe(filter)}"><div id="list"></div></section>`;
}
function drawList() {
  $('#list').innerHTML =
    db.items
      .map((a, i) => {
        if (
          ![a.user, a.key, msg()[a.status]]
            .join(' ')
            .toLowerCase()
            .includes(filter.toLowerCase().trim())
        )
          return '';
        return `<div class="record"><div><b>${safe(a.user || '—')}</b><small>${new Date(a.time).toLocaleString(document.documentElement.lang)} · ${msg()[a.status]} ${a.mode}</small>${a.key ? `<code>${a.key}</code>` : ''}</div>${a.key ? btn('use' + i, tr('Usar', 'Use'), 'arrow', 'flat') : ''}${btn('del' + i, '', 'trash', 'flat', `aria-label="${tr('Excluir registro', 'Delete entry')} ${i + 1}"`)}</div>`;
      })
      .join('') || `<p>${tr('Nenhum registro encontrado.', 'No entries found.')}</p>`;
}
function settings() {
  const p = db.prefs;
  const select = (k, s, list) =>
    `<label class="setting">${s}<select id="${k}">${Object.entries(list)
      .map(([v, txt]) => `<option value="${v}" ${p[k] === v ? 'selected' : ''}>${txt}</option>`)
      .join('')}</select></label>`;
  const toggle = (k, s) =>
    `<label class="setting">${s}<input type="checkbox" id="${k}" ${p[k] ? 'checked' : ''}></label>`;
  return `<section class="wide"><h1>${title().settings}</h1>${select('lang', tr('Idioma', 'Language'), { pt: 'Português (BR)', en: 'English' })}${select('theme', tr('Tema', 'Theme'), { auto: tr('Automático', 'System'), dark: tr('Escuro', 'Dark'), light: tr('Claro', 'Light') })}${toggle('motion', tr('Animações', 'Animations'))}${toggle('large', tr('Texto ampliado', 'Large text'))}${toggle('contrast', tr('Alto contraste', 'High contrast'))}<div class="row">${btn('defaults', tr('Restaurar preferências', 'Restore defaults'), 'reset')}${btn('info', title().info, 'info')}</div></section>`;
}
function info() {
  return `<section class="wide"><h1>Key Bulin Sindon ${app}</h1><p>2.0.0 · Windows x64</p>
 <p>${tr('O Inspector alterna entre quatro códigos públicos. O apelido serve para identificar a demonstração. O Activate compara o código com os exemplos locais.', 'Inspector cycles through four public codes. Names label the demo. Activate checks the code against the local catalog.')}</p>
 <p>${tr('Offline funciona sem rede. Online usa o indicador de conexão e simula uma consulta sem enviar dados. Os últimos 100 registros ficam no dispositivo. O arquivo exportado inclui o nome escolhido.', 'Offline needs no connection. Online reads network status and simulates a request without sending data. The last 100 entries stay on this device. Exported files include the chosen name.')}</p>
 <h2>${tr('Atalhos', 'Shortcuts')}</h2>${[
   ['Enter', activate ? tr('Ativar', 'Activate') : tr('Gerar', 'Generate')],
   ['Ctrl + O', tr('Importar', 'Import')],
   ['Ctrl + S', tr('Exportar', 'Export')],
   ['Ctrl + H', title().log],
   ['Ctrl + ,', title().settings],
   ['Esc', tr('Voltar', 'Back')],
 ]
   .map(([k, s]) => `<div class="setting">${s}<kbd>${k}</kbd></div>`)
   .join('')}</section>`;
}
function record(status) {
  db.items.unshift({
    user: user.trim(),
    key: samples.includes(key) ? key : '',
    time: Date.now(),
    status,
    mode: activate ? (online ? 'Online' : 'Offline') : '',
  });
  db.items.length = Math.min(db.items.length, 100);
  persist();
}
function showError(id) {
  err = id;
  if ($('#error')) $('#error').textContent = msg()[err] || '';
}
async function run() {
  if (busy) return;
  user = user.trim();
  stage = 0;
  err = !user ? 'name' : activate ? invalid || validate(key) : '';
  if (err) {
    record(err);
    render();
    $(err === 'name' ? '#user' : '#key').focus();
    return;
  }
  busy = true;
  showError('');
  $('[data-act=run]').textContent = tr('Processando…', 'Processing…');
  for (let n = 1; n <= (online ? 3 : 1); n++) {
    stage = online ? n : 0;
    $('aside').innerHTML = preview();
    document.querySelectorAll('#frame button,#frame input').forEach((b) => (b.disabled = true));
    await new Promise((resolve) => setTimeout(resolve, online ? 470 : 290));
    if (online && (!navigator.onLine || (outage && n === 2))) {
      err = !navigator.onLine ? 'network' : 'service';
      break;
    }
  }
  if (!err) {
    if (activate) db.license = { user, key };
    else {
      key = samples[db.next];
      db.next = (db.next + 1) % 4;
      generated = { key, user };
      file = '';
    }
  }
  record(err || 'ok');
  busy = false;
  render();
  if (!err) toast(msg().ok);
}
function confirmAction(text, fn) {
  modal.innerHTML = `<h2>${text}</h2><div class="row">${btn('cancel', tr('Cancelar', 'Cancel'))}${btn('confirm', tr('Confirmar', 'Confirm'), 'check', 'primary')}</div>`;
  modal.querySelector('[data-act=confirm]').onclick = () => {
    modal.close();
    fn();
    persist();
    render();
  };
  modal.querySelector('[data-act=cancel]').onclick = () => modal.close();
  modal.showModal();
}
function use(d, name = '') {
  user = d.user || (activate ? user : '');
  key = d.key;
  file = name;
  invalid = err = '';
  stage = 0;
  if (!activate) generated = { user, key };
  page = 'home';
  render();
}
function applyKey(input, edit = false, pos = input.length) {
  const el = $('#key'),
    r = normalize(input, edit);
  file = '';
  $('#source').textContent = '';
  stage = 0;
  if (online) $('aside').innerHTML = preview();
  invalid = r.error || '';
  showError(invalid);
  key = r.key || '';
  el.value = key;
  const n = input.slice(0, pos).replaceAll('-', '').length,
    caret = n + Math.floor(Math.max(n - 1, 0) / 4);
  el.setSelectionRange(caret, caret);
}
async function paste() {
  try {
    const s = await navigator.clipboard.readText();
    if (page !== 'home' || busy) return;
    if (!s) return showError('empty');
    applyKey(s);
    $('#key').focus();
  } catch {
    if ($('#key')) {
      $('#key').focus();
      showError('clip');
    }
  }
}
async function copy(r) {
  try {
    await navigator.clipboard.writeText(r.key);
    toast(msg().copied);
  } catch {
    const el = document.createElement('textarea');
    el.value = r.key;
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    el.remove();
    toast(ok ? msg().copied : tr('Selecione e copie o código.', 'Select and copy the code.'));
  }
}
function save(r) {
  const name = 'Demo0' + (samples.indexOf(r.key) + 1) + '.key',
    text =
      JSON.stringify({ type: 'KBS-DEMO', version: 2, user: r.user, key: r.key }, null, 2) + '\n';
  if (window.chrome?.webview) return chrome.webview.postMessage('save\n' + name + '\n' + text);
  const a = document.createElement('a');
  a.download = name;
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/octet-stream' }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
$('#pick').onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  e.target.value = '';
  try {
    if (f.size > 8192) throw 'size';
    const text = new TextDecoder('utf-8', { fatal: true }).decode(await f.arrayBuffer());
    if (!busy) use(decode(f.name, text), f.name);
  } catch (ex) {
    if (busy) return;
    key = file = invalid = '';
    generated = null;
    stage = 0;
    err = typeof ex === 'string' ? ex : 'file';
    page = 'home';
    render();
  }
};
function action(a) {
  if (busy || modal.open) return;
  const output = activate ? db.license : generated;
  if (Object.hasOwn(title(), a)) {
    page = a;
    filter = '';
    render();
    if (a === 'log') $('#filter').focus();
    return;
  }
  if (a === 'run') return run();
  if (a === 'load') return $('#pick').click();
  if (a === 'paste') return paste();
  if (a === 'copy' || a === 'save') {
    if (!output) return toast(tr('Nenhum código disponível.', 'No code available.'));
    return a === 'copy' ? copy(output) : save(output);
  }
  if (a.startsWith('use')) return use(db.items[Number(a.slice(3))]);
  if (a.startsWith('del')) {
    db.items.splice(Number(a.slice(3)), 1);
    persist();
    drawList();
    return;
  }
  if (a === 'erase')
    return confirmAction(tr('Apagar todo o histórico?', 'Clear all history?'), () => {
      db.items = [];
    });
  if (a === 'defaults')
    return confirmAction(tr('Restaurar preferências?', 'Restore defaults?'), () => {
      db.prefs = { ...defaults };
      online = outage = false;
      stage = 0;
      err = invalid;
    });
  if (a === 'reset')
    return confirmAction(tr('Redefinir a licença ativa?', 'Reset the active license?'), () => {
      db.license = null;
      key = user = file = invalid = err = '';
      stage = 0;
    });
  if (a === 'clear') {
    key = user = file = invalid = '';
    generated = null;
  }
  if (a === 'Offline' || a === 'Online') online = a === 'Online';
  if (a === 'outage') outage = !outage;
  stage = 0;
  err = invalid;
  render();
  if (a === 'clear') $('#user').focus();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('#frame button');
  if (b) action(b.dataset.act);
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (!Object.hasOwn(defaults, el.id)) return;
  db.prefs[el.id] = el.type === 'checkbox' ? el.checked : el.value;
  persist();
  render();
  $('#' + el.id).focus();
});
document.addEventListener('beforeinput', (e) => {
  const el = e.target;
  if (el.id !== 'key' || el.selectionStart !== el.selectionEnd) return;
  const pos = el.selectionStart;
  if (e.inputType === 'deleteContentBackward' && key[pos - 1] === '-')
    el.setSelectionRange(pos - 2, pos);
  if (e.inputType === 'deleteContentForward' && key[pos] === '-')
    el.setSelectionRange(pos, pos + 2);
  if (e.data === '-' && pos === key.length && [4, 9, 14, 19].includes(pos)) e.preventDefault();
});
document.addEventListener('paste', (e) => {
  if (e.target.id === 'key') {
    e.preventDefault();
    const el = e.target;
    applyKey(
      el.value.slice(0, el.selectionStart) +
        e.clipboardData.getData('text/plain') +
        el.value.slice(el.selectionEnd),
    );
  }
});
document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'user') {
    user = el.value.replace(/[\x00-\x1f]/g, '');
    showError(invalid);
    if (!activate && generated) {
      generated = null;
      key = file = '';
      $('#source').textContent = '';
      $('aside').innerHTML = preview();
    }
  }
  if (el.id === 'filter') {
    filter = el.value;
    drawList();
  }
  if (el.id === 'key')
    applyKey(
      el.value,
      (!e.data && e.inputType?.startsWith('delete')) || (e.data?.length === 1 && e.data !== '-'),
      el.selectionStart,
    );
});
document.addEventListener('keydown', (e) => {
  if (modal.open || busy) return;
  const a = e.ctrlKey
    ? { h: 'log', o: 'load', s: 'save', ',': 'settings' }[e.key.toLowerCase()]
    : e.key === 'Escape'
      ? 'home'
      : e.key === 'Enter' && ['key', 'user'].includes(e.target.id)
        ? 'run'
        : '';
  if (a) {
    e.preventDefault();
    action(a);
  }
});
for (const event of ['online', 'offline'])
  window.addEventListener(event, () => {
    if (page === 'home' && online && !busy) {
      stage = 0;
      err = invalid;
      render();
    }
  });
sys.addEventListener('change', theme);
render();
setTimeout(() => $('#splash').remove(), db.prefs.motion ? 510 : 0);
if (failed) toast(msg().storage);
