const { test } = require('node:test');
const assert = require('node:assert/strict');
const { day, after, today, item, example, lists, finish } = require('./stock.js');

const date = '2026-12-31';
const now = new Date(2026, 11, 31, 23, 59);
const stock = example(date);

test('öncelik yalnızca bugün, yarın ve ertesi gün', () => {
  const { active, soon, history } = lists(stock, date);
  assert.deepEqual(active.map(i => i.days), [-1, 0, 1, 2, 4, 9]);
  assert.deepEqual(soon.map(i => i.name), ['Süzme yoğurt', 'Ispanak', 'Çilek']);
  assert.equal(history.length, 0);
});
test('yeni yıla geçerken yerel gün esas alınır', () => {
  assert.equal(today(now), date);
  assert.equal(after(date, 1), '2027-01-01');
  assert.equal(today(new Date(+now + 60000)), '2027-01-01');
  assert.deepEqual(lists(stock, '2027-01-01').soon.map(i => i.days), [0, 1]);
});
test('artık günde tarih doğrulama', () => {
  assert.equal(after('2028-02-28', 1), '2028-02-29');
  for (const d of ['2026-02-29', '2026-04-31', '0000-01-01', '', '31.12.2026']) {
    assert.throws(() => day(d));
  }
});
test('boş ad reddedilir, miktar boşsa bir adet varsayılır', () => {
  assert.throws(() => item('a', '  ', '', date));
  assert.throws(() => item('a', 'a'.repeat(51), '10 g', date));
  assert.throws(() => item('a', 'Kek', '1'.repeat(25), date));
  assert.equal(item('a', ' Süt ', ' ', date).quantity, '1 adet');
});
test('süresi dolmuş ürün tüketim olarak kaydedilemez', () => {
  const old = stock.at(-1).id;
  assert.throws(() => finish(stock, old, 'used', now));
  const result = lists(finish(stock, old, 'removed', now), date);
  assert.equal(result.history[0].status, 'removed');
  assert.equal(result.active.length, 5);
});
test('gece yarısından sonra eski düğme yeniden denetlenir', () => {
  assert.throws(() => finish(stock, stock[0].id, 'used', new Date(+now + 60000)));
});
test('tüketim işlemi geri alınabilir, özgün liste korunur', () => {
  const result = finish(stock, stock[0].id, 'used', now);
  assert.equal(lists(result, date).soon.length, 2);
  assert.equal(result[0].closedAt, +now);
  assert.equal(stock[0].status, undefined);
  assert.throws(() => finish(result, stock[0].id, 'used', now));
  assert.deepEqual(finish(result, stock[0].id, 'undo', now), stock);
});
test('aynı adlı iki paket birbirinden bağımsızdır', () => {
  const pair = [item('1', 'Süt', '1 L', date), item('2', 'Süt', '1 L', date)];
  const once = finish(pair, '2', 'used', now);
  assert.equal(lists(once, date).active[0].id, '1');
  const twice = finish(once, '1', 'used', new Date(+now + 1000));
  const { history, active } = lists(twice, date);
  assert.deepEqual(history.map(i => i.id), ['1', '2']);
  assert.equal(active.length, 0);
});
