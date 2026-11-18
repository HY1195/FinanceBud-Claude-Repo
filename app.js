/* FinanceBud clickable prototype — all data is sample data, nothing leaves the browser. */
(() => {
'use strict';

/* =========================================================
   Helpers
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function money(n, o = {}) {
  const d = o.cents ? 2 : 0;
  const s = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const sign = n < 0 ? '−' : (o.sign && n > 0 ? '+' : '');
  return sign + '$' + s;
}
const round2 = n => Math.round(n * 100) / 100;
const sum = arr => arr.reduce((a, b) => a + b, 0);
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const store = {
  get(k, d) { try { const v = localStorage.getItem('financebud:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('financebud:' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
};
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = iso => `${MONTH_SHORT[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;

const ICON = {
  bell: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  moon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  sun: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  lock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  lockBig: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  gear: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
  spark: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>',
};

/* =========================================================
   Sample data (US, USD) — "today" is Nov 18, 2026
   ========================================================= */
const MONTHS = [
  { key: '2026-09', label: 'September', short: 'Sep', days: 30 },
  { key: '2026-10', label: 'October', short: 'Oct', days: 31 },
  { key: '2026-11', label: 'November', short: 'Nov', days: 18 },
];
const CUR = MONTHS[2];
const PREV = MONTHS[1];
const TODAY_DAY = 18;

const CATS = {
  'Housing': '#7C9CFF',
  'Groceries': '#3EE6A8',
  'Dining out': '#FFB454',
  'Shopping': '#FF7AB6',
  'Transport': '#5CC8FF',
  'Subscriptions': '#B18CFF',
  'Utilities': '#8FD16A',
  'Loans': '#FF8A7A',
  'Entertainment': '#F5D547',
  'Health': '#4FD1C5',
  'Income': '#3EE6A8',
  'Transfer': '#6B7486',
};
const SPEND_CATS = Object.keys(CATS).filter(c => c !== 'Income' && c !== 'Transfer');

const TYPE_GROUPS = [
  { type: 'bank', label: 'Cash' },
  { type: 'card', label: 'Credit cards' },
  { type: 'invest', label: 'Investments & retirement' },
  { type: 'crypto', label: 'Crypto' },
  { type: 'loan', label: 'Loans' },
  { type: 'asset', label: 'Property & other assets' },
];

const accounts = [
  { id: 'chk', name: 'Everyday Checking', inst: 'Chase', type: 'bank', bal: 8420, mask: '4821', owner: 'me', shared: true },
  { id: 'sav', name: 'High-Yield Savings', inst: 'Ally Bank', type: 'bank', bal: 6800, mask: '2290', owner: 'me', shared: false },
  { id: 'amex', name: 'Gold Card', inst: 'American Express', type: 'card', bal: -1240, mask: '1007', owner: 'me', shared: true },
  { id: 'csr', name: 'Freedom Unlimited', inst: 'Chase', type: 'card', bal: -385, mask: '5513', owner: 'me', shared: false },
  { id: '401k', name: '401(k)', inst: 'Fidelity', type: 'invest', bal: 48200, mask: '7731', owner: 'me', shared: false },
  { id: 'ira', name: 'Roth IRA', inst: 'Vanguard', type: 'invest', bal: 21300, mask: '0412', owner: 'me', shared: false },
  { id: 'brk', name: 'Individual Brokerage', inst: 'Robinhood', type: 'invest', bal: 8158, mask: '9920', owner: 'me', shared: false, status: 'reconnect' },
  { id: 'cb', name: 'Coinbase', inst: 'Coinbase', type: 'crypto', bal: 14792, mask: '', owner: 'me', shared: false },
  { id: 'auto', name: 'Auto Loan', inst: 'Capital One', type: 'loan', bal: -12400, mask: '3318', owner: 'me', shared: true },
  { id: 'stu', name: 'Student Loan', inst: 'Nelnet', type: 'loan', bal: -26500, mask: '6604', owner: 'me', shared: false },
  { id: 'civic', name: '2021 Honda Civic', inst: 'Added by you', type: 'asset', bal: 18500, mask: '', owner: 'me', shared: true, manual: true },
  // partner's accounts (visible only in the Household view)
  { id: 'alex-chk', name: "Alex's Checking", inst: 'Wells Fargo', type: 'bank', bal: 5200, mask: '1188', owner: 'alex', shared: true },
  { id: 'alex-401k', name: "Alex's 401(k)", inst: 'Schwab', type: 'invest', bal: 31000, mask: '5521', owner: 'alex', shared: true },
];

const RECURRING = [
  { name: 'Maple Court Apartments', cat: 'Housing', amts: [1850, 1850, 1850], day: 1, acct: 'chk' },
  { name: 'City Gym', cat: 'Subscriptions', amts: [24.99, 24.99, 24.99], day: 3, acct: 'csr' },
  { name: 'Capital One Auto Loan', cat: 'Loans', amts: [410, 410, 410], day: 5, acct: 'chk' },
  { name: 'Spotify', cat: 'Subscriptions', amts: [10.99, 11.99, 11.99], day: 8, acct: 'amex' },
  { name: 'iCloud+', cat: 'Subscriptions', amts: [2.99, 2.99, 2.99], day: 9, acct: 'amex' },
  { name: 'City Power & Light', cat: 'Utilities', amts: [101.2, 84.6, 92.4], day: 12, acct: 'chk' },
  { name: 'Netflix', cat: 'Subscriptions', amts: [15.49, 15.49, 15.49], day: 16, acct: 'amex' },
  { name: 'Mobile phone', cat: 'Utilities', amts: [65, 65, 65], day: 20, acct: 'chk' },
  { name: 'Disney+', cat: 'Subscriptions', amts: [13.99, 13.99, 13.99], day: 22, acct: 'amex', forgotten: true },
  { name: 'Nelnet Student Loan', cat: 'Loans', amts: [280, 280, 280], day: 25, acct: 'chk' },
];

const POOLS = [
  { cat: 'Groceries', names: ['Whole Foods', "Trader Joe's", 'Safeway', 'Costco'], per30: 6, min: 32, max: 118, accts: ['amex', 'csr'] },
  { cat: 'Dining out', names: ['Chipotle', 'Sweetgreen', 'Thai Basil', 'Blue Bottle Coffee', 'Tony’s Pizza', 'Sushi Ko'], per30: 8, min: 8, max: 46, accts: ['amex', 'csr'] },
  { cat: 'Shopping', names: ['Amazon', 'Target', 'Uniqlo'], per30: 3, min: 18, max: 96, accts: ['csr', 'amex'] },
  { cat: 'Transport', names: ['Shell', 'Uber', 'Chevron', 'Lyft'], per30: 5, min: 14, max: 52, accts: ['csr'] },
  { cat: 'Entertainment', names: ['AMC Theatres', 'Steam', 'Concert tickets'], per30: 2, min: 12, max: 78, accts: ['amex'] },
  { cat: 'Health', names: ['CVS Pharmacy', 'Walgreens'], per30: 1, min: 12, max: 38, accts: ['csr'] },
];

function buildTransactions() {
  const r = rng(20261118);
  const tx = [];
  let id = 1;
  const add = (m, day, merchant, cat, amt, acct) =>
    tx.push({ id: id++, date: `${m.key}-${String(day).padStart(2, '0')}`, merchant, cat, amt: round2(amt), acct });
  MONTHS.forEach((m, mi) => {
    add(m, 1, 'Acme Corp Payroll', 'Income', 3400, 'chk');
    if (m.days >= 15) add(m, 15, 'Acme Corp Payroll', 'Income', 3400, 'chk');
    if (mi === 1) add(m, 10, 'Freelance design project', 'Income', 900, 'chk');
    RECURRING.forEach(rc => { if (rc.day <= m.days) add(m, rc.day, rc.name, rc.cat, -rc.amts[mi], rc.acct); });
    if (m.days >= 27) add(m, 27, 'Credit card payment', 'Transfer', -1200, 'chk');
    if (m.days >= 28) add(m, 28, 'Transfer to savings', 'Transfer', -500, 'chk');
    POOLS.forEach(p => {
      const n = Math.max(1, Math.round(p.per30 * m.days / 30));
      for (let i = 0; i < n; i++) {
        const day = 1 + Math.floor(r() * m.days);
        const name = p.names[Math.floor(r() * p.names.length)];
        const amt = p.min + r() * (p.max - p.min);
        add(m, day, name, p.cat, -amt, p.accts[Math.floor(r() * p.accts.length)]);
      }
    });
  });
  // one large purchase this month (drives the "large purchase" alert)
  add(CUR, 14, 'Best Buy', 'Shopping', -649.99, 'csr');
  // a refund that nets against shopping (corner case: refunds are not income)
  add(PREV, 21, 'Amazon refund', 'Shopping', 42.5, 'csr');
  return tx.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));
}

const HOLDINGS = [
  { tk: 'FXAIX', name: 'Fidelity 500 Index Fund', acct: '401k', cls: 'US stocks', val: 30000, fee: 0.015, ret: 14.2 },
  { tk: 'FTIHX', name: 'Fidelity Total Intl Index', acct: '401k', cls: 'International stocks', val: 18200, fee: 0.06, ret: 9.8 },
  { tk: 'VTI', name: 'Vanguard Total Stock Market ETF', acct: 'ira', cls: 'US stocks', val: 12000, fee: 0.03, ret: 13.6 },
  { tk: 'VXUS', name: 'Vanguard Total Intl Stock ETF', acct: 'ira', cls: 'International stocks', val: 5300, fee: 0.05, ret: 9.1 },
  { tk: 'BND', name: 'Vanguard Total Bond Market ETF', acct: 'ira', cls: 'Bonds', val: 4000, fee: 0.03, ret: 3.4 },
  { tk: 'VOO', name: 'Vanguard S&P 500 ETF', acct: 'brk', cls: 'US stocks', val: 5000, fee: 0.03, ret: 14.0 },
  { tk: 'AAPL', name: 'Apple Inc.', acct: 'brk', cls: 'US stocks', val: 3158, fee: 0, ret: 18.5 },
  { tk: 'BTC', name: 'Bitcoin', acct: 'cb', cls: 'Crypto', val: 11292, fee: 0, ret: 41.0 },
  { tk: 'ETH', name: 'Ethereum', acct: 'cb', cls: 'Crypto', val: 3500, fee: 0, ret: 22.3 },
];
const CLASS_COLORS = { 'US stocks': '#3EE6A8', 'International stocks': '#7C9CFF', 'Bonds': '#FFB454', 'Crypto': '#FF7AB6', 'Cash': '#9AA3B5' };

const INSTITUTIONS = [
  { name: 'Bank of America', type: 'bank' }, { name: 'Wells Fargo', type: 'bank' }, { name: 'Citi', type: 'card' },
  { name: 'Capital One', type: 'card' }, { name: 'Discover', type: 'card' }, { name: 'SoFi', type: 'bank' },
  { name: 'Charles Schwab', type: 'invest' }, { name: 'E*TRADE', type: 'invest' }, { name: 'Betterment', type: 'invest' },
  { name: 'Kraken', type: 'crypto' }, { name: 'Navient', type: 'loan' }, { name: 'Rocket Mortgage', type: 'loan' },
];

/* =========================================================
   State
   ========================================================= */
const state = {
  plan: store.get('plan', 'trial'),          // 'free' | 'trial' | 'premium'
  theme: store.get('theme', 'system'),       // 'system' | 'dark' | 'light'
  aiOn: store.get('aiOn', false),
  view: 'me',                                 // 'me' | 'household'
  month: CUR.key,
  search: '',
  tx: buildTransactions(),
  budgets: { 'Groceries': 500, 'Dining out': 200, 'Shopping': 300, 'Transport': 250, 'Entertainment': 150 },
  goals: [
    { id: 1, name: 'Emergency fund', target: 10000, saved: 6800, date: '2027-06-30', shared: false },
    { id: 2, name: 'Family vacation', target: 5000, saved: 1250, date: '2027-08-01', shared: true },
    { id: 3, name: 'Pay off Gold Card', target: 1240, saved: 620, date: '2026-12-31', shared: false },
  ],
  subsReview: {},     // name -> 'keep' | 'cancel'
  alertsOpen: false,
  sideCollapsed: store.get('side', false),
  mobileNav: false,
  chat: [],
  readAlerts: false,
  emailAlerts: { large: true, low: true, bills: true, budget: true, report: true },
};
const isPremium = () => state.plan !== 'free';
const FREE_LIMIT = 3;

/* =========================================================
   Derived numbers
   ========================================================= */
function visibleAccounts() {
  return state.view === 'household'
    ? accounts.filter(a => a.shared)
    : accounts.filter(a => a.owner === 'me');
}
function totals(list = visibleAccounts()) {
  const assets = sum(list.filter(a => a.bal > 0).map(a => a.bal));
  const owed = -sum(list.filter(a => a.bal < 0).map(a => a.bal));
  const invested = sum(list.filter(a => a.type === 'invest' || a.type === 'crypto').map(a => a.bal));
  return { assets, owed, invested, net: assets - owed };
}
function monthTx(key) { return state.tx.filter(t => t.date.startsWith(key)); }
function spendByCat(key) {
  const out = {};
  monthTx(key).forEach(t => {
    if (t.cat === 'Income' || t.cat === 'Transfer') return;
    out[t.cat] = (out[t.cat] || 0) - t.amt;
  });
  Object.keys(out).forEach(k => { out[k] = round2(out[k]); });
  return out;
}
const spendTotal = key => round2(sum(Object.values(spendByCat(key))));
const incomeTotal = key => round2(sum(monthTx(key).filter(t => t.cat === 'Income').map(t => t.amt)));
function netWorthHistory(net) {
  const r = rng(7);
  const start = net * 0.85;
  const vals = [];
  for (let i = 0; i < 12; i++) {
    const base = start + (net - start) * (i / 11);
    vals.push(i === 11 ? net : Math.round(base + (r() - 0.5) * net * 0.018));
  }
  const labels = [];
  for (let i = 0; i < 12; i++) {
    const m = (11 + i) % 12; // Dec 2025 .. Nov 2026
    labels.push(`${MONTH_SHORT[m]} ${m === 11 ? 2025 : 2026}`);
  }
  return { vals, labels };
}
function budgetRows(key = CUR.key) {
  const spend = spendByCat(key);
  return Object.entries(state.budgets).map(([cat, limit]) => {
    const spent = spend[cat] || 0;
    const p = pct(spent, limit);
    const left = round2(limit - spent);
    const level = p >= 100 ? 'bad' : p >= 80 ? 'warn' : 'good';
    const msg = p >= 100 ? `Over by ${money(-left)}` : p >= 80 ? `Only ${money(left)} left, careful!` : `${money(left)} left`;
    return { cat, limit, spent, p, left, level, msg };
  });
}
function nextDue(day) {
  return day > TODAY_DAY ? `2026-11-${String(day).padStart(2, '0')}` : `2026-12-${String(day).padStart(2, '0')}`;
}
function alerts() {
  const out = [];
  state.tx.filter(t => t.date.startsWith(CUR.key) && t.amt <= -500 && !['Housing', 'Transfer'].includes(t.cat))
    .forEach(t => out.push({ level: 'warn', title: `Large purchase: ${money(t.amt, { cents: true })}`, body: `${t.merchant}, ${fmtDate(t.date)}, ${acct(t.acct).inst} ••${acct(t.acct).mask}`, route: 'spending' }));
  accounts.filter(a => a.status === 'reconnect' && a.owner === 'me')
    .forEach(a => out.push({ level: 'bad', title: `${a.inst} needs you to sign in again`, body: 'Showing balances from Nov 15 until you reconnect.', route: 'accounts' }));
  if (isPremium()) {
    budgetRows().filter(b => b.p >= 80).forEach(b => out.push({ level: b.level, title: `${b.cat}: ${b.p}% of budget used`, body: b.msg, route: 'budgets' }));
    RECURRING.filter(rc => rc.day > TODAY_DAY && rc.day <= TODAY_DAY + 4)
      .forEach(rc => out.push({ level: 'info', title: `${rc.name} due ${fmtDate(nextDue(rc.day))}`, body: `${money(rc.amts[2], { cents: true })} from Chase ••4821`, route: 'bills' }));
    out.push({ level: 'info', title: 'New sign-in from Chrome on Mac', body: 'San Francisco, CA, Nov 17. Not you? Secure your account in Settings.', route: 'preferences' });
  }
  return out;
}
const acct = id => accounts.find(a => a.id === id) || { name: 'Account', inst: '', mask: '' };

/* =========================================================
   Small UI pieces
   ========================================================= */
function bar(p, level = 'good', thin = false) {
  const w = Math.min(100, Math.max(0, p));
  return `<div class="bar ${thin ? 'thin' : ''} ${level === 'good' ? '' : level}" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><span style="width:${w}%"></span></div>`;
}
function ring(p, size = 150, label = '') {
  const r = (size - 18) / 2, c = 2 * Math.PI * r, d = (Math.min(100, p) / 100) * c;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(label || p + ' percent')}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--track)" stroke-width="16"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--accent)" stroke-width="16" stroke-linecap="round" stroke-dasharray="${d} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
    <text x="50%" y="50%" dy="10" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="${Math.round(size / 5)}" fill="var(--text)">${p}%</text>
  </svg>`;
}
function lineChart(vals, labels) {
  const W = 640, H = 220, padL = 8, padR = 8, padT = 16, padB = 28;
  const lo = Math.min(...vals) * 0.98, hi = Math.max(...vals) * 1.01;
  const X = i => padL + (i / (vals.length - 1)) * (W - padL - padR);
  const Y = v => padT + (1 - (v - lo) / (hi - lo)) * (H - padT - padB);
  const pts = vals.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const area = `M${X(0)},${H - padB} L${pts.replace(/ /g, ' L')} L${X(vals.length - 1)},${H - padB} Z`;
  const ticks = [0, 3, 6, 9, 11].map(i => `<text x="${X(i)}" y="${H - 6}" text-anchor="${i === 0 ? 'start' : i === 11 ? 'end' : 'middle'}" font-size="12" fill="var(--muted)">${labels[i].slice(0, 3)}</text>`).join('');
  const dots = vals.map((v, i) => `<circle class="pt" cx="${X(i)}" cy="${Y(v)}" r="${i === vals.length - 1 ? 6 : 4}" fill="${i === vals.length - 1 ? 'var(--accent)' : 'var(--card)'}" stroke="var(--accent)" stroke-width="2"><title>${labels[i]}: ${money(v)}</title></circle>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Net worth over the last 12 months, from ${money(vals[0])} to ${money(vals[vals.length - 1])}">
    <path d="${area}" fill="var(--accent)" fill-opacity="0.08"/>
    <polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/>
    ${dots}${ticks}
  </svg>`;
}
function lockCard(title, what) {
  return `<div class="card lock">
    <div class="lock-icon">${ICON.lockBig}</div>
    <h2>${esc(title)} is a Premium feature</h2>
    <p class="muted" style="margin:0;max-width:520px">${esc(what)}</p>
    <button class="btn btn-primary" data-act="upgrade">Start 14-day free trial</button>
    <span class="small faint">No card needed. Cancel any time.</span>
  </div>`;
}
const instInitials = name => name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2600);
}

/* =========================================================
   Theme
   ========================================================= */
const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
function resolvedTheme() { return state.theme === 'system' ? (mq && mq.matches ? 'light' : 'dark') : state.theme; }
function applyTheme() { document.documentElement.dataset.theme = resolvedTheme(); }
if (mq && mq.addEventListener) mq.addEventListener('change', () => { if (state.theme === 'system') { applyTheme(); render(); } });

/* =========================================================
   Header
   ========================================================= */
const svgIcon = inner => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const NAV_ICON = {
  home: svgIcon('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>'),
  receipt: svgIcon('<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
  pie: svgIcon('<path d="M21 12A9 9 0 1 1 12 3"/><path d="M12 3a9 9 0 0 1 9 9h-9z"/>'),
  target: svgIcon('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
  trend: svgIcon('<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
  calendar: svgIcon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  bank: svgIcon('<path d="M3 10 12 4l9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>'),
  spark: svgIcon('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>'),
  gear: ICON.gear,
  collapse: svgIcon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><path d="M16 10l-2 2 2 2"/>'),
  expand: svgIcon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><path d="M14 10l2 2-2 2"/>'),
  menu: svgIcon('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  x: svgIcon('<path d="M6 6l12 12M18 6 6 18"/>'),
};
const NAV = [
  ['home', 'Home', 'home'], ['spending', 'Spending', 'receipt'], ['budgets', 'Budgets', 'pie', true],
  ['goals', 'Goals', 'target', true], ['invest', 'Investments', 'trend', true], ['bills', 'Bills', 'calendar', true],
  ['accounts', 'Accounts', 'bank'],
];
function renderHeader(route) {
  const al = alerts();
  const unread = state.readAlerts ? 0 : al.length;
  const c = state.sideCollapsed;
  const link = (r, label, icon, prem, cls = '') => {
    const locked = prem && !isPremium();
    return `<a href="#${r}" class="side-link ${cls} ${route === r ? 'active' : ''}" ${route === r ? 'aria-current="page"' : ''} ${c ? `title="${label}${locked ? ' (Premium)' : ''}" aria-label="${label}"` : ''}>${NAV_ICON[icon]}<span class="label">${label}</span>${locked ? `<span class="side-lock">${ICON.lock}</span>` : ''}</a>`;
  };
  const side = $('#sidebar');
  side.className = `sidebar${c ? ' collapsed' : ''}${state.mobileNav ? ' open' : ''}`;
  side.innerHTML = `
    <div class="side-head">
      <a class="logo" href="#home" aria-label="FinanceBud home"><span class="logo-mark">FB</span><span class="label">FinanceBud</span></a>
      <button class="icon-btn side-close" data-act="mobile-nav" aria-label="Close menu">${NAV_ICON.x}</button>
    </div>
    <nav class="side-nav" aria-label="Main">${NAV.map(([r, l, i, p]) => link(r, l, i, p)).join('')}</nav>
    <div class="side-foot">
      ${link('assistant', 'Ask Bud', 'spark', true, 'side-ask')}
      ${link('preferences', 'Settings', 'gear', false)}
      <button class="side-link side-collapse" data-act="side-toggle" aria-expanded="${!c}" aria-label="${c ? 'Expand menu' : 'Collapse menu'}" ${c ? 'title="Expand menu"' : ''}>${c ? NAV_ICON.expand : NAV_ICON.collapse}<span class="label">Collapse menu</span></button>
    </div>`;
  $('#scrim').hidden = !state.mobileNav;
  const planChip = state.plan === 'free'
    ? '<a class="plan-chip free" href="#preferences">Free plan</a>'
    : state.plan === 'trial'
      ? '<a class="plan-chip" href="#preferences">Premium trial · 12 days left</a>'
      : '<a class="plan-chip" href="#preferences">Premium</a>';
  $('#topbar').innerHTML = `<div class="topbar">
    <button class="icon-btn menu-btn" data-act="mobile-nav" aria-label="Open menu" aria-expanded="${state.mobileNav}">${NAV_ICON.menu}</button>
    <a class="logo mobile-logo" href="#home"><span class="logo-mark">FB</span>FinanceBud</a>
    <div class="top-actions">
      ${planChip}
      <button class="icon-btn" data-act="alerts" aria-label="Alerts${unread ? ', ' + unread + ' new' : ''}" aria-expanded="${state.alertsOpen}">${ICON.bell}${unread ? `<span class="count">${unread}</span>` : ''}</button>
      <button class="icon-btn" data-act="theme-toggle" aria-label="Switch to ${resolvedTheme() === 'dark' ? 'light' : 'dark'} mode">${resolvedTheme() === 'dark' ? ICON.sun : ICON.moon}</button>
      ${state.alertsOpen ? renderAlertsPanel(al) : ''}
    </div>
  </div>`;
}
function renderAlertsPanel(al) {
  const color = { warn: 'var(--warn)', bad: 'var(--bad)', good: 'var(--accent)', info: 'var(--blue)' };
  return `<div class="alerts-panel" role="dialog" aria-label="Alerts">
    <h3>Alerts</h3>
    ${al.length ? al.map(a => `<a class="alert" href="#${a.route}" data-act="close-alerts"><span class="dot" style="background:${color[a.level]}"></span><div><div class="t">${esc(a.title)}</div><div class="b">${esc(a.body)}</div></div></a>`).join('') : '<p class="muted small" style="margin:10px">You are all caught up.</p>'}
    ${isPremium() ? '' : '<p class="small muted" style="margin:6px 10px 10px">Bill, budget and new-device alerts come with Premium.</p>'}
    <p class="small faint" style="margin:6px 10px 8px">Alerts are also sent by email.</p>
  </div>`;
}

/* =========================================================
   Pages
   ========================================================= */
function pageHome() {
  const t = totals();
  const hist = netWorthHistory(t.net);
  const delta = t.net - hist.vals[10];
  const spend = spendTotal(CUR.key);
  const prevSpendToDate = round2(sum(monthTx(PREV.key).filter(x => Number(x.date.slice(8)) <= TODAY_DAY && x.cat !== 'Income' && x.cat !== 'Transfer').map(x => -x.amt)));
  const income = incomeTotal(CUR.key);
  const [whole, cents] = t.net.toFixed(2).split('.');
  const recent = state.tx.slice(0, 5);
  const goal = state.goals[0];
  const brs = budgetRows().sort((a, b) => b.p - a.p).slice(0, 3);
  const household = state.view === 'household';

  return `
  <section class="row">
    <div class="card hero wide">
      <div class="hello">Hi Sam! ${household ? 'Your household net worth is' : 'Your net worth is'}</div>
      <div class="big">${t.net < 0 ? '−' : ''}$${Math.abs(Number(whole)).toLocaleString('en-US')}<span class="cents">.${cents}</span></div>
      <div class="pill ${delta >= 0 ? 'pill-good' : 'pill-bad'}">${delta >= 0 ? '▲ Up' : '▼ Down'} ${money(Math.abs(delta))} this month.${delta >= 0 ? ' Nice work!' : ''}</div>
      <div class="view-toggle">
        <div class="tabs" role="group" aria-label="Whose money to show">
          <button class="${!household ? 'on' : ''}" data-act="view" data-v="me" aria-pressed="${!household}">Just me</button>
          <button class="${household ? 'on' : ''}" data-act="view" data-v="household" aria-pressed="${household}">Household${isPremium() ? '' : ' ' + ICON.lock}</button>
        </div>
        <span class="small faint">${household ? 'Only accounts you and Alex chose to share' : 'Last synced 2 min ago'}</span>
      </div>
    </div>
    <div class="tiles">
      <a class="tile" href="#spending"><div class="k"><span class="dot" style="background:var(--accent)"></span>Money in</div><div class="num">${money(income)}</div><div class="hint">${CUR.label} so far</div></a>
      <a class="tile" href="#spending"><div class="k"><span class="dot" style="background:var(--bad)"></span>Money out</div><div class="num">${money(spend)}</div><div class="hint">${spend <= prevSpendToDate ? money(prevSpendToDate - spend) + ' less' : money(spend - prevSpendToDate) + ' more'} than this point in ${PREV.label}</div></a>
      <a class="tile" href="#invest"><div class="k"><span class="dot" style="background:var(--blue)"></span>Invested</div><div class="num">${money(t.invested)}</div><div class="hint">Incl. retirement and crypto</div></a>
      <a class="tile" href="#accounts"><div class="k"><span class="dot" style="background:var(--warn)"></span>Owed</div><div class="num">${money(t.owed)}</div><div class="hint">Cards and loans</div></a>
    </div>
  </section>

  <section class="row">
    ${isPremium() ? `<div class="card wide">
      <div class="card-head"><h2>This month's budgets</h2><a class="link-btn" href="#budgets">See all</a></div>
      <div class="stack">${brs.map(b => `<div class="budget"><div class="budget-head"><span>${esc(b.cat)}</span><span class="${b.level === 'good' ? 'muted' : b.level}">${b.msg}</span></div>${bar(b.p, b.level)}</div>`).join('')}</div>
    </div>
    <div class="card">
      <div class="card-head"><h2>${esc(goal.name)} goal</h2><a class="link-btn" href="#goals">All goals</a></div>
      <div class="ring-wrap">${ring(pct(goal.saved, goal.target), 160, goal.name + ' ' + pct(goal.saved, goal.target) + ' percent saved')}<div class="muted">${money(goal.saved)} of ${money(goal.target)} saved</div></div>
    </div>` : `<div class="wide">${lockCard('Budgets and goals', 'Set monthly limits per category, track savings goals, and get a heads-up before you overspend.')}</div>
    <div class="card"><div class="card-head"><h2>Where your money went</h2></div>${spendBars(CUR.key, 4)}</div>`}
  </section>

  <section class="row">
    ${isPremium() ? `<div class="card wide">
      <div class="card-head"><h2>Net worth over time</h2><span class="small muted">Last 12 months</span></div>
      ${lineChart(hist.vals, hist.labels)}
    </div>` : `<div class="wide">${lockCard('Net worth history', 'See how your net worth changes month by month across every account.')}</div>`}
    <div class="card">
      <div class="card-head"><h2>Recent activity</h2><a class="link-btn" href="#spending">All transactions</a></div>
      ${recent.map(x => `<div class="list-row"><span class="dot" style="background:${CATS[x.cat]}"></span><div class="grow"><div class="merchant">${esc(x.merchant)}</div><div class="small muted">${esc(x.cat)} · ${fmtDate(x.date)}</div></div><div class="amount ${x.amt > 0 ? 'in' : ''}">${money(x.amt, { cents: true, sign: true })}</div></div>`).join('')}
    </div>
  </section>`;
}

function spendBars(key, limit = 99) {
  const s = Object.entries(spendByCat(key)).sort((a, b) => b[1] - a[1]).slice(0, limit);
  const max = s.length ? s[0][1] : 1;
  return `<div class="stack-sm">${s.map(([c, v]) => `<div class="budget"><div class="budget-head"><span><span class="dot" style="background:${CATS[c]};margin-right:8px"></span>${esc(c)}</span><span class="amount">${money(v)}</span></div><div class="bar thin"><span style="width:${(v / max) * 100}%;background:${CATS[c]}"></span></div></div>`).join('')}</div>`;
}

function pageSpending() {
  const m = MONTHS.find(x => x.key === state.month);
  const mi = MONTHS.indexOf(m);
  const total = spendTotal(m.key);
  const income = incomeTotal(m.key);
  const prev = mi > 0 ? spendTotal(MONTHS[mi - 1].key) : null;
  const byCat = spendByCat(m.key);
  const prevByCat = mi > 0 ? spendByCat(MONTHS[mi - 1].key) : {};
  const rows = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const max = rows.length ? rows[0][1] : 1;
  return `
  <div class="page-head">
    <div><h1 class="page-title">Spending</h1><p class="sub">Automatic summaries from all your linked accounts. Transfers between your own accounts are left out.</p></div>
    <div class="tabs" role="group" aria-label="Month">${MONTHS.map(x => `<button class="${x.key === m.key ? 'on' : ''}" data-act="month" data-m="${x.key}" aria-pressed="${x.key === m.key}">${x.label}</button>`).join('')}</div>
  </div>
  <section class="tiles" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
    <div class="tile"><div class="k">Money in</div><div class="num">${money(income)}</div><div class="hint">${m.key === CUR.key ? 'So far this month' : m.label}</div></div>
    <div class="tile"><div class="k">Money out</div><div class="num">${money(total)}</div><div class="hint">${prev != null ? (m.key === CUR.key ? `${m.days} of 30 days` : (total <= prev ? `${money(prev - total)} less than ${MONTHS[mi - 1].label}` : `${money(total - prev)} more than ${MONTHS[mi - 1].label}`)) : 'First month of data'}</div></div>
    <div class="tile"><div class="k">Left over</div><div class="num ${income - total >= 0 ? 'good' : 'bad'}">${money(income - total, { sign: true })}</div><div class="hint">Saved ${income ? Math.max(0, pct(income - total, income)) : 0}% of income</div></div>
  </section>
  <section class="row">
    <div class="card">
      <div class="card-head"><h2>By category</h2></div>
      <div class="stack-sm">${rows.map(([c, v]) => {
        const pv = prevByCat[c];
        const diff = pv != null && m.key !== CUR.key ? Math.round(((v - pv) / pv) * 100) : null;
        return `<div class="budget"><div class="budget-head"><span><span class="dot" style="background:${CATS[c]};margin-right:8px"></span>${esc(c)}</span><span><span class="amount">${money(v)}</span>${diff != null && Math.abs(diff) >= 5 ? ` <span class="small ${diff > 0 ? 'warn' : 'good'}">${diff > 0 ? '▲' : '▼'} ${Math.abs(diff)}%</span>` : ''}</span></div><div class="bar thin"><span style="width:${(v / max) * 100}%;background:${CATS[c]}"></span></div></div>`;
      }).join('')}</div>
    </div>
    <div class="card wide">
      <div class="card-head"><h2>Transactions</h2><input type="search" id="tx-search" placeholder="Search merchants" aria-label="Search transactions" value="${esc(state.search)}"></div>
      <p class="small muted" style="margin:-8px 0 12px">Wrong category? Change it and FinanceBud learns for next time.</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Date</th><th>Merchant</th><th>Category</th><th>Account</th><th class="r">Amount</th></tr></thead>
        <tbody id="tx-body">${txRows()}</tbody>
      </table></div>
    </div>
  </section>`;
}
function txRows() {
  const q = state.search.trim().toLowerCase();
  const list = monthTx(state.month).filter(t => !q || t.merchant.toLowerCase().includes(q) || t.cat.toLowerCase().includes(q));
  if (!list.length) return '<tr><td colspan="5" class="muted">No transactions match.</td></tr>';
  return list.map(t => `<tr>
    <td class="muted" style="white-space:nowrap">${fmtDate(t.date)}</td>
    <td class="merchant">${esc(t.merchant)}</td>
    <td><select data-act="recat" data-id="${t.id}" aria-label="Category for ${esc(t.merchant)}">${Object.keys(CATS).map(c => `<option ${c === t.cat ? 'selected' : ''}>${c}</option>`).join('')}</select></td>
    <td class="muted" style="white-space:nowrap">${esc(acct(t.acct).inst)} ••${esc(acct(t.acct).mask)}</td>
    <td class="r amount ${t.amt > 0 ? 'in' : ''}">${money(t.amt, { cents: true, sign: true })}</td>
  </tr>`).join('');
}

function pageBudgets() {
  if (!isPremium()) return `<div class="page-head"><div><h1 class="page-title">Budgets</h1></div></div>${lockCard('Budgets', 'Set an optional monthly limit for any category and see how much is left at a glance.')}`;
  const rows = budgetRows();
  const spend = spendByCat(CUR.key);
  const unbudgeted = SPEND_CATS.filter(c => !(c in state.budgets));
  const totalLimit = sum(rows.map(r => r.limit));
  const totalSpent = sum(rows.map(r => r.spent));
  return `
  <div class="page-head">
    <div><h1 class="page-title">Budgets</h1><p class="sub">${CUR.label}: ${money(totalSpent)} of ${money(totalLimit)} used across ${rows.length} budgets, with 12 days to go.</p></div>
  </div>
  <section class="row">
    <div class="card wide">
      <div class="card-head"><h2>Category limits</h2></div>
      <div class="stack">${rows.map(b => `<div class="budget">
        <div class="budget-head"><span>${esc(b.cat)}</span><span class="${b.level === 'good' ? 'muted' : b.level}">${b.msg}</span></div>
        ${bar(b.p, b.level)}
        <div class="budget-head small muted"><span>${money(b.spent)} spent of</span>
          <span style="display:flex;gap:8px;align-items:center"><label class="sr" for="lim-${esc(b.cat)}">Monthly limit for ${esc(b.cat)}</label>$<input type="number" id="lim-${esc(b.cat)}" min="0" step="10" value="${b.limit}" data-act="limit" data-cat="${esc(b.cat)}" style="width:96px"><button class="link-btn btn-danger" data-act="del-budget" data-cat="${esc(b.cat)}">Remove</button></span></div>
      </div>`).join('')}</div>
    </div>
    <div class="card">
      <div class="card-head"><h2>Add a budget</h2></div>
      ${unbudgeted.length ? `<form class="stack-sm" data-form="add-budget">
        <label class="field">Category<select name="cat">${unbudgeted.map(c => `<option>${c}</option>`).join('')}</select></label>
        <label class="field">Monthly limit ($)<input type="number" name="limit" min="1" step="10" value="200" required></label>
        <button class="btn btn-primary" type="submit">${ICON.plus} Add budget</button>
      </form>` : '<p class="muted">Every category has a budget.</p>'}
      <h2 style="margin:28px 0 12px">Not budgeted</h2>
      ${unbudgeted.length ? unbudgeted.map(c => `<div class="list-row"><span class="dot" style="background:${CATS[c]}"></span><div class="grow">${c}</div><span class="amount">${money(spend[c] || 0)}</span></div>`).join('') : '<p class="muted">Nothing left out.</p>'}
      <p class="small faint" style="margin-top:12px">Budgets are optional. Spending insights work without them.</p>
    </div>
  </section>`;
}

function pageGoals() {
  if (!isPremium()) return `<div class="page-head"><div><h1 class="page-title">Goals</h1></div></div>${lockCard('Goals', 'Save for an emergency fund, a trip or paying off a card, and watch your progress grow.')}`;
  return `
  <div class="page-head"><div><h1 class="page-title">Goals</h1><p class="sub">Progress toward the things you're saving for.</p></div></div>
  <section class="row">
    ${state.goals.map(g => {
      const p = pct(g.saved, g.target);
      const monthsLeft = Math.max(1, Math.round((Date.parse(g.date) - Date.parse('2026-11-18')) / (30.4 * 864e5)));
      const need = Math.max(0, (g.target - g.saved) / monthsLeft);
      return `<div class="card"><div class="card-head"><h2>${esc(g.name)}</h2>${g.shared ? '<span class="badge good">Shared with Alex</span>' : ''}</div>
        <div class="ring-wrap">${ring(p, 150, g.name + ' ' + p + ' percent')}<div><b>${money(g.saved)}</b> <span class="muted">of ${money(g.target)}</span></div>
        <div class="small muted">${p >= 100 ? 'Goal reached. Nice work!' : `Save about ${money(need)} a month to reach it by ${fmtDate(g.date)}, ${g.date.slice(0, 4)}`}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button class="btn btn-sm" data-act="goal-add" data-id="${g.id}" data-amt="100">+ $100</button><button class="btn btn-sm" data-act="goal-add" data-id="${g.id}" data-amt="500">+ $500</button><button class="btn btn-sm btn-danger" data-act="goal-del" data-id="${g.id}">Remove</button></div></div></div>`;
    }).join('')}
    <div class="card">
      <div class="card-head"><h2>New goal</h2></div>
      <form class="stack-sm" data-form="add-goal">
        <label class="field">Name<input type="text" name="name" placeholder="e.g. New laptop" required></label>
        <label class="field">Target amount ($)<input type="number" name="target" min="1" step="50" value="2000" required></label>
        <label class="field">Already saved ($)<input type="number" name="saved" min="0" step="50" value="0"></label>
        <label class="field">Target date<input type="date" name="date" value="2027-06-30" required></label>
        <label class="check"><input type="checkbox" name="shared"> Share with my household</label>
        <button class="btn btn-primary" type="submit">${ICON.plus} Create goal</button>
      </form>
    </div>
  </section>`;
}

function pageInvest() {
  if (!isPremium()) return `<div class="page-head"><div><h1 class="page-title">Investments</h1></div></div>${lockCard('Investment breakdown', 'See how your money is spread across stocks, bonds and crypto, how it performed, and what you pay in fees.')}`;
  const hs = HOLDINGS.filter(h => acct(h.acct).owner === 'me');
  const total = sum(hs.map(h => h.val));
  const byCls = {};
  hs.forEach(h => { byCls[h.cls] = (byCls[h.cls] || 0) + h.val; });
  const cls = Object.entries(byCls).sort((a, b) => b[1] - a[1]);
  const feeYear = sum(hs.map(h => h.val * h.fee / 100));
  const retW = sum(hs.map(h => h.val * h.ret)) / total;
  return `
  <div class="page-head"><div><h1 class="page-title">Investments</h1><p class="sub">Across Fidelity, Vanguard, Robinhood and Coinbase.</p></div></div>
  <section class="tiles" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
    <div class="tile"><div class="k">Total invested</div><div class="num">${money(total)}</div><div class="hint">${hs.length} holdings in 4 accounts</div></div>
    <div class="tile"><div class="k">Past 12 months</div><div class="num good">▲ ${retW.toFixed(1)}%</div><div class="hint">Weighted by holding size</div></div>
    <div class="tile"><div class="k">Fund fees per year</div><div class="num">${money(feeYear)}</div><div class="hint">About ${(feeYear / total * 100).toFixed(3)}% of your investments</div></div>
  </section>
  <section class="card">
    <div class="card-head"><h2>Allocation</h2></div>
    <div class="stackbar" role="img" aria-label="${cls.map(([c, v]) => `${c} ${pct(v, total)} percent`).join(', ')}">${cls.map(([c, v]) => `<span style="width:${(v / total) * 100}%;background:${CLASS_COLORS[c]}"></span>`).join('')}</div>
    <div class="legend">${cls.map(([c, v]) => `<span><span class="dot" style="background:${CLASS_COLORS[c]}"></span>${c} · ${pct(v, total)}% · ${money(v)}</span>`).join('')}</div>
  </section>
  <section class="card">
    <div class="card-head"><h2>Holdings</h2><span class="small muted">Robinhood data from Nov 15 · <a href="#accounts">reconnect</a></span></div>
    <div class="table-wrap"><table>
      <thead><tr><th>Holding</th><th>Account</th><th>Type</th><th class="r">Value</th><th class="r">12-mo return</th><th class="r">Fee / yr</th></tr></thead>
      <tbody>${hs.sort((a, b) => b.val - a.val).map(h => `<tr><td><div class="merchant">${h.tk}</div><div class="small muted">${esc(h.name)}</div></td><td class="muted">${esc(acct(h.acct).inst)}</td><td><span class="dot" style="background:${CLASS_COLORS[h.cls]};margin-right:6px"></span>${h.cls}</td><td class="r amount">${money(h.val)}</td><td class="r ${h.ret >= 0 ? 'good' : 'bad'}">${h.ret >= 0 ? '▲' : '▼'} ${Math.abs(h.ret).toFixed(1)}%</td><td class="r muted">${h.fee ? h.fee.toFixed(3) + '%' : '—'}</td></tr>`).join('')}</tbody>
    </table></div>
    <p class="small faint" style="margin-top:14px">FinanceBud shows facts about your accounts. It does not give investment advice.</p>
  </section>`;
}

function pageBills() {
  if (!isPremium()) return `<div class="page-head"><div><h1 class="page-title">Bills &amp; subscriptions</h1></div></div>${lockCard('Bills and subscriptions', 'FinanceBud spots recurring charges, reminds you before bills are due, and flags subscriptions you may have forgotten.')}`;
  const list = RECURRING.map(rc => ({ ...rc, amt: rc.amts[2], next: nextDue(rc.day), up: rc.amts[2] > rc.amts[0] ? round2(rc.amts[2] - rc.amts[0]) : 0 }))
    .sort((a, b) => (a.next < b.next ? -1 : 1));
  const monthly = sum(list.map(x => x.amt));
  const subs = list.filter(x => x.cat === 'Subscriptions');
  const subsMonthly = sum(subs.map(x => x.amt));
  return `
  <div class="page-head"><div><h1 class="page-title">Bills &amp; subscriptions</h1><p class="sub">Found automatically from your transactions.</p></div></div>
  <section class="tiles" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
    <div class="tile"><div class="k">Recurring per month</div><div class="num">${money(monthly)}</div><div class="hint">${list.length} bills and subscriptions</div></div>
    <div class="tile"><div class="k">Subscriptions</div><div class="num">${money(subsMonthly, { cents: true })}</div><div class="hint">${money(subsMonthly * 12)} a year</div></div>
    <div class="tile"><div class="k">Worth a look</div><div class="num warn">${list.filter(x => (x.forgotten || x.up) && !state.subsReview[x.name]).length}</div><div class="hint">Price increases or possibly forgotten</div></div>
  </section>
  <section class="card">
    <div class="card-head"><h2>Upcoming</h2></div>
    ${list.map(x => {
      const review = state.subsReview[x.name];
      const flag = x.forgotten ? '<span class="badge warn">Possibly forgotten</span>' : x.up ? `<span class="badge warn">Price up ${money(x.up, { cents: true })} since ${MONTHS[0].short}</span>` : '';
      return `<div class="list-row"><div class="inst">${instInitials(x.name)}</div>
        <div class="grow"><div class="merchant">${esc(x.name)} ${review ? `<span class="badge ${review === 'keep' ? 'good' : ''}">${review === 'keep' ? 'Keeping' : 'Reminder set to cancel'}</span>` : flag}</div><div class="small muted">${x.cat} · due ${fmtDate(x.next)} · ${esc(acct(x.acct).inst)} ••${esc(acct(x.acct).mask)}</div></div>
        ${(x.forgotten || x.up) && !review ? `<button class="btn btn-sm" data-act="sub-review" data-name="${esc(x.name)}" data-v="keep">Keep</button><button class="btn btn-sm" data-act="sub-review" data-name="${esc(x.name)}" data-v="cancel">Remind me to cancel</button>` : ''}
        <div class="amount" style="min-width:90px;text-align:right">${money(x.amt, { cents: true })}</div></div>`;
    }).join('')}
    <p class="small faint" style="margin-top:12px">FinanceBud can't cancel subscriptions for you; it reminds you to cancel with the provider.</p>
  </section>`;
}

function pageAccounts() {
  const mine = accounts.filter(a => a.owner === 'me');
  const linked = mine.filter(a => !a.manual);
  const t = totals(mine);
  const free = !isPremium();
  return `
  <div class="page-head">
    <div><h1 class="page-title">Accounts</h1><p class="sub">${linked.length} linked accounts and ${mine.length - linked.length} added by hand. FinanceBud has read-only access and can never move money.</p></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" data-act="add-asset">${ICON.plus} Add asset by hand</button><button class="btn btn-primary" data-act="link">${ICON.plus} Link account</button></div>
  </div>
  ${free ? `<div class="banner"><div class="grow"><b>Free plan: ${FREE_LIMIT} of ${linked.length} linked accounts keep syncing.</b><div class="small muted">Your other accounts keep their data but stop updating. Upgrade for unlimited accounts.</div></div><button class="btn btn-primary btn-sm" data-act="upgrade">Start free trial</button></div>` : ''}
  <section class="tiles" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
    <div class="tile"><div class="k">What you own</div><div class="num">${money(t.assets)}</div></div>
    <div class="tile"><div class="k">What you owe</div><div class="num">${money(t.owed)}</div></div>
    <div class="tile"><div class="k">Net worth</div><div class="num good">${money(t.net)}</div></div>
  </section>
  <section class="card">
    ${TYPE_GROUPS.map(g => {
      const list = mine.filter(a => a.type === g.type);
      if (!list.length) return '';
      return `<div class="group-title"><span>${g.label}</span><span class="amount muted">${money(sum(list.map(a => a.bal)))}</span></div>
      ${list.map(a => {
        const idx = linked.indexOf(a);
        const paused = free && !a.manual && idx >= FREE_LIMIT;
        const status = a.status === 'reconnect'
          ? `<span class="badge bad">Needs sign-in</span> <button class="btn btn-sm" data-act="reconnect" data-id="${a.id}">Reconnect</button>`
          : paused ? '<span class="badge">Sync paused on Free</span>'
          : a.manual ? '<span class="badge">Added by hand</span>' : '<span class="badge good">Synced 2 min ago</span>';
        return `<div class="list-row"><div class="inst">${instInitials(a.inst === 'Added by you' ? a.name : a.inst)}</div>
          <div class="grow"><div class="merchant">${esc(a.name)}</div><div class="small muted">${esc(a.inst)}${a.mask ? ' ••' + esc(a.mask) : ''}</div></div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${status}</div>
          <label class="check small muted" title="Show this account in the household view"><input type="checkbox" data-act="share" data-id="${a.id}" ${a.shared ? 'checked' : ''} ${free ? 'disabled' : ''}> Share with household</label>
          <div class="amount" style="min-width:110px;text-align:right">${money(a.bal)}</div></div>`;
      }).join('')}`;
    }).join('')}
  </section>`;
}

function pageAssistant() {
  if (!isPremium()) return `<div class="page-head"><div><h1 class="page-title">Ask Bud</h1></div></div>${lockCard('The AI assistant', 'Ask questions about your money in plain English, like “How much did I spend on food last month?”')}`;
  if (!state.aiOn) {
    return `<div class="page-head"><div><h1 class="page-title">Ask Bud</h1><p class="sub">Your AI assistant for questions about your own money.</p></div></div>
    <section class="card lock" style="max-width:720px">
      <div class="lock-icon">${ICON.shield}</div>
      <h2>Turn on the assistant?</h2>
      <ul class="bullets">
        <li><b>You choose.</b> The assistant stays off until you turn it on, and you can turn it off any time.</li>
        <li><b>What it reads:</b> your balances and individual transactions, so it can give detailed answers.</li>
        <li><b>What it never sees:</b> account numbers, bank logins or access tokens.</li>
        <li><b>No training, no storage:</b> the AI provider may not keep your data or train on it.</li>
        <li><b>Facts, not advice:</b> it explains your numbers but does not give personal investment, tax or legal advice.</li>
      </ul>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-primary" data-act="ai-on">Turn on Ask Bud</button><a class="btn" href="#home">Not now</a></div>
    </section>`;
  }
  const suggestions = ['How much did I spend on food last month?', "What's my net worth?", 'How much do my subscriptions cost?', 'How much do I pay in investment fees?', 'Am I on track with my budgets?', 'Should I buy more crypto?'];
  return `<div class="page-head"><div><h1 class="page-title">Ask Bud</h1><p class="sub">Answers come from your sample data. This prototype uses ready-made answers, not a live AI.</p></div>
    <button class="btn btn-sm" data-act="ai-off">Turn off assistant</button></div>
  <section class="card" style="max-width:860px">
    <div class="chat" id="chat">${state.chat.length ? state.chat.map(c => `<div class="msg ${c.who}">${esc(c.text)}</div>`).join('') : '<div class="msg bot">Hi Sam! Ask me anything about your accounts, spending, budgets, goals or investments.</div>'}</div>
    <div class="chips" style="margin-top:16px">${suggestions.map(s => `<button class="chip" data-act="ask" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <form class="chat-form" data-form="chat"><input type="text" name="q" placeholder="Ask about your money…" aria-label="Your question" autocomplete="off"><button class="btn btn-primary" type="submit">Ask</button></form>
  </section>`;
}

function answer(qRaw) {
  const q = qRaw.toLowerCase();
  let m = CUR;
  if (/last month|previous month/.test(q)) m = PREV;
  MONTHS.forEach(x => { if (q.includes(x.label.toLowerCase())) m = x; });
  const when = m === CUR ? `so far in ${m.label}` : `in ${m.label}`;
  const spend = spendByCat(m.key);
  if (/should i|advice|recommend|invest more|buy|sell/.test(q)) {
    const t = totals();
    return `I can't give personal investment advice, but here are the facts: crypto is ${pct(14792, t.invested)}% of your investments (${money(14792)}), and your emergency fund is ${pct(state.goals[0].saved, state.goals[0].target)}% of its goal. A licensed financial adviser can help you decide what to do next.`;
  }
  if (/food|eat|grocer|dining|restaurant/.test(q)) {
    const g = spend['Groceries'] || 0, d = spend['Dining out'] || 0;
    return `You spent ${money(g + d, { cents: true })} on food ${when}: ${money(g, { cents: true })} on groceries and ${money(d, { cents: true })} dining out.`;
  }
  if (/net worth|worth|total/.test(q)) {
    const t = totals();
    return `Your net worth is ${money(t.net)}. You own ${money(t.assets)} and owe ${money(t.owed)} across ${visibleAccounts().length} accounts.`;
  }
  if (/subscri|netflix|spotify|recurring/.test(q)) {
    const subs = RECURRING.filter(r => r.cat === 'Subscriptions');
    const tot = sum(subs.map(s => s.amts[2]));
    return `You have ${subs.length} subscriptions costing ${money(tot, { cents: true })} a month (${money(tot * 12)} a year): ${subs.map(s => s.name).join(', ')}. Disney+ may be forgotten, and Spotify went up by $1.00 in October.`;
  }
  if (/fee/.test(q)) {
    const fee = sum(HOLDINGS.map(h => h.val * h.fee / 100));
    return `Your funds charge about ${money(fee, { cents: true })} a year in fees. The largest is the Fidelity Total Intl Index fund (${money(18200 * 0.0006, { cents: true })} a year).`;
  }
  if (/budget|on track/.test(q)) {
    const rows = budgetRows(m.key);
    return rows.map(b => `${b.cat}: ${money(b.spent)} of ${money(b.limit)} (${b.p}%)`).join('\n') + (rows.some(b => b.p >= 100) ? '\nYou are over budget in at least one category.' : '');
  }
  if (/income|earn|paid|salary/.test(q)) return `You received ${money(incomeTotal(m.key))} ${when}.`;
  if (/spend|spent|money out/.test(q)) {
    const top = Object.entries(spend).sort((a, b) => b[1] - a[1])[0];
    return `You spent ${money(spendTotal(m.key), { cents: true })} ${when}. Your biggest category was ${top[0]} at ${money(top[1])}.`;
  }
  if (/invest|stock|crypto|allocation/.test(q)) return `You have ${money(totals().invested)} invested: about 54% US stocks, 25% international stocks, 4% bonds and 16% crypto.`;
  if (/goal|save|saving/.test(q)) return state.goals.map(g => `${g.name}: ${money(g.saved)} of ${money(g.target)} (${pct(g.saved, g.target)}%)`).join('\n');
  if (/debt|owe|loan/.test(q)) return `You owe ${money(totals().owed)}: student loan ${money(26500)}, auto loan ${money(12400)}, and ${money(1625)} on credit cards.`;
  return "I'm not sure about that one yet. Try asking about your spending, food, net worth, budgets, goals, subscriptions, debts or investment fees.";
}

function pageSettings() {
  const plans = [
    ['free', 'Free', '3 linked accounts, dashboard, insights, basic alerts'],
    ['trial', 'Premium trial', 'Everything in Premium for 14 days, no card'],
    ['premium', 'Premium', '$8/month or $80/year, unlimited accounts'],
  ];
  const themes = [['system', 'Match my computer', 'Switches with your system setting'], ['dark', 'Dark', 'FinanceBud’s signature look'], ['light', 'Light', 'Easier in bright rooms']];
  return `<div class="page-head"><div><h1 class="page-title">Settings</h1><p class="sub">Signed in as Sam.</p></div></div>
  <section class="card">
    <div class="card-head"><h2>Plan</h2><span class="small muted">Demo switch: try the app as each plan</span></div>
    <div class="option-grid">${plans.map(([v, l, d]) => `<button class="option ${state.plan === v ? 'on' : ''}" data-act="plan" data-v="${v}" aria-pressed="${state.plan === v}">${l}<span>${d}</span></button>`).join('')}</div>
  </section>
  <section class="card">
    <div class="card-head"><h2>Appearance</h2></div>
    <div class="option-grid">${themes.map(([v, l, d]) => `<button class="option ${state.theme === v ? 'on' : ''}" data-act="theme" data-v="${v}" aria-pressed="${state.theme === v}">${l}<span>${d}</span></button>`).join('')}</div>
  </section>
  <section class="row">
    <div class="card">
      <div class="card-head"><h2>Security</h2></div>
      <div class="list-row"><div class="grow"><div class="merchant">Two-step verification</div><div class="small muted">Authenticator app. Required for every account.</div></div><span class="badge good">On</span></div>
      <div class="list-row"><div class="grow"><div class="merchant">Passkeys and security keys</div><div class="small muted">Sign in with Face ID, Touch ID or a hardware key.</div></div>${isPremium() ? '<button class="btn btn-sm" data-act="toast" data-msg="Passkey setup would open here.">Add passkey</button>' : `<span class="badge">${ICON.lock} Premium</span>`}</div>
      <div class="list-row"><div class="grow"><div class="merchant">Auto sign-out</div><div class="small muted">After 15 minutes of inactivity.</div></div><span class="badge">15 min</span></div>
      <div class="list-row"><div class="grow"><div class="merchant">Recent activity</div><div class="small muted">Chrome on Mac · San Francisco, CA · Nov 17<br>Safari on iPhone · San Francisco, CA · Nov 12</div></div>${isPremium() ? '<button class="btn btn-sm" data-act="toast" data-msg="Signed out of all other devices.">Sign out everywhere</button>' : ''}</div>
    </div>
    <div class="card">
      <div class="card-head"><h2>Household</h2>${isPremium() ? '<span class="badge good">2 of 2 adults</span>' : `<span class="badge">${ICON.lock} Premium</span>`}</div>
      ${isPremium() ? `<div class="list-row"><div class="inst">S</div><div class="grow"><div class="merchant">Sam (you)</div><div class="small muted">Sharing ${accounts.filter(a => a.owner === 'me' && a.shared).length} accounts</div></div></div>
      <div class="list-row"><div class="inst">A</div><div class="grow"><div class="merchant">Alex</div><div class="small muted">Sharing ${accounts.filter(a => a.owner === 'alex' && a.shared).length} accounts · own login and 2FA</div></div><button class="btn btn-sm btn-danger" data-act="toast" data-msg="In the real app this ends sharing; each of you keeps your own data.">Remove</button></div>
      <p class="small faint">Each person chooses which accounts to share on the Accounts page. Everything else stays private.</p>`
      : '<p class="muted">Share a combined view with a partner. One Premium plan covers 2 adults, and each of you chooses what to share.</p><button class="btn btn-primary" data-act="upgrade">Start free trial</button>'}
    </div>
  </section>
  <section class="row">
    <div class="card">
      <div class="card-head"><h2>Email alerts</h2></div>
      ${[['large', 'Large purchases (over $500)', false], ['low', 'Low balance (under $500)', false], ['bills', 'Bills due in 3 days', true], ['budget', 'Nearing a budget limit', true], ['report', 'Monthly report', true]]
        .map(([k, l, prem]) => `<label class="check list-row" style="border-top:1px solid var(--border)"><input type="checkbox" data-act="email" data-k="${k}" ${state.emailAlerts[k] ? 'checked' : ''} ${prem && !isPremium() ? 'disabled' : ''}> <span class="grow">${l}</span>${prem && !isPremium() ? `<span class="badge">${ICON.lock} Premium</span>` : ''}</label>`).join('')}
    </div>
    <div class="card">
      <div class="card-head"><h2>Your data</h2></div>
      <ul class="bullets">
        <li><b>Read-only.</b> FinanceBud can see balances and transactions but can never move money.</li>
        <li><b>Never sold.</b> Your data is never sold or shared with advertisers.</li>
        <li><b>Your bank password</b> goes to the bank's secure connection, never to FinanceBud.</li>
      </ul>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><button class="btn" data-act="toast" data-msg="Your export would download as a CSV file.">Export my data</button><button class="btn btn-danger" data-act="delete-all">Delete all my data</button></div>
    </div>
  </section>`;
}

/* =========================================================
   Modals
   ========================================================= */
function openModal(html) {
  $('#modal-root').innerHTML = `<div class="modal-back" data-act="modal-close-bg"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  const f = $('#modal-root').querySelector('input, button.btn-primary, button');
  if (f) f.focus();
}
function closeModal() { $('#modal-root').innerHTML = ''; }

function upgradeModal() {
  openModal(`<h2>Try Premium free for 14 days</h2>
    <p class="muted" style="margin:0 0 16px">No card needed. If you don't subscribe, you go back to Free and keep all your data.</p>
    <ul class="bullets">
      <li><b>Unlimited</b> linked accounts</li>
      <li><b>Budgets, goals</b> and bill reminders</li>
      <li><b>Net worth history</b> and investment breakdown</li>
      <li><b>Household sharing</b> for 2 adults</li>
      <li><b>Ask Bud</b>, the AI assistant</li>
      <li><b>Passkeys</b> and new-device alerts</li>
    </ul>
    <p class="small muted" style="margin-top:16px">After the trial: $8/month or $80/year.</p>
    <div class="modal-actions"><button class="btn" data-act="modal-close">Not now</button><button class="btn btn-primary" data-act="start-trial">Start free trial</button></div>`);
}
function linkModal(step = 'pick', inst = '') {
  if (step === 'pick') {
    const mine = accounts.filter(a => a.owner === 'me' && !a.manual);
    if (!isPremium() && mine.length >= FREE_LIMIT) { upgradeModal(); return; }
    openModal(`<h2>Link an account</h2>
      <p class="muted" style="margin:0">Pick your bank, card, brokerage, loan or crypto platform. You'll sign in on its secure page, and FinanceBud gets read-only access.</p>
      <input type="search" id="inst-search" placeholder="Search 12,000+ institutions" aria-label="Search institutions" style="width:100%;margin-top:16px">
      <div class="inst-grid" id="inst-grid">${instButtons('')}</div>
      <div class="modal-actions"><button class="btn" data-act="modal-close">Cancel</button></div>`);
  } else if (step === 'connecting') {
    openModal(`<h2>Connecting to ${esc(inst)}</h2>
      <div class="spinner" role="progressbar" aria-label="Connecting"></div>
      <p class="muted" style="text-align:center;margin:0">In the real app, ${esc(inst)}'s secure sign-in opens here through Plaid. FinanceBud never sees your password.</p>`);
  }
}
function instButtons(q) {
  const list = INSTITUTIONS.filter(i => i.name.toLowerCase().includes(q.toLowerCase()));
  return list.length ? list.map(i => `<button class="inst-btn" data-act="pick-inst" data-name="${esc(i.name)}" data-type="${i.type}"><span class="inst">${instInitials(i.name)}</span>${esc(i.name)}</button>`).join('')
    : `<p class="muted small">No match. In the real app you could request "${esc(q)}" or add it by hand.</p>`;
}
function assetModal() {
  openModal(`<h2>Add an asset by hand</h2>
    <p class="muted" style="margin:0 0 16px">For things that can't be linked, like a home, car, cash or collectibles.</p>
    <form class="stack-sm" data-form="add-asset">
      <label class="field">Name<input type="text" name="name" placeholder="e.g. Home, Cash at home" required></label>
      <label class="field">Current value ($)<input type="number" name="val" min="0" step="100" required></label>
      <label class="field">Is it something you own or owe?<select name="kind"><option value="asset">Something I own</option><option value="loan">Something I owe</option></select></label>
      <div class="modal-actions"><button class="btn" type="button" data-act="modal-close">Cancel</button><button class="btn btn-primary" type="submit">Add</button></div>
    </form>`);
}

/* =========================================================
   Render & routing
   ========================================================= */
const PAGES = { home: pageHome, spending: pageSpending, budgets: pageBudgets, goals: pageGoals, invest: pageInvest, bills: pageBills, accounts: pageAccounts, assistant: pageAssistant, preferences: pageSettings };
const route = () => { const r = (location.hash || '#home').replace(/^#\/?/, ''); return PAGES[r] ? r : 'home'; };
let lastRoute = null;
function render() {
  const r = route();
  applyTheme();
  renderHeader(r);
  $('#main').innerHTML = PAGES[r]();
  if (r !== lastRoute) { window.scrollTo(0, 0); lastRoute = r; }
  document.title = `${{ home: 'Home', spending: 'Spending', budgets: 'Budgets', goals: 'Goals', invest: 'Investments', bills: 'Bills', accounts: 'Accounts', assistant: 'Ask Bud', preferences: 'Settings' }[r]} · FinanceBud`;
  const chat = $('#chat');
  if (chat) chat.scrollTop = chat.scrollHeight;
}
window.addEventListener('hashchange', () => { state.alertsOpen = false; state.mobileNav = false; render(); });

/* =========================================================
   Events
   ========================================================= */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) {
    if (state.mobileNav && e.target.closest('.side-link, .logo')) { state.mobileNav = false; render(); return; }
    if (state.alertsOpen && !e.target.closest('.alerts-panel')) { state.alertsOpen = false; render(); }
    return;
  }
  const act = el.dataset.act;
  if (el.tagName === 'INPUT' || el.tagName === 'SELECT') return; // handled on change
  switch (act) {
    case 'alerts': state.alertsOpen = !state.alertsOpen; state.readAlerts = true; render(); break;
    case 'close-alerts': state.alertsOpen = false; break;
    case 'side-toggle':
      state.sideCollapsed = !state.sideCollapsed; store.set('side', state.sideCollapsed); render();
      $('[data-act="side-toggle"]').focus();
      break;
    case 'mobile-nav':
      state.mobileNav = !state.mobileNav; render();
      if (state.mobileNav) $('#sidebar .side-close').focus(); else $('.menu-btn').focus();
      break;
    case 'theme-toggle': state.theme = resolvedTheme() === 'dark' ? 'light' : 'dark'; store.set('theme', state.theme); render(); break;
    case 'theme': state.theme = el.dataset.v; store.set('theme', state.theme); render(); break;
    case 'plan':
      state.plan = el.dataset.v; store.set('plan', state.plan);
      if (state.plan === 'free') state.view = 'me';
      render(); toast(state.plan === 'free' ? 'Now viewing the Free plan' : state.plan === 'trial' ? 'Premium trial on: 14 days, no card' : 'Premium on');
      break;
    case 'view':
      if (el.dataset.v === 'household' && !isPremium()) { upgradeModal(); break; }
      state.view = el.dataset.v; render(); break;
    case 'month': state.month = el.dataset.m; state.search = ''; render(); break;
    case 'upgrade': upgradeModal(); break;
    case 'start-trial': state.plan = 'trial'; store.set('plan', 'trial'); closeModal(); render(); toast('Premium trial started. Enjoy!'); break;
    case 'modal-close': closeModal(); break;
    case 'modal-close-bg': if (e.target === el) closeModal(); break;
    case 'link': linkModal('pick'); break;
    case 'pick-inst': {
      const name = el.dataset.name, type = el.dataset.type;
      linkModal('connecting', name);
      setTimeout(() => {
        const bal = { bank: 3150, card: -420, invest: 12600, crypto: 2300, loan: -18200 }[type];
        const labels = { bank: 'Checking', card: 'Credit Card', invest: 'Brokerage', crypto: 'Wallet', loan: 'Loan' };
        accounts.splice(accounts.findIndex(a => a.owner === 'alex'), 0, { id: 'new' + Date.now(), name: `${name} ${labels[type]}`, inst: name, type, bal, mask: String(1000 + Math.floor(Math.random() * 8999)), owner: 'me', shared: false });
        closeModal(); render(); toast(`${name} linked. Balances and 90 days of transactions imported.`);
      }, 1600);
      break;
    }
    case 'reconnect': {
      const a = accounts.find(x => x.id === el.dataset.id);
      linkModal('connecting', a.inst);
      setTimeout(() => { delete a.status; closeModal(); render(); toast(`${a.inst} reconnected and up to date.`); }, 1400);
      break;
    }
    case 'add-asset': assetModal(); break;
    case 'del-budget': delete state.budgets[el.dataset.cat]; render(); toast(`${el.dataset.cat} budget removed`); break;
    case 'goal-add': { const g = state.goals.find(x => x.id === Number(el.dataset.id)); g.saved = Math.min(g.target, g.saved + Number(el.dataset.amt)); render(); toast(`Added ${money(Number(el.dataset.amt))} to ${g.name}`); break; }
    case 'goal-del': state.goals = state.goals.filter(x => x.id !== Number(el.dataset.id)); render(); break;
    case 'sub-review': state.subsReview[el.dataset.name] = el.dataset.v; render(); toast(el.dataset.v === 'keep' ? `Keeping ${el.dataset.name}` : `We'll remind you to cancel ${el.dataset.name} before ${fmtDate(nextDue(RECURRING.find(r => r.name === el.dataset.name).day))}`); break;
    case 'ai-on': state.aiOn = true; store.set('aiOn', true); render(); break;
    case 'ai-off': state.aiOn = false; state.chat = []; store.set('aiOn', false); render(); toast('Assistant turned off'); break;
    case 'ask': ask(el.dataset.q); break;
    case 'toast': toast(el.dataset.msg); break;
    case 'delete-all':
      openModal(`<h2>Delete all your data?</h2><p class="muted">This disconnects every account, revokes FinanceBud's access at each bank, and permanently deletes your data within 30 days. It can't be undone.</p>
        <div class="modal-actions"><button class="btn" data-act="modal-close">Keep my data</button><button class="btn btn-primary" data-act="delete-confirm" style="background:var(--bad);border-color:var(--bad);color:#0B0D12">Delete everything</button></div>`);
      break;
    case 'delete-confirm': closeModal(); toast('Demo only: nothing was deleted. The real app would confirm by email.'); break;
    default: break;
  }
});

document.addEventListener('change', e => {
  const el = e.target;
  const act = el.dataset && el.dataset.act;
  if (act === 'recat') {
    const t = state.tx.find(x => x.id === Number(el.dataset.id));
    const same = state.tx.filter(x => x.merchant === t.merchant && x.cat === t.cat);
    same.forEach(x => { x.cat = el.value; });
    render();
    toast(same.length > 1 ? `Moved ${same.length} ${t.merchant} transactions to ${el.value}, and future ones too` : `${t.merchant} moved to ${el.value}`);
  } else if (act === 'limit') {
    const v = Math.max(0, Number(el.value) || 0);
    state.budgets[el.dataset.cat] = v; render(); toast(`${el.dataset.cat} budget set to ${money(v)}`);
  } else if (act === 'share') {
    const a = accounts.find(x => x.id === el.dataset.id);
    a.shared = el.checked; render();
    toast(a.shared ? `${a.name} is now in the household view` : `${a.name} removed from the household view, including its history`);
  } else if (act === 'email') {
    state.emailAlerts[el.dataset.k] = el.checked; toast('Email alert settings saved');
  }
});

document.addEventListener('input', e => {
  if (e.target.id === 'tx-search') { state.search = e.target.value; $('#tx-body').innerHTML = txRows(); }
  if (e.target.id === 'inst-search') { $('#inst-grid').innerHTML = instButtons(e.target.value); }
});

document.addEventListener('submit', e => {
  const form = e.target.closest('[data-form]');
  if (!form) return;
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form).entries());
  switch (form.dataset.form) {
    case 'add-budget': state.budgets[d.cat] = Number(d.limit); render(); toast(`${d.cat} budget added`); break;
    case 'add-goal':
      state.goals.push({ id: Date.now(), name: d.name.trim() || 'New goal', target: Number(d.target), saved: Number(d.saved || 0), date: d.date, shared: !!d.shared });
      render(); toast(`Goal "${d.name}" created`); break;
    case 'add-asset': {
      const v = Math.abs(Number(d.val) || 0);
      accounts.splice(accounts.findIndex(a => a.owner === 'alex'), 0, { id: 'm' + Date.now(), name: d.name.trim(), inst: 'Added by you', type: d.kind, bal: d.kind === 'loan' ? -v : v, mask: '', owner: 'me', shared: false, manual: true });
      closeModal(); render(); toast(`${d.name} added`); break;
    }
    case 'chat': { const q = d.q.trim(); if (q) ask(q); break; }
    default: break;
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if ($('#modal-root').innerHTML) closeModal();
    else if (state.mobileNav) { state.mobileNav = false; render(); $('.menu-btn').focus(); }
    else if (state.alertsOpen) { state.alertsOpen = false; render(); }
  }
});

function ask(q) {
  state.chat.push({ who: 'me', text: q });
  render();
  setTimeout(() => { state.chat.push({ who: 'bot', text: answer(q) }); render(); const i = $('.chat-form input'); if (i) i.focus(); }, 450);
}

render();
})();
