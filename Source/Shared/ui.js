'use strict';
const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const app = activate ? 'Activate' : 'Inspector',
  store = 'kbs1-' + app;
const defaults = {
  lang: 'pt',
  theme: 'auto',
  motion: true,
  sound: true,
  online: false,
  down: false,
};
let state = { ...defaults, active: null, history: [], progress: {} },
  storageError = false;
try {
  Object.assign(state, JSON.parse(localStorage.getItem(store) || '{}'));
} catch {
  storageError = true;
}
const t = (pt, en) => (state.lang === 'pt' ? pt : en);
let page = 'home',
  key = '',
  user = state.active?.user || '',
  file = '',
  error = '',
  result = '',
  question = -1,
  start = 0,
  incorrect = -1,
  busy = false,
  toastTimer;
const modal = $('#dialog'),
  beep = new Audio(sound);
function notify(s) {
  const el = $('#toast');
  el.textContent = s;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 3300);
}
function save() {
  try {
    localStorage.setItem(store, JSON.stringify(state));
  } catch {
    notify(t('Sem acesso ao armazenamento local.', 'Local storage unavailable.'));
  }
}
function ring() {
  if (state.sound) {
    beep.currentTime = 0;
    beep.play().catch(() => {});
  }
}
function messages() {
  return {
    short: t(
      'Complete os cinco grupos de quatro caracteres.',
      'Enter five groups of four characters.',
    ),
    chars: t(
      'Use apenas letras de A a Z e números de 0 a 9.',
      'Use only A–Z letters and 0–9 digits.',
    ),
    bars: t(
      'Separe os grupos com uma barra a cada quatro caracteres.',
      'Use a slash after each group of four characters.',
    ),
    long: t(
      'A chave deve ter apenas 20 letras e números.',
      'The key must contain just 20 letters and digits.',
    ),
    unknown: t(
      'Formato correto, mas a chave não é um dos quatro exemplos KBS.',
      'Correct format, but this is not one of the four KBS samples.',
    ),
    name: t('Informe um nome de usuário.', 'Enter a username.'),
    file: t(
      'Arquivo incompatível. Use um .key exportado pelo KBS.',
      'Incompatible file. Choose a .key exported by KBS.',
    ),
    down: t(
      'Serviço simulado indisponível. Volte ao modo offline ou restaure o serviço.',
      'Simulated service unavailable. Switch to offline mode or restore the service.',
    ),
    ok: activate
      ? t('Ativação concluída', 'Activation complete')
      : t('Análise concluída', 'Analysis complete'),
    write: t('Não foi possível salvar o arquivo .key.', 'Unable to save the .key file.'),
    saved: t('Arquivo .key salvo.', 'Saved .key file.'),
    copied: t('Chave copiada.', 'Key copied.'),
    copyFail: t('Selecione a chave e copie manualmente.', 'Select the key and copy manually.'),
  };
}
const paths = {
  history: 'M3 4v6h6 M3 10a9 9 0 1 1 1 7 M12 7v5l3 2',
  games: 'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10',
  stats: 'M4 19v-6h3v6z M11 19V5h3v14z M18 19V9h3v10z',
  prefs: 'M3 6h6m4 0h8M3 12h12m4 0h2M3 18h3m4 0h11 M9 4h4v4H9z M15 10h4v4h-4z M6 16h4v4H6z',
  about: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 11v5m0-9v.4',
  load: 'M3 20V5h7l2 3h9v12z M12 10v7m-3-3 3 3 3-3',
  export: 'M4 14v6h16v-6M12 15V3M7 8l5-5 5 5',
  key: 'M21 8a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 12 3 21m1-1 3 3m0-6 2 2',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
  copy: 'M8 8h12v13H8z M4 16V3h12',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  check: 'M4 12l5 5L20 6',
  more: 'M4 12h1m6 0h1m6 0h1',
  offline: 'M3 4h18v13H3zM9 21h6m-3-4v4',
  online: 'M3 9q9-9 18 0M6 13q6-6 12 0m-9 4q3-3 6 0m-3 3h.1',
  close: 'M6 6l12 12M6 18 18 6',
  reset: 'M4 4v6h6M4 10a8 8 0 1 1 0 5',
};
const icon = (k) =>
  k ? `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>` : '';
const btn = (a, s, i = '', cls = '', opt = '') =>
  `<button type="button" data-a="${a}" class="${cls}" ${opt}>${icon(i)}${s}</button>`;
const names = () => ({
  home: activate ? t('Ativação', 'Activation') : t('Inspeção', 'Inspection'),
  history: t('Histórico', 'History'),
  games: activate ? t('Desafios', 'Challenges') : t('Exercícios', 'Exercises'),
  stats: t('Estatísticas', 'Statistics'),
  prefs: t('Configurações', 'Settings'),
  about: t('Sobre', 'About'),
  more: t('Mais', 'More'),
});
function nav(keys) {
  return keys
    .map((k) =>
      btn(
        k,
        names()[k],
        k === 'home' ? (activate ? 'key' : 'search') : k,
        page === k ? 'current' : '',
        page === k ? 'aria-current="page"' : '',
      ),
    )
    .join('');
}
const levelNames = () => [
  t('Iniciante', 'Beginner'),
  'Normal',
  t('Intermediário', 'Intermediate'),
  t('Avançado', 'Advanced'),
  t('Especialista', 'Expert'),
];
const finished = () => Object.values(state.progress).filter((p) => p.done);
const points = () => finished().reduce((a, b) => a + b.score, 0);
const connected = () => (window.KBS ? KBS.connected() : navigator.onLine);
const available = () => connected() && !state.down;
function hero() {
  const title = activate
    ? t('Ativar licença', 'Activate license')
    : t('Inspecionar chave', 'Inspect key');
  return `<header><div><span class="eyebrow">${t('SIMULADOR EDUCACIONAL', 'EDUCATIONAL SIMULATOR')}</span><h1>${title}</h1>
  <p>${activate ? t('Teste uma das quatro licenças fictícias do KBS.', 'Try one of the four fictional KBS licenses.') : t('Explore os grupos, as letras e os números de uma chave KBS.', 'Explore the groups, letters and digits of a KBS key.')}</p></div><img src="${art}" alt=""></header>`;
}
function render() {
  document.documentElement.lang = state.lang === 'pt' ? 'pt-BR' : 'en';
  const dark =
    state.theme === 'auto'
      ? window.KBS
        ? KBS.dark()
        : matchMedia('(prefers-color-scheme: dark)').matches
      : state.theme === 'dark';
  document.body.classList.toggle('dark', dark);
  document.body.classList.toggle('still', !state.motion);
  const brand = `<div class="brand"><img src="${logo}" alt=""><div>KBS <strong>${app}</strong><small>Key Bulin Sindon</small></div></div>`;
  $('#root').innerHTML = `<aside>${brand}<nav>${nav(['home', 'history', 'games', 'stats'])}</nav>
    <footer>${nav(['prefs', 'about'])}<small>KBS &nbsp; · &nbsp; v1.0.0</small></footer></aside>
    <main><div class="mobile">${brand}${btn('prefs', '', 'prefs', '', `aria-label="${names().prefs}"`)}</div>
    ${page === 'home' ? hero() : `<h1>${names()[page]}</h1>`}
    <article>${{ home, history: historyPage, stats: statistics, games, prefs: settings, about }[page]()}</article></main>
    <nav class="bottom">${nav(['home', 'history', 'games', 'more'])}</nav>`;
  if (page === 'home') updateKey();
}
function license() {
  const a = state.active;
  return `<section class="license"><div class="line"><h2>${t('Minha licença', 'My license')}</h2><span class="pill ${a ? 'good' : ''}">${a ? t('Ativa', 'Active') : t('Inativa', 'Inactive')}</span></div>
  ${a ? `<p>${esc(a.user)} · ${a.mode}</p><code>${a.key}</code><div class="buttons">${btn('export', t('Exportar .key', 'Export .key'), 'export')}${btn('deactivate', t('Redefinir', 'Reset'), 'reset')}</div>` : `<p>${t('A licença aparecerá aqui após a ativação.', 'Your license will appear here after activation.')}</p>`}</section>`;
}
function mode() {
  return `<div class="segment">${['Offline', 'Online'].map((s, i) => btn(s, s + (i ? t(' simulado', ' simulation') : ''), s.toLowerCase(), state.online === !!i ? 'selected' : '', `aria-pressed="${state.online === !!i}"`)).join('')}</div>
    ${
      state.online
        ? `<div class="service"><small>${connected() ? t('Rede conectada', 'Connected') : t('Sem rede', 'No network')} · ${available() ? t('Serviço disponível', 'Service available') : t('Serviço indisponível', 'Service unavailable')}</small>
    ${btn('down', state.down ? t('Restaurar serviço', 'Restore service') : t('Simular falha', 'Simulate outage'), '', 'link')}</div>`
        : ''
    }`;
}
function home() {
  return `<div class="columns"><div class="stack"><section>
    <div class="line"><h2>${activate ? t('Dados da licença', 'License details') : t('Análise visual', 'Visual analysis')}</h2>${btn('load', t('Importar .key', 'Import .key'), 'load', 'link')}</div>
    ${
      activate
        ? mode() +
          `<label for="username">${t('Nome de usuário', 'Username')}</label>
      <input id="username" autocomplete="off" maxlength="256" placeholder="${t('Digite um nome', 'Enter a name')}" value="${esc(user)}">`
        : ''
    }
    <label for="key">${t('Chave demonstrativa', 'Demo key')}<small id="count"></small></label>
    <input id="key" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX/XXXX/XXXX/XXXX/XXXX" value="${esc(key)}">
    <small id="source">${esc(file)}</small><div id="feedback" aria-live="polite"></div>
    ${!activate ? '<div id="analysis"></div>' : ''}
    <div class="buttons">${btn('run', activate ? t('Ativar licença', 'Activate license') : t('Analisar chave', 'Analyze key'), activate ? 'key' : 'search', 'primary')}${btn('clear', t('Limpar', 'Clear'))}</div>
    ${activate ? '' : `<div class="buttons">${btn('copy', t('Copiar', 'Copy'), 'copy')}${btn('export', t('Exportar .key', 'Export .key'), 'export')}</div>`}
    </section>${activate ? license() : ''}</div>
    <div class="stack"><section class="samples"><h2>${t('Chaves de exemplo', 'Sample keys')}</h2>
    <p>${t('Escolha uma para preencher o campo.', 'Choose one to fill the field.')}</p>
    ${Keys.samples.map((k, i) => btn('sample' + i, `<span>Demo 0${i + 1}<code>${k}</code></span>${icon('arrow')}`, '', 'sample')).join('')}
    </section>${btn('games', `<span>${names().games}<small>${finished().length} / 5 ${t('níveis', 'levels')} · ${points()} pts</small></span>${icon('arrow')}`, 'games', 'progress')}</div></div>`;
}
function updateKey() {
  const info = Keys.analyze(key),
    msg = error || result;
  $('#count').textContent = info.count + ' / 20';
  $('#source').textContent = file;
  const el = $('#feedback');
  el.className = msg === 'ok' ? 'success' : 'error';
  el.textContent = messages()[msg] || '';
  if (!activate) {
    $('#analysis').innerHTML =
      `<div class="groups">${Array.from({ length: 5 }, (_, i) => `<code>${esc((info.groups[i] || '').slice(0, 4).padEnd(4, '·'))}</code>`).join('')}</div>
    <div class="metrics">${metric(t('Letras', 'Letters'), info.letters)}${metric(t('Números', 'Digits'), info.numbers)}${metric(t('Com barras', 'With slashes'), info.total)}</div>`;
  }
}
function metric(title, value) {
  return `<div><b>${value}</b><small>${title}</small></div>`;
}
function historyPage() {
  return `<section><div class="line"><h2>${t('Atividade recente', 'Recent activity')}</h2>${btn('erase', t('Limpar histórico', 'Clear history'), 'reset', 'link')}</div>
  <p>${t('Últimos 100 registros neste dispositivo.', 'Last 100 entries on this device.')}</p>
  ${
    state.history
      .map(
        (
          h,
          i,
        ) => `<div class="record"><div><strong class="${h.status === 'ok' ? 'success' : 'error'}">${messages()[h.status]}</strong>
  <small>${new Date(h.date).toLocaleString(document.documentElement.lang)} · ${h.mode}</small>${h.key ? `<code>${esc(h.key)}</code>` : ''}</div>
  ${h.key ? btn('reuse' + i, t('Usar', 'Use'), 'arrow', 'link') : ''}</div>`,
      )
      .join('') || t('Sem registros.', 'No entries.')
  }</section>`;
}
function statistics() {
  const n = state.history.length,
    hits = state.history.filter((h) => h.status === 'ok').length;
  return `<section><h2>${t('Desempenho no histórico', 'History performance')}</h2><div class="metrics">${metric(t('Tentativas', 'Attempts'), n)}${metric(t('Sucessos', 'Successes'), hits)}${metric(t('Aproveitamento', 'Success rate'), n ? Math.round((hits / n) * 100) + '%' : '—')}</div></section>
    <section><h2>${names().games}</h2>${summary()}${levelNames()
      .map((s, i) => {
        const p = state.progress[i];
        return `<div class="record">${s}<small>${p ? `${p.tries} ${t('tentativas', 'attempts')} · ${p.seconds}s · ${p.score} pts` : '—'}</small></div>`;
      })
      .join('')}</section>`;
}
function summary() {
  return `<div class="metrics">${metric(t('Níveis', 'Levels'), finished().length + '/5')}${metric(t('Pontos', 'Points'), points())}${metric(t('Tempo total', 'Total time'), Object.values(state.progress).reduce((a, p) => a + p.seconds, 0) + 's')}</div><progress value="${finished().length}" max="5"></progress>`;
}
function games() {
  if (question < 0)
    return `<section>${summary()}${levelNames()
      .map((name, i) =>
        btn(
          'level' + i,
          `<span>0${i + 1} &nbsp; ${name}</span>${state.progress[i]?.done ? state.progress[i].score + ' pts' + icon('check') : icon('arrow')}`,
          '',
          'sample',
        ),
      )
      .join('')}
  <div class="buttons">${btn('restart', t('Reiniciar exercícios', 'Restart exercises'), 'reset')}</div></section>`;
  const [prompt, puzzle, answers, right, why] = levels(t)[question],
    p = state.progress[question];
  return `<section>${btn('games', t('Todos os níveis', 'All levels'), '', 'link')}<h2>${levelNames()[question]}</h2>
    <p>${prompt}</p><pre>${puzzle}</pre><div class="answers">${answers.map((s, i) => btn('answer' + i, s, '', p.done && i === right ? 'primary' : incorrect === i ? 'bad' : '', p.done ? 'disabled' : '')).join('')}</div>
    <div class="metrics">${metric(t('Tentativas', 'Attempts'), p.tries)}${metric(t('Tempo', 'Time'), `<span id="time">${p.seconds}</span>s`)}${metric(t('Pontos', 'Points'), p.score)}</div>
    ${p.done ? `<p class="success">${t('Correto!', 'Correct!')} ${why}</p>${btn('next', question === 4 ? names().stats : t('Próximo nível', 'Next level'), 'arrow', 'primary')}` : incorrect >= 0 ? `<p class="error">${t('Tente outra vez.', 'Try again.')}</p>` : ''}</section>`;
}
function settings() {
  const pick = (id, label, options) =>
    `<label class="record">${label}<select id="${id}">${Object.entries(options)
      .map(([v, s]) => `<option value="${v}" ${state[id] === v ? 'selected' : ''}>${s}</option>`)
      .join('')}</select></label>`;
  const toggle = (id, label) =>
    `<label class="record">${label}<input type="checkbox" id="${id}" ${state[id] ? 'checked' : ''}></label>`;
  return `<section>${pick('lang', t('Idioma', 'Language'), { pt: 'Português (BR)', en: 'English' })}
  ${pick('theme', t('Tema', 'Theme'), { auto: t('Automático', 'System'), light: t('Claro', 'Light'), dark: t('Escuro', 'Dark') })}
  ${toggle('motion', t('Animações', 'Animations'))}${toggle('sound', t('Efeitos sonoros', 'Sound effects'))}
  </section><section class="stack">${btn('erase', t('Limpar histórico', 'Clear history'), 'reset')}
  ${btn('restart', t('Redefinir progresso', 'Reset progress'), 'reset')}
  ${btn('defaults', t('Restaurar configurações originais', 'Restore defaults'), 'prefs')}
  ${btn('about', names().about + ' · v1.0.0', 'about')}</section>`;
}
function about() {
  return `<section><img width="78" style="border-radius:20px" src="${logo}" alt=""><h2>Key Bulin Sindon ${app} · 1.0.0</h2>
  <p>${t('Simulador educacional gratuito. Somente os quatro exemplos fictícios do KBS são aceitos. A extensão .key aqui identifica o formato próprio do projeto.', 'Free educational simulator. Only the four fictional KBS examples are accepted. The .key extension here identifies this project’s own format.')}</p>
  <h2>Offline</h2><p>${t('A comparação é feita no dispositivo com uma lista local. Funciona sem internet.', 'The device compares the key to a local list without an internet connection.')}</p>
  <h2>${t('Online simulado', 'Online simulation')}</h2><p>${t('Um serviço online poderia verificar o cadastro atual da licença em um servidor. O Activate apenas consulta o indicador de rede do sistema e simula a espera e possíveis falhas. Nenhuma chave ou nome é enviado.', 'An online service could check current license records on a server. Activate only reads the system network indicator and simulates delay and outages. No names or keys are sent.')}</p>
  <h2>${t('Dados e progresso', 'Data and progress')}</h2><p>${t('Preferências, ativação e histórico ficam neste dispositivo. A licença exportada inclui o nome escolhido. Cada nível vale 100 pontos vezes o número do nível. Cada erro reduz a base em 10 até o mínimo de 20.', 'Preferences, activation and history stay on this device. Exported licenses include the chosen name. Each level earns 100 points times its level number. Each error reduces the base by 10 down to 20.')}</p></section>`;
}
function show(html) {
  modal.innerHTML = html;
  if (!modal.open) modal.showModal();
}
function clearFields() {
  error = result = key = file = user = '';
}
function use(k, f = '', u = '') {
  key = k;
  file = f;
  error = result = '';
  if (activate && u) user = u;
  page = 'home';
  render();
  window.scrollTo(0, 0);
  if (!user && activate && innerWidth > 740) $('#username').focus({ preventScroll: true });
}
function log(status) {
  const mode = activate && state.online ? 'Online' : 'Offline';
  if (status === 'ok' && activate) state.active = { key, user, mode };
  state.history.unshift({
    date: Date.now(),
    status,
    mode,
    key: Keys.samples.includes(key) ? key : '',
  });
  state.history.length = Math.min(100, state.history.length);
  result = status;
  save();
  render();
  if (status === 'ok') ring();
}
function run() {
  if (busy) return;
  const status = error || (activate && !user.trim() ? 'name' : Keys.check(key));
  if (status !== 'ok') {
    log(status);
    return;
  }
  busy = true;
  show(
    `<h2>${activate && state.online ? t('Consultando serviço simulado…', 'Checking simulated service…') : t('Verificando exemplo…', 'Checking sample…')}</h2><progress></progress>`,
  );
  setTimeout(
    () => {
      busy = false;
      modal.close();
      log(activate && state.online && !available() ? 'down' : 'ok');
    },
    state.online ? 1050 : 360,
  );
}
function imported(name, text) {
  try {
    const d = Keys.decode(name, text);
    use(d.key, name, d.user);
  } catch {
    key = '';
    file = String(name || '').slice(0, 256);
    error = 'file';
    result = '';
    render();
  }
}
window.kbsImport = imported;
window.kbsNotice = (s) => notify(messages()[s] || messages().file);
$('#file').onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  e.target.value = '';
  try {
    imported(f.name, f.size > 8192 ? '' : await f.text());
  } catch {
    imported(f.name, '');
  }
};
async function exportKey() {
  const a = activate ? state.active : { key, user: '' };
  if (!a || (!activate && error) || Keys.check(a.key) !== 'ok') {
    notify(messages()[error || Keys.check(key)]);
    return;
  }
  const text = Keys.encode(a.key, a.user);
  const name = activate ? 'KBS-Activate.key' : 'Demo0' + (1 + Keys.samples.indexOf(a.key)) + '.key';
  try {
    if (window.KBS) return KBS.save(name, text);
    if (window.chrome?.webview) return chrome.webview.postMessage('save\n' + name + '\n' + text);
    if (window.showSaveFilePicker) {
      const h = await showSaveFilePicker({ suggestedName: name });
      const w = await h.createWritable();
      await w.write(text);
      await w.close();
      notify(messages().saved);
    } else {
      const link = document.createElement('a');
      link.download = name;
      link.href = URL.createObjectURL(new Blob([text], { type: 'application/octet-stream' }));
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    }
  } catch (e) {
    if (e.name !== 'AbortError') notify(messages().write);
  }
}
async function copyKey() {
  if (error || Keys.check(key) !== 'ok') {
    notify(messages()[error || Keys.check(key)]);
    return;
  }
  try {
    if (window.KBS) return KBS.copy(key);
    if (navigator.clipboard) await navigator.clipboard.writeText(key);
    else {
      $('#key').select();
      if (!document.execCommand('copy')) throw Error();
    }
    notify(messages().copied);
  } catch {
    $('#key').select();
    notify(messages().copyFail);
  }
}
function syncTime() {
  if (question < 0 || document.hidden) return;
  const p = state.progress[question];
  if (!p || p.done) return;
  const delta = Math.floor((performance.now() - start) / 1000);
  if (delta > 0) {
    p.seconds += delta;
    start += delta * 1000;
    save();
    if ($('#time')) $('#time').textContent = p.seconds;
  }
}
setInterval(syncTime, 500);
document.addEventListener('visibilitychange', () => {
  start = performance.now();
});
function openLevel(i) {
  question = i;
  incorrect = -1;
  start = performance.now();
  state.progress[i] ??= { seconds: 0, tries: 0, done: false, score: 0 };
  render();
  scrollTo(0, 0);
}
const resets = {
  erase: () => (state.history = []),
  restart: () => {
    state.progress = {};
    question = -1;
  },
  defaults: () => Object.assign(state, defaults),
  deactivate: () => {
    state.active = null;
    clearFields();
  },
};
function action(a, label) {
  if (busy) return;
  if (modal.open) modal.close();
  if (a === 'close') return;
  if (a === 'more')
    return show(
      `<nav>${nav(['stats', 'prefs', 'about'])}${btn('close', t('Fechar', 'Close'), 'close')}</nav>`,
    );
  if (a in names()) {
    syncTime();
    question = -1;
    page = a;
    render();
    scrollTo(0, 0);
    return;
  }
  if (a in resets)
    return show(
      `<h2>${esc(label)}?</h2><div class="buttons">${btn('close', t('Cancelar', 'Cancel'))}${btn('yes-' + a, t('Confirmar', 'Confirm'), 'check', 'primary')}</div>`,
    );
  if (a.startsWith('yes-')) {
    resets[a.slice(4)]();
    save();
    render();
    notify(t('Alteração salva.', 'Change saved.'));
    return;
  }
  if (a.startsWith('sample')) return use(Keys.samples[+a.slice(6)]);
  if (a.startsWith('reuse')) return use(state.history[+a.slice(5)].key);
  if (a.startsWith('level')) return openLevel(+a.slice(5));
  if (a === 'next') return question === 4 ? action('stats') : openLevel(question + 1);
  if (a.startsWith('answer')) {
    syncTime();
    const p = state.progress[question];
    if (p.done) return;
    p.tries++;
    if (+a.slice(6) === levels(t)[question][3]) {
      p.done = true;
      p.score = Keys.score(p.tries, question);
      ring();
    } else incorrect = +a.slice(6);
    save();
    render();
    return;
  }
  if (a === 'load') return window.KBS ? KBS.open() : $('#file').click();
  if (a === 'export') return exportKey();
  if (a === 'copy') return copyKey();
  if (a === 'run') return run();
  if (a === 'clear') clearFields();
  if (a === 'down') state.down = !state.down;
  if (['Offline', 'Online'].includes(a)) state.online = a === 'Online';
  result = '';
  save();
  render();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-a]');
  if (b && !b.disabled) action(b.dataset.a, b.textContent);
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (['theme', 'lang', 'motion', 'sound'].includes(el.id)) {
    state[el.id] = el.type === 'checkbox' ? el.checked : el.value;
    save();
    render();
    if (el.id === 'sound') ring();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && ['username', 'key'].includes(e.target.id)) run();
  if (e.key === 'Escape' && !modal.open && page !== 'home')
    action(question >= 0 ? 'games' : 'home');
});
modal.oncancel = (e) => {
  if (busy) e.preventDefault();
};
window.kbsBack = () => {
  if (modal.open) {
    if (!busy) modal.close();
    return true;
  }
  if (page === 'home') return false;
  action(question >= 0 ? 'games' : 'home');
  return true;
};
document.addEventListener('paste', (e) => {
  if (e.target.id !== 'key') return;
  const s = e.clipboardData.getData('text/plain');
  if (/[\r\n]/.test(s)) {
    e.preventDefault();
    error = 'chars';
    result = '';
    updateKey();
  }
});
document.addEventListener('beforeinput', (e) => {
  const el = e.target;
  if (el.id !== 'key' || el.selectionStart !== el.selectionEnd) return;
  const pos = el.selectionStart;
  if (e.inputType === 'deleteContentBackward' && key[pos - 1] === '/')
    el.setSelectionRange(pos - 2, pos);
  if (e.inputType === 'deleteContentForward' && key[pos] === '/')
    el.setSelectionRange(pos, pos + 2);
});
document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'username') {
    user = el.value;
    result = '';
    updateKey();
    return;
  }
  if (el.id !== 'key') return;
  let s = el.value;
  file = result = error = '';
  const pos = Keys.raw(s.slice(0, el.selectionStart)).length;
  const bulk = (e.data?.length || 0) > 1 || e.inputType === 'insertFromPaste' || !e.inputType;
  if (
    e.data === '/' &&
    s === key + '/' &&
    Keys.raw(key).length % 4 === 0 &&
    key.length > 0 &&
    key.length < 24
  ) {
    el.value = key;
    updateKey();
    return;
  }
  if (/[^0-9a-zA-Z/]/.test(s)) error = 'chars';
  else if (Keys.raw(s).length > 20) error = 'long';
  else if (s.includes('/') && (bulk || e.data === '/') && s !== Keys.format(Keys.raw(s)))
    error = 'bars';
  if (!error) {
    key = Keys.format(Keys.raw(s).toUpperCase());
    el.value = key;
    const caret = pos + Math.floor(Math.max(0, pos - 1) / 4);
    el.setSelectionRange(caret, caret);
  } else if (activate) {
    el.value = key;
  } else {
    key = s.slice(0, 64);
    el.value = key;
  }
  updateKey();
});
for (const name of ['online', 'offline'])
  window.addEventListener(name, () => {
    if (page === 'home' && state.online) {
      result = '';
      render();
    }
  });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (state.theme === 'auto') render();
});
window.kbsRefresh = () => {
  if (state.theme === 'auto' || (page === 'home' && state.online)) render();
};
window.kbsNetwork = () => {
  if (page === 'home' && state.online && !busy) {
    result = '';
    render();
  }
};
render();
setTimeout(() => $('#splash').remove(), state.motion ? 550 : 0);
if (storageError) notify(t('Armazenamento indisponível.', 'Storage unavailable.'));
