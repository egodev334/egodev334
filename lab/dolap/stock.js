'use strict';

const Stock = (() => {
  // Local calendar day for the user. Compute distances at UTC midnight to avoid DST jumps.
  function today(now = new Date()) {
    const pad = n => String(n).padStart(2, '0');
    return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-');
  }
  function day(s) {
    const d = new Date(s + 'T00:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || s.startsWith('0000') ||
        !Number.isFinite(+d) || d.toISOString().slice(0, 10) !== s) {
      throw new Error('Geçerli bir tarih gir.');
    }
    return +d / 86400000;
  }
  function after(date, days) {
    return new Date((day(date) + days) * 86400000).toISOString().slice(0, 10);
  }
  function item(id, name, quantity, date) {
    if (!name.trim() || name.length > 50) throw new Error('Ürün adı 1–50 karakter olmalı.');
    if (quantity.length > 24) throw new Error('Miktarı kısalt.');
    day(date);
    return { id, name: name.trim(), quantity: quantity.trim() || '1 adet', date };
  }
  function lists(items, date) {
    const base = day(date);
    const active = items.filter(i => !i.status)
      .map(i => ({ ...i, days: day(i.date) - base }))
      .sort((a, b) => a.days - b.days || a.name.localeCompare(b.name, 'tr'));
    const history = items.filter(i => i.status)
      .sort((a,b) => b.closedAt - a.closedAt);
    const soon = active.filter(i => i.days >= 0 && i.days <= 2);
    return { active, history, soon };
  }
  function finish(items, id, action, now = new Date()) {
    const index = items.findIndex(i => i.id === id);
    const entry = items[index];
    if (!entry) throw new Error('Ürün bulunamadı.');
    const copy = items.slice();
    if (action === 'undo' && entry.status) {
      copy[index] = item(id, entry.name, entry.quantity, entry.date);
    } else {
      const expired = day(entry.date) < day(today(now));
      if (entry.status || action !== (expired ? 'removed' : 'used')) {
        throw new Error('Tarih değişti. Listeyi tekrar kontrol et.');
      }
      copy[index] = { ...entry, status: action, closedAt: now.getTime() };
    }
    return copy;
  }
  function example(date) {
    return [
      ['Süzme yoğurt', '400 g', 0], ['Ispanak', '1 demet', 1],
      ['Çilek', '250 g', 2], ['Taze süt', '1 litre', 4],
      ['Yumurta', '6 adet', 9], ['Krema', '1 kutu', -1]
    ].map(([name, quantity, n], i) => item('demo-' + i, name, quantity, after(date, n)));
  }
  return { today, day, after, item, lists, finish, example };
})();
if (typeof module !== 'undefined') module.exports = Stock;
