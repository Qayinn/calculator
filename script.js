const display = document.getElementById('display');
const buttons = document.querySelector('.buttons');
const calcRoot = document.querySelector('.calculator');
const sciToggle = document.getElementById('toggle-sci');
const sciPanel = document.querySelector('.scientific');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history');

let history = loadHistory();
renderHistory();

function onCalculatorClick(e) {
  const btn = e.target.closest('button');
  if (!btn) return;
  // ignore clicks coming from the control bar (e.g. the Sci toggle)
  if (btn.closest('.controls')) return;
  const action = btn.dataset.action;
  const value = btn.dataset.value;

  if (action === 'clear') {
    display.value = '';
    return;
  }
  if (action === 'back') {
    display.value = display.value.slice(0, -1);
    return;
  }
  if (action === 'equals') {
    calculate();
    return;
  }

  if (value !== undefined) {
    display.value += value;
  } else {
    display.value += btn.textContent.trim();
  }
}

if (calcRoot) calcRoot.addEventListener('click', onCalculatorClick);

if (sciToggle) {
  sciToggle.addEventListener('click', () => {
    const open = calcRoot.classList.toggle('sci-open');
    sciToggle.setAttribute('aria-pressed', String(open));
    if (sciPanel) sciPanel.setAttribute('aria-hidden', String(!open));
  });
}

function transformExpression(expr) {
  let s = expr;
  // replace caret power with JS exponent operator
  s = s.replace(/\^/g, '**');
  // if user types function name followed directly by a number or constant (e.g. log100 or sinpi/2),
  // insert an opening parenthesis so it becomes log(100) or sin(pi/2)
  const fnList = 'sin|cos|tan|sqrt|ln|log|exp|abs';
  s = s.replace(new RegExp('\\b(' + fnList + ')(?=\\s*(?:[0-9.\\-\\(]|pi\\b|e\\b))', 'gi'), '$1(');
  // map common functions to Math.*
  const fnMap = {
    'sin': 'sin',
    'cos': 'cos',
    'tan': 'tan',
    'sqrt': 'sqrt',
    'abs': 'abs',
    'ln': 'log',
    'log': 'log10',
    'exp': 'exp'
  };
  for (const k in fnMap) {
    const v = fnMap[k];
    s = s.replace(new RegExp('\\b' + k + '\\(', 'gi'), 'Math.' + v + '(');
  }
  // constants
  s = s.replace(/\bpi\b/gi, 'Math.PI');
  s = s.replace(/\be\b/g, 'Math.E');
  // auto-close any unmatched open parentheses by appending the required number of ')'
  const opens = (s.match(/\(/g) || []).length;
  const closes = (s.match(/\)/g) || []).length;
  if (opens > closes) {
    s += ')'.repeat(opens - closes);
  }
  return s;
}

function calculate() {
  const expr = display.value.trim();
  if (expr === '') return;
  // allow numbers, operators, dots, parentheses, caret and letters (function names)
  if (!/^[0-9+\-*/().\s^a-zA-Z,]+$/.test(expr)) {
    display.value = 'Error';
    return;
  }
  try {
    const mapped = transformExpression(expr);
    // disallow unexpected identifiers after mapping (allow Math.* and known function/constant names)
    let stripped = mapped.replace(/Math\./g, '');
    const allowedNames = ['log','log10','sin','cos','tan','sqrt','abs','exp','PI','E'];
    for (const name of allowedNames) {
      stripped = stripped.replace(new RegExp('\\b' + name + '\\b', 'g'), '');
    }
    if (/[A-Za-z]/.test(stripped)) {
      display.value = 'Error';
      return;
    }
    const result = Function('"use strict"; return (' + mapped + ')')();
    if (result === Infinity || result === -Infinity || Number.isNaN(result)) {
      display.value = 'Error';
    } else {
      const resStr = String(result);
      addHistoryEntry(expr, resStr);
      display.value = resStr;
    }
  } catch (err) {
    display.value = 'Error';
  }
}

// history: persist to localStorage and render
function loadHistory() {
  try {
    const raw = localStorage.getItem('calc_history');
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem('calc_history', JSON.stringify(history));
  } catch (e) {
    // ignore
  }
}

function addHistoryEntry(expr, result) {
  const entry = { expr, result, time: Date.now() };
  history.unshift(entry);
  // keep last 50
  if (history.length > 50) history = history.slice(0, 50);
  saveHistory();
  renderHistory();
}

function clearHistory() {
  history = [];
  saveHistory();
  renderHistory();
}

function renderHistory() {
  if (!historyList) return;
  historyList.innerHTML = '';
  if (history.length === 0) {
    const li = document.createElement('li');
    li.className = 'history-empty';
    li.textContent = 'No history yet';
    historyList.appendChild(li);
    return;
  }

  history.forEach((h) => {
    const li = document.createElement('li');
    const exprSpan = document.createElement('span');
    exprSpan.className = 'history-expr';
    exprSpan.textContent = h.expr;
    const resSpan = document.createElement('span');
    resSpan.className = 'history-res';
    resSpan.textContent = h.result;
    li.appendChild(exprSpan);
    li.appendChild(resSpan);
    li.addEventListener('click', () => {
      display.value = h.expr;
    });
    historyList.appendChild(li);
  });
}

if (clearHistoryBtn) {
  clearHistoryBtn.addEventListener('click', () => {
    clearHistory();
  });
}

// keyboard support
window.addEventListener('keydown', (e) => {
  const allowed = '0123456789+-*/().';
  if (e.key === 'Enter') { e.preventDefault(); calculate(); return; }
  if (e.key === 'Backspace') { e.preventDefault(); display.value = display.value.slice(0,-1); return; }
  if (e.key === 'Escape') { display.value = ''; return; }
  if (allowed.includes(e.key)) {
    display.value += e.key;
  }
});
