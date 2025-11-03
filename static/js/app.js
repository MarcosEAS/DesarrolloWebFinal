const state = {
  all: [],
  page: 1,
  size: 10,
};

const el = (id) => document.getElementById(id);

function qs(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function toNumberOrString(v) {
  if (v === null || v === undefined) return '';
  const n = Number(v);
  return Number.isFinite(n) ? n : String(v);
}

// Helpers de buenas prácticas para validar respuestas
async function okJson(res) {
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
async function okText(res) {
  const t = await res.text();
  if (!res.ok) throw new Error(t || 'Error');
  return t;
}

function pretty(objOrText) {
  try {
    const obj = typeof objOrText === 'string' ? JSON.parse(objOrText) : objOrText;
    return JSON.stringify(obj, null, 2);
  } catch (e) {
    return String(objOrText ?? '');
  }
}

function render() {
  const start = (state.page - 1) * state.size;
  const end = start + state.size;
  const slice = state.all.slice(start, end);

  const tbody = el('tableBody');
  tbody.innerHTML = slice.map(row => {
    const { cve_plan, grado, clave, materia, horas_prac, horas_teo, creditos } = row;
    return `<tr>
      <td>${toNumberOrString(cve_plan)}</td>
      <td>${grado ?? ''}</td>
      <td>${toNumberOrString(clave)}</td>
      <td>${materia ?? ''}</td>
      <td>${toNumberOrString(horas_prac)}</td>
      <td>${toNumberOrString(horas_teo)}</td>
      <td>${toNumberOrString(creditos)}</td>
    </tr>`;
  }).join('');

  el('totalCount').textContent = state.all.length;
  const totalPages = Math.max(1, Math.ceil(state.all.length / state.size));
  el('pageInfo').textContent = `${state.page}/${totalPages}`;

  const pages = el('pageButtons');
  pages.innerHTML = '';
  function addBtn(label, page, active=false) {
    const b = document.createElement('button');
    b.className = 'pill' + (active ? ' active' : '');
    b.textContent = label;
    b.addEventListener('click', () => { state.page = page; render(); });
    pages.appendChild(b);
  }
  addBtn('«', 1);
  addBtn('‹', Math.max(1, state.page-1));
  const win = 3;
  const total = totalPages;
  const from = Math.max(1, state.page - win);
  const to = Math.min(total, state.page + win);
  for (let p = from; p <= to; p++) addBtn(String(p), p, p === state.page);
  addBtn('›', Math.min(total, state.page+1));
  addBtn('»', total);
}

async function api(action, payload) {
  const opts = { headers: { 'Content-Type': 'application/json' } };
  const API_BASE = '/api';
  if (action === 'list') {
    return fetch(`${API_BASE}/list`).then(okJson);
  }
  if (action === 'search') {
    const params = new URLSearchParams(payload);
    return fetch(`${API_BASE}/search?${params.toString()}`).then(okText);
  }
  // create/update/delete usan POST JSON
  opts.method = 'POST';
  opts.body = JSON.stringify(payload || {});
  return fetch(`${API_BASE}/${action}`, opts).then(okText);
}

async function load() {
  try {
    const data = await api('list');
    state.all = Array.isArray(data?.body) ? data.body : (Array.isArray(data) ? data : []);
    state.page = 1;
    render();
  } catch (e) {
    console.error(e);
    alert('Error al cargar el listado. Asegúrese de ejecutar el servidor Python (Flask) app.py.');
  }
}

// Event handlers
function bindEvents() {
  el('pageSize').addEventListener('change', (e) => {
    state.size = Number(e.target.value) || 10;
    state.page = 1;
    render();
  });

  el('btnRefresh').addEventListener('click', load);

  el('btnSearch').addEventListener('click', async () => {
    const cve_plan = el('searchPlan').value.trim();
    const clave = el('searchClave').value.trim();
    if (!cve_plan || !clave) { el('searchResult').textContent = 'Proporcione Plan y Clave.'; return; }
    el('searchResult').textContent = 'Buscando...';
    const res = await api('search', { cve_plan, clave });
    el('searchResult').textContent = pretty(res);
  });

  el('btnClearSearch').addEventListener('click', () => {
    el('searchPlan').value = '';
    el('searchClave').value = '';
    el('searchResult').textContent = '';
  });

  el('formCreate').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    el('createMsg').textContent = 'Enviando...';
    const payload = qs(ev.target);
    const res = await api('create', payload);
    el('createMsg').textContent = res || '';
    load();
    ev.target.reset();
  });

  el('formUpdate').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    el('updateMsg').textContent = 'Enviando...';
    const payload = qs(ev.target);
    const res = await api('update', payload);
    el('updateMsg').textContent = res || '';
    load();
  });

  el('formDelete').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    el('deleteMsg').textContent = 'Enviando...';
    const payload = qs(ev.target);
    const res = await api('delete', payload);
    el('deleteMsg').textContent = res || '';
    load();
    ev.target.reset();
  });
}

// Init
window.addEventListener('DOMContentLoaded', () => {
  bindEvents();
  load();
});
