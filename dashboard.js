'use strict';

// ──────────────────────────────────────────
// CONSTANTS
// ──────────────────────────────────────────

const STORAGE_KEY = 'findash_v1';

const CATEGORIES = {
  'Alimentação':  { color: '#FF6B6B', icon: '🍽️', kw: ['mercado', 'supermercado', 'ifood', 'rappi', 'restaurante', 'lanchonete', 'padaria', 'pizzaria', 'hamburger', 'sushi', 'açougue', 'hortifruti', 'delivery', 'mc donalds', 'mcdonald', 'subway', "bob's", 'bobs', 'giraffas', 'burger', 'food', 'churrasco', 'rotisserie', 'sorveteria', 'cafeteria', 'café', 'cafe '] },
  'Transporte':   { color: '#4ECDC4', icon: '🚗', kw: ['uber', '99app', '99 ', 'taxi', 'cabify', 'posto ', 'gasolina', 'combustivel', 'combustível', 'estacionamento', 'metro', 'ônibus', 'onibus', 'brt', 'trem', 'sem parar', 'pedagio', 'pedágio', 'autopass', 'shell ', 'ipiranga', 'br petro', 'ale '] },
  'Saúde':        { color: '#45B7D1', icon: '🏥', kw: ['farmacia', 'farmácia', 'drogaria', 'hospital', 'clinica', 'clínica', 'medico', 'médico', 'consulta', 'exame', 'dentista', 'laboratorio', 'laboratório', 'ultrafarma', 'droga raia', 'drogasil', 'pacheco', 'pague menos', 'academia', 'pilates', 'fisio'] },
  'Lazer':        { color: '#96CEB4', icon: '🎬', kw: ['cinema', 'teatro', 'show', 'spotify', 'netflix', 'disney', 'hbo', 'paramount', 'deezer', 'apple music', 'youtube premium', 'ingresso', 'balada', 'jogo', 'steam', 'xbox', 'playstation', 'amazon prime', 'globoplay', 'star+', 'crunchyroll'] },
  'Moradia':      { color: '#FFEAA7', icon: '🏠', kw: ['aluguel', 'condominio', 'condomínio', 'energia eletrica', 'enel', 'cemig', 'copel', 'sabesp', 'internet', 'vivo ', 'claro ', 'tim ', 'oi ', 'net ', 'sky ', 'seguro ', 'iptu', 'agua ', 'água ', 'gas ', 'gás ', 'comgas'] },
  'Vestuário':    { color: '#DDA0DD', icon: '👗', kw: ['roupa', 'calcado', 'calçado', 'sapato', 'tenis', 'tênis', 'renner', 'c&a', 'zara', 'h&m', 'hm ', 'riachuelo', 'marisa', 'shein', 'dafiti', 'nike', 'adidas', 'puma', 'arezzo', 'lupo', 'amaro'] },
  'Educação':     { color: '#F0A500', icon: '📚', kw: ['escola', 'faculdade', 'universidade', 'curso', 'livraria', 'livro', 'udemy', 'coursera', 'alura', 'duolingo', 'material escolar', 'estácio', 'anhanguera', 'descomplica', 'cultura '] },
  'Assinaturas':  { color: '#A29BFE', icon: '📱', kw: ['assinatura', 'mensalidade', 'plano '] },
  'Outros':       { color: '#B2BEC3', icon: '📦', kw: [] },
};

const DEFAULT_BUDGETS = {
  'Alimentação': 800,
  'Transporte': 400,
  'Saúde': 300,
  'Lazer': 500,
  'Moradia': 2000,
  'Vestuário': 300,
  'Educação': 400,
  'Assinaturas': 150,
  'Outros': 200,
};

const MONTHS = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

// ──────────────────────────────────────────
// STATE
// ──────────────────────────────────────────

const now = new Date();
let state = {
  transactions: [],
  budgets: { ...DEFAULT_BUDGETS },
  month: now.getMonth(),
  year: now.getFullYear(),
  editingId: null,
  filterCat: 'all',
  search: '',
  pendingImport: [],
};

let chart = null;
let importFormat = 'auto';
let loadedFile = null;

// ──────────────────────────────────────────
// STORAGE
// ──────────────────────────────────────────

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    transactions: state.transactions,
    budgets: state.budgets,
  }));
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      state.transactions = d.transactions || [];
      state.budgets = { ...DEFAULT_BUDGETS, ...(d.budgets || {}) };
    } else {
      state.transactions = demoTransactions();
      saveData();
    }
  } catch {
    state.transactions = demoTransactions();
  }
}

function demoTransactions() {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return [
    { id: uid(), date: `${y}-${m}-02`, desc: 'Supermercado Extra', category: 'Alimentação', amount: 245.80, note: '' },
    { id: uid(), date: `${y}-${m}-03`, desc: 'Uber — Casa/Trabalho', category: 'Transporte', amount: 18.50, note: '' },
    { id: uid(), date: `${y}-${m}-05`, desc: 'iFood — Jantar Família', category: 'Alimentação', amount: 52.90, note: '' },
    { id: uid(), date: `${y}-${m}-08`, desc: 'Netflix', category: 'Lazer', amount: 39.90, note: '' },
    { id: uid(), date: `${y}-${m}-10`, desc: 'Farmácia Drogasil', category: 'Saúde', amount: 89.30, note: 'Medicamentos' },
    { id: uid(), date: `${y}-${m}-12`, desc: 'Uber — Academia', category: 'Transporte', amount: 22.00, note: '' },
    { id: uid(), date: `${y}-${m}-14`, desc: 'Restaurante Sushi Leblon', category: 'Alimentação', amount: 78.00, note: '' },
    { id: uid(), date: `${y}-${m}-15`, desc: 'Spotify Premium', category: 'Assinaturas', amount: 21.90, note: '' },
    { id: uid(), date: `${y}-${m}-18`, desc: 'Posto Ipiranga', category: 'Transporte', amount: 180.00, note: 'Abastecimento' },
    { id: uid(), date: `${y}-${m}-20`, desc: 'Riachuelo', category: 'Vestuário', amount: 159.90, note: '' },
    { id: uid(), date: `${y}-${m}-22`, desc: 'Udemy — Curso de React', category: 'Educação', amount: 27.90, note: '' },
    { id: uid(), date: `${y}-${m}-23`, desc: 'Condomínio', category: 'Moradia', amount: 650.00, note: '' },
    { id: uid(), date: `${y}-${m}-25`, desc: 'Padaria Pão de Mel', category: 'Alimentação', amount: 34.50, note: '' },
    { id: uid(), date: `${y}-${m}-26`, desc: 'Disney+', category: 'Lazer', amount: 27.90, note: '' },
  ];
}

// ──────────────────────────────────────────
// UTILITIES
// ──────────────────────────────────────────

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function fmt(n) {
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function fmtDate(s) {
  const [y, m, d] = s.split('-');
  return `${d}/${m}/${y}`;
}

function parseDate(str) {
  str = (str || '').trim().replace(/['"]/g, '');
  if (!str) return null;
  // ISO: YYYY-MM-DD or YYYY-MM-DDThh:mm:ss
  let m = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  // BR: DD/MM/YYYY or DD/MM/YY
  m = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (m) {
    const y = m[3].length === 2 ? `20${m[3]}` : m[3];
    return `${y}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
  }
  // BR with dash: DD-MM-YYYY
  m = str.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
  return null;
}

function parseAmount(str) {
  if (str == null) return NaN;
  str = str.toString().trim().replace(/['"]/g, '').replace(/\s/g, '');
  if (!str) return NaN;
  str = str.replace(/R\$/g, '').trim();
  const neg = str.startsWith('-') || (str.startsWith('(') && str.endsWith(')'));
  str = str.replace(/^-/, '').replace(/^\(/, '').replace(/\)$/, '').trim();
  // BR: 1.234,56  → thousands dot, decimal comma
  if (/^\d{1,3}(\.\d{3})*(,\d+)?$/.test(str)) {
    str = str.replace(/\./g, '').replace(',', '.');
  // EN: 1,234.56
  } else if (/^\d{1,3}(,\d{3})*(\.\d+)?$/.test(str)) {
    str = str.replace(/,/g, '');
  // Simple comma decimal: 45,90
  } else if (/^\d+,\d{1,2}$/.test(str)) {
    str = str.replace(',', '.');
  } else {
    str = str.replace(',', '.');
  }
  const val = parseFloat(str);
  return neg ? -val : val;
}

// ──────────────────────────────────────────
// CATEGORIZATION
// ──────────────────────────────────────────

function categorize(desc) {
  const lower = (' ' + desc + ' ').toLowerCase();
  for (const [cat, { kw }] of Object.entries(CATEGORIES)) {
    if (cat === 'Outros') continue;
    if (kw.some(k => lower.includes(k))) return cat;
  }
  return 'Outros';
}

// ──────────────────────────────────────────
// DATA QUERIES
// ──────────────────────────────────────────

function filteredTxs() {
  return state.transactions
    .filter(tx => {
      const d = new Date(tx.date + 'T12:00:00');
      if (d.getMonth() !== state.month || d.getFullYear() !== state.year) return false;
      if (state.filterCat !== 'all' && tx.category !== state.filterCat) return false;
      if (state.search) {
        const q = state.search.toLowerCase();
        if (!tx.desc.toLowerCase().includes(q) && !tx.category.toLowerCase().includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

function getStats() {
  const txs = filteredTxs();
  const spent = txs.reduce((s, t) => s + t.amount, 0);
  const budget = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const remaining = budget - spent;
  const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
  return { spent, budget, remaining, pct, count: txs.length };
}

function byCategory() {
  const map = {};
  for (const tx of filteredTxs()) {
    map[tx.category] = (map[tx.category] || 0) + tx.amount;
  }
  return map;
}

// ──────────────────────────────────────────
// RENDERING
// ──────────────────────────────────────────

function render() {
  renderPeriod();
  renderCards();
  renderBudgetBars();
  renderChart();
  renderTransactions();
}

function renderPeriod() {
  document.getElementById('periodLabel').textContent = `${MONTHS[state.month]} ${state.year}`;
}

function renderCards() {
  const { spent, budget, remaining, pct, count } = getStats();

  document.getElementById('totalSpent').textContent = fmt(spent);
  document.getElementById('spentSub').textContent = `${count} transaç${count === 1 ? 'ão' : 'ões'}`;
  document.getElementById('totalBudget').textContent = fmt(budget);

  const remEl = document.getElementById('totalRemaining');
  remEl.textContent = fmt(Math.abs(remaining));
  remEl.style.color = remaining < 0 ? 'var(--danger)' : '';
  document.getElementById('remainingSub').textContent = remaining < 0 ? '⚠️ acima do limite' : 'disponível';

  const pctEl = document.getElementById('economyPct');
  pctEl.textContent = `${pct}%`;
  pctEl.style.color = pct >= 100 ? 'var(--danger)' : pct >= 80 ? 'var(--warning)' : '';
  document.getElementById('economySub').textContent =
    pct >= 100 ? '🔴 limite ultrapassado' :
    pct >= 80  ? '🟡 atenção ao limite' :
                 'do orçamento utilizado';
}

function renderBudgetBars() {
  const catSpent = byCategory();
  document.getElementById('budgetList').innerHTML = Object.entries(state.budgets).map(([cat, budget]) => {
    const spent = catSpent[cat] || 0;
    const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
    const over = spent > budget;
    const { color, icon } = CATEGORIES[cat] || CATEGORIES['Outros'];
    return `
      <div class="budget-item">
        <div class="budget-item-head">
          <span class="budget-cat-name"><span>${icon}</span>${cat}</span>
          <span class="budget-nums ${over ? 'over' : ''}">${fmt(spent)}<span class="of"> / ${fmt(budget)}</span></span>
        </div>
        <div class="bar-bg">
          <div class="bar-fill ${over ? 'over' : ''}" style="width:${pct}%; background:${color}"></div>
        </div>
      </div>`;
  }).join('');
}

function renderChart() {
  const catSpent = byCategory();
  const cats = Object.keys(catSpent).filter(c => catSpent[c] > 0);
  const canvas = document.getElementById('donutChart');
  const legend = document.getElementById('chartLegend');

  if (chart) { chart.destroy(); chart = null; }

  if (cats.length === 0) {
    canvas.style.display = 'none';
    legend.innerHTML = '<p class="empty-chart">Sem transações neste período</p>';
    return;
  }

  canvas.style.display = '';
  const values = cats.map(c => catSpent[c]);
  const colors = cats.map(c => (CATEGORIES[c] || CATEGORIES['Outros']).color);
  const total = values.reduce((s, v) => s + v, 0);

  chart = new Chart(canvas.getContext('2d'), {
    type: 'doughnut',
    data: { labels: cats, datasets: [{ data: values, backgroundColor: colors, borderWidth: 2, borderColor: '#fff', hoverOffset: 6 }] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${fmt(ctx.raw)}` } },
      },
      cutout: '68%',
    },
  });

  legend.innerHTML = cats.map((c, i) => `
    <div class="legend-item">
      <span class="legend-dot" style="background:${colors[i]}"></span>
      <span class="legend-label">${(CATEGORIES[c] || CATEGORIES['Outros']).icon} ${c}</span>
      <span class="legend-pct">${Math.round(values[i] / total * 100)}%</span>
    </div>`).join('');
}

function renderTransactions() {
  const txs = filteredTxs();
  const tbody = document.getElementById('txBody');
  const empty = document.getElementById('emptyState');

  if (txs.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = 'flex';
    return;
  }
  empty.style.display = 'none';

  const total = txs.reduce((s, t) => s + t.amount, 0);
  tbody.innerHTML = txs.map(tx => {
    const cat = CATEGORIES[tx.category] || CATEGORIES['Outros'];
    return `
      <tr>
        <td class="td-date">${fmtDate(tx.date)}</td>
        <td><div class="td-desc"><span>${escHtml(tx.desc)}</span>${tx.note ? `<span class="tx-note-text">${escHtml(tx.note)}</span>` : ''}</div></td>
        <td><span class="cat-badge" style="background:${cat.color}22;color:${cat.color};border:1px solid ${cat.color}44">${cat.icon} ${tx.category}</span></td>
        <td class="td-amount">${fmt(tx.amount)}</td>
        <td class="td-actions">
          <button class="action-btn" onclick="editTx('${tx.id}')" title="Editar">✏️</button>
          <button class="action-btn del" onclick="deleteTx('${tx.id}')" title="Excluir">🗑️</button>
        </td>
      </tr>`;
  }).join('') +
  (txs.length > 1
    ? `<tr class="total-row"><td colspan="2"></td><td><strong>Total</strong></td><td class="td-amount">${fmt(total)}</td><td></td></tr>`
    : '');
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function setupCategorySelects() {
  const cats = Object.keys(CATEGORIES);
  const filterSel = document.getElementById('filterCategory');
  filterSel.innerHTML = `<option value="all">Todas as categorias</option>` +
    cats.map(c => `<option value="${c}">${CATEGORIES[c].icon} ${c}</option>`).join('');
  filterSel.value = state.filterCat;

  document.getElementById('txCategory').innerHTML =
    cats.map(c => `<option value="${c}">${CATEGORIES[c].icon} ${c}</option>`).join('');
}

// ──────────────────────────────────────────
// TRANSACTION MODAL
// ──────────────────────────────────────────

function openAddModal() {
  state.editingId = null;
  document.getElementById('txModalTitle').textContent = 'Adicionar Gasto';
  document.getElementById('txForm').reset();
  document.getElementById('txDate').value = new Date().toISOString().slice(0, 10);
  document.getElementById('txCategory').value = 'Alimentação';
  openModal('txModal');
}

window.editTx = function (id) {
  const tx = state.transactions.find(t => t.id === id);
  if (!tx) return;
  state.editingId = id;
  document.getElementById('txModalTitle').textContent = 'Editar Gasto';
  document.getElementById('txDate').value = tx.date;
  document.getElementById('txDesc').value = tx.desc;
  document.getElementById('txCategory').value = tx.category;
  document.getElementById('txAmount').value = tx.amount;
  document.getElementById('txNote').value = tx.note || '';
  openModal('txModal');
};

function saveTx() {
  const date = document.getElementById('txDate').value;
  const desc = document.getElementById('txDesc').value.trim();
  const category = document.getElementById('txCategory').value;
  const amount = parseFloat(document.getElementById('txAmount').value);
  const note = document.getElementById('txNote').value.trim();

  if (!date || !desc || isNaN(amount) || amount <= 0) {
    alert('Preencha todos os campos obrigatórios com valores válidos.');
    return;
  }

  if (state.editingId) {
    const idx = state.transactions.findIndex(t => t.id === state.editingId);
    if (idx !== -1) state.transactions[idx] = { id: state.editingId, date, desc, category, amount, note };
  } else {
    state.transactions.push({ id: uid(), date, desc, category, amount, note });
  }
  saveData();
  closeModal('txModal');
  render();
}

window.deleteTx = function (id) {
  if (!confirm('Excluir esta transação? Esta ação não pode ser desfeita.')) return;
  state.transactions = state.transactions.filter(t => t.id !== id);
  saveData();
  render();
};

// ──────────────────────────────────────────
// CSV IMPORT
// ──────────────────────────────────────────

function detectSep(line) {
  const sc = (line.match(/;/g) || []).length;
  const cc = (line.match(/,/g) || []).length;
  const tc = (line.match(/\t/g) || []).length;
  if (tc >= sc && tc >= cc) return '\t';
  if (sc >= cc) return ';';
  return ',';
}

function splitCSVLine(line, sep) {
  const cols = [];
  let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
      else inQ = !inQ;
    } else if (ch === sep && !inQ) {
      cols.push(cur.trim()); cur = '';
    } else { cur += ch; }
  }
  cols.push(cur.trim());
  return cols;
}

function parseCSV(text, format) {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  if (lines.length < 2) return [];

  // Skip OFX/header junk lines before CSV
  let startLine = 0;
  for (let i = 0; i < Math.min(lines.length, 20); i++) {
    if (lines[i].includes(',') || lines[i].includes(';') || lines[i].includes('\t')) {
      startLine = i;
      break;
    }
  }

  const sep = detectSep(lines[startLine]);
  const rawHeaders = splitCSVLine(lines[startLine], sep);
  const headers = rawHeaders.map(h => h.toLowerCase().replace(/['"]/g, '').trim());

  let dateCol = -1, descCol = -1, amtCol = -1;

  const find = (terms) => headers.findIndex(h => terms.some(t => h.includes(t)));

  if (format === 'nubank') {
    dateCol = find(['data']); descCol = find(['descrição','descricao','descrição']); amtCol = find(['valor']);
  } else if (format === 'itau') {
    dateCol = find(['data']); descCol = find(['histórico','historico','descri']); amtCol = find(['valor','débito','credito']);
  } else if (format === 'bradesco') {
    dateCol = find(['data']); descCol = find(['hist','descri','lançamento']); amtCol = find(['valor','débito']);
  } else if (format === 'bb') {
    dateCol = find(['data']); descCol = find(['descrição','histórico','memo']); amtCol = find(['valor','débito']);
  } else {
    // auto / generic
    dateCol = find(['data','date','dt ','dt\t']);
    descCol = find(['descrição','descricao','histórico','historico','memo','description','details','lançamento','lancamento','complement']);
    amtCol  = find(['valor','amount','value','débito','debito','crédito','credito']);
    if (dateCol === -1) dateCol = 0;
    if (descCol === -1) descCol = dateCol === 0 ? 1 : 0;
    if (amtCol === -1) amtCol = 2;
  }

  const results = [];
  for (let i = startLine + 1; i < lines.length; i++) {
    const cols = splitCSVLine(lines[i], sep);
    if (cols.length < 2) continue;

    const dateRaw = (cols[dateCol] || '').replace(/['"]/g, '').trim();
    const descRaw = (cols[descCol] || '').replace(/['"]/g, '').trim();
    const amtRaw  = (cols[amtCol]  || '').replace(/['"]/g, '').trim();

    const date = parseDate(dateRaw);
    if (!date) continue;
    if (!descRaw) continue;

    let amount = parseAmount(amtRaw);
    if (isNaN(amount)) continue;
    amount = Math.abs(amount);
    if (amount === 0) continue;

    results.push({ id: uid(), date, desc: descRaw, category: categorize(descRaw), amount, note: '' });
  }
  return results;
}

function handleFile(file) {
  loadedFile = file;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const txs = parseCSV(e.target.result, importFormat);
      state.pendingImport = txs;
      renderImportPreview(txs);
    } catch {
      renderImportPreview([]);
    }
  };
  reader.readAsText(file, 'UTF-8');
}

function renderImportPreview(txs) {
  const preview = document.getElementById('importPreview');
  const confirmBtn = document.getElementById('importConfirm');
  const msg = document.getElementById('previewMsg');

  document.getElementById('previewCount').textContent = txs.length;
  preview.style.display = 'block';

  if (txs.length === 0) {
    msg.textContent = 'Nenhuma transação encontrada. Tente outro formato.';
    document.getElementById('previewBody').innerHTML = `<tr><td colspan="4" class="text-center" style="padding:16px">—</td></tr>`;
    confirmBtn.disabled = true;
    return;
  }

  msg.textContent = '';
  confirmBtn.disabled = false;
  const LIMIT = 25;
  document.getElementById('previewBody').innerHTML =
    txs.slice(0, LIMIT).map(tx => {
      const cat = CATEGORIES[tx.category] || CATEGORIES['Outros'];
      return `<tr>
        <td class="td-date">${fmtDate(tx.date)}</td>
        <td>${escHtml(tx.desc)}</td>
        <td><span class="cat-badge" style="background:${cat.color}22;color:${cat.color};border:1px solid ${cat.color}44">${cat.icon} ${tx.category}</span></td>
        <td class="text-right">${fmt(tx.amount)}</td>
      </tr>`;
    }).join('') +
    (txs.length > LIMIT ? `<tr><td colspan="4" class="text-center" style="padding:8px">... e mais ${txs.length - LIMIT} transações</td></tr>` : '');
}

function confirmImport() {
  if (!state.pendingImport.length) return;
  state.transactions.push(...state.pendingImport);
  state.pendingImport = [];
  saveData();
  closeModal('importModal');
  render();
}

// ──────────────────────────────────────────
// BUDGET MODAL
// ──────────────────────────────────────────

function openBudgetModal() {
  document.getElementById('budgetFormBody').innerHTML =
    Object.entries(state.budgets).map(([cat, val]) => {
      const { icon } = CATEGORIES[cat] || CATEGORIES['Outros'];
      return `
        <div class="budget-form-row">
          <span class="budget-form-label"><span>${icon}</span>${cat}</span>
          <div class="budget-input-group">
            <span class="currency-pre">R$</span>
            <input class="budget-val-input" type="number" data-cat="${cat}" value="${val}" min="0" step="10" />
          </div>
        </div>`;
    }).join('');
  openModal('budgetModal');
}

function saveBudgets() {
  document.querySelectorAll('.budget-val-input').forEach(inp => {
    const v = parseFloat(inp.value);
    if (!isNaN(v) && v >= 0) state.budgets[inp.dataset.cat] = v;
  });
  saveData();
  closeModal('budgetModal');
  render();
}

// ──────────────────────────────────────────
// MODAL HELPERS
// ──────────────────────────────────────────

function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  if (id === 'txModal') state.editingId = null;
  if (id === 'importModal') {
    state.pendingImport = [];
    loadedFile = null;
    document.getElementById('importPreview').style.display = 'none';
    document.getElementById('importConfirm').disabled = true;
    document.getElementById('fileInput').value = '';
  }
}

// ──────────────────────────────────────────
// INIT + EVENT LISTENERS
// ──────────────────────────────────────────

function init() {
  loadData();
  setupCategorySelects();
  render();

  // Period navigation
  document.getElementById('prevMonth').addEventListener('click', () => {
    state.month--;
    if (state.month < 0) { state.month = 11; state.year--; }
    render();
  });
  document.getElementById('nextMonth').addEventListener('click', () => {
    state.month++;
    if (state.month > 11) { state.month = 0; state.year++; }
    render();
  });

  // Header buttons
  document.getElementById('btnAdd').addEventListener('click', openAddModal);
  document.getElementById('btnImport').addEventListener('click', () => openModal('importModal'));
  document.getElementById('btnBudget').addEventListener('click', openBudgetModal);

  // Transaction modal
  document.getElementById('txModalClose').addEventListener('click', () => closeModal('txModal'));
  document.getElementById('txCancel').addEventListener('click', () => closeModal('txModal'));
  document.getElementById('txSave').addEventListener('click', saveTx);
  document.getElementById('txDesc').addEventListener('input', e => {
    const cat = categorize(e.target.value);
    document.getElementById('txCategory').value = cat;
  });

  // Import modal
  document.getElementById('importClose').addEventListener('click', () => closeModal('importModal'));
  document.getElementById('importCancel').addEventListener('click', () => closeModal('importModal'));
  document.getElementById('importConfirm').addEventListener('click', confirmImport);

  document.getElementById('fileInput').addEventListener('change', e => {
    if (e.target.files[0]) handleFile(e.target.files[0]);
  });

  // Drag & drop
  const dz = document.getElementById('dropZone');
  dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('dragging'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('dragging'));
  dz.addEventListener('drop', e => {
    e.preventDefault();
    dz.classList.remove('dragging');
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });

  // Bank format presets
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      importFormat = btn.dataset.format;
      if (loadedFile) handleFile(loadedFile);
    });
  });

  // Budget modal
  document.getElementById('budgetClose').addEventListener('click', () => closeModal('budgetModal'));
  document.getElementById('budgetCancel').addEventListener('click', () => closeModal('budgetModal'));
  document.getElementById('budgetSave').addEventListener('click', saveBudgets);

  // Search & filter
  document.getElementById('searchInput').addEventListener('input', e => {
    state.search = e.target.value;
    renderTransactions();
  });
  document.getElementById('filterCategory').addEventListener('change', e => {
    state.filterCat = e.target.value;
    renderTransactions();
  });

  // Close modals on overlay click
  ['txModal', 'importModal', 'budgetModal'].forEach(id => {
    document.getElementById(id).addEventListener('click', e => {
      if (e.target.id === id) closeModal(id);
    });
  });

  // Close modals on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      ['txModal', 'importModal', 'budgetModal'].forEach(id => closeModal(id));
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
