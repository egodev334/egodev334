'use strict';

const $ = s => document.querySelector(s);
const form = $('#editor');
const dialog = $('dialog');
const key = 'eg4dev.dolap.v1';
let data = [], demo = null, tab = 'active', priority = false, editing, current;
let writable = true;
const items = () => demo ?? data;
const format = (date, opts) => new Intl.DateTimeFormat('tr-TR', opts).format(date);
const short = date => format(new Date(date + 'T12:00:00Z'),
  { day:'numeric', month:'short', year:'numeric', timeZone:'UTC' });

function warn() {
  writable = false;
  $('#warning').hidden = false;
  $('#warning').textContent = 'Yerel kayıt kullanılamıyor. Yeni değişiklikler sayfa kapanınca kaybolur.';
  $('#storage').textContent = 'Geçici oturum';
}
try {
  const saved = JSON.parse(localStorage.getItem(key) ?? '[]');
  for (const i of saved) {
    Stock.item(i.id, i.name, i.quantity, i.date);
    if (typeof i.id !== 'string' || (i.status && !Number.isFinite(i.closedAt))) throw Error();
  }
  if (!Array.isArray(saved)) throw Error();
  data = saved;
} catch { warn(); }

function save(next) {
  if (demo) demo = next;
  else {
    data = next;
    if (writable) {
      try { localStorage.setItem(key, JSON.stringify(data)); } catch { warn(); }
    }
  }
}
function node(tag, content, cls) {
  const el = document.createElement(tag);
  el.textContent = content;
  if (cls) el.className = cls;
  return el;
}
function show(tabName, onlySoon = false) {
  tab = tabName;
  priority = onlySoon;
  $('#query').value = '';
  render();
}
function openEditor(entry) {
  editing = entry?.id;
  form.reset();
  $('#title').textContent = entry ? 'Ürünü düzenle' : 'Ürün ekle';
  $('#error').textContent = '';
  if (entry) {
    form.elements.product.value = entry.name;
    form.elements.quantity.value = entry.quantity;
    form.elements.expiry.value = entry.date;
  }
  dialog.showModal();
}
function row(i) {
  const el = node('article', '');
  const expired = i.days < 0;
  const action = i.status ? 'undo' : expired ? 'removed' : 'used';
  const text = { used: 'Tükettim', removed: 'Listeden çıkar', undo: 'Geri al' }[action];
  const info = node('div', '', 'info');
  info.append(node('h3', i.name), node('span', i.quantity));
  const details = node('div', '', 'details');
  const state = i.status ? (i.status === 'used' ? 'Tüketildi' : 'Çıkarıldı')
    : expired ? 'Tarihi geçti' : ['Bugün', 'Yarın', '2 gün kaldı'][i.days] || i.days + ' gün kaldı';
  const cls = expired ? 'expired' : i.days <= 2 ? 'urgent' : 'normal';
  details.append(node('strong', state, cls),
    node('span', short(i.status ? Stock.today(new Date(i.closedAt)) : i.date)));
  const buttons = node('div', '', 'buttons');
  if (!i.status) {
    const edit = node('button', '', 'edit');
    edit.setAttribute('aria-label', i.name + ' düzenle');
    edit.title = 'Düzenle';
    edit.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4"/></svg>';
    edit.onclick = () => openEditor(i);
    buttons.append(edit);
  }
  const button = node('button', text, 'action');
  button.setAttribute('aria-label', i.name + ' · ' + text);
  button.onclick = () => {
    try {
      save(Stock.finish(items(), i.id, action));
      render(i.name + (i.status ? ' dolaba geri alındı.' : ' geçmişe taşındı.'));
    } catch (e) { render(e.message); }
  };
  buttons.append(button);
  el.append(info, details, buttons);
  return el;
}
function render(message = '') {
  current = Stock.today();
  const { active, history, soon } = Stock.lists(items(), current);
  $('#today').textContent = format(new Date(), { day:'numeric', month:'long', weekday:'long' });
  $('#demoBar').hidden = !demo;
  $('#storage').textContent = demo ? 'Örnek kayıtlar saklanmaz.' :
    writable ? 'Kayıtlar bu tarayıcıda saklanır.' : 'Geçici oturum';
  $('#summary').textContent = !active.length ? 'Ürün ekledikçe en yakın tarihleri burada göreceksin.'
    : !soon.length ? 'Bu üç gün içinde tarihi dolacak ürün yok.'
    : soon.slice(0, 3).map(i => i.name).join(' · ') + (soon.length > 3 ? ' ve ' + (soon.length-3) + ' ürün daha' : '');
  if (!soon.length) priority = false;
  $('#priority').hidden = !soon.length;
  $('#priority').textContent = priority ? 'Tüm ürünleri göster →' : 'Yaklaşanları göster (' + soon.length + ') →';
  $('#active span').textContent = active.length;
  $('#history span').textContent = history.length;
  for (const name of ['active','history']) $('#'+name).setAttribute('aria-pressed', name === tab);
  const query = $('#query').value.trim().toLocaleLowerCase('tr');
  const source = tab === 'history' ? history : priority ? soon : active;
  const visible = source.filter(i => i.name.toLocaleLowerCase('tr').includes(query));
  $('#list').replaceChildren(...visible.map(row));
  $('#notice').textContent = message || (priority ? 'Yalnızca yaklaşan tarihler gösteriliyor.' : '');
  $('#empty').hidden = visible.length > 0;
  $('#empty h2').textContent = query ? 'Eşleşme yok' : tab === 'history' ? 'Henüz kayıt yok' : 'Dolabın boş';
  $('#empty p').textContent = query ? 'Başka bir ürün adı dene.' : tab === 'history'
    ? 'Tükettiğin ve listeden çıkardığın ürünleri burada bulabilirsin.'
    : 'İlk ürününü ekle veya örneklerle keşfet.';
  $('#tryDemo').hidden = !!demo || !!query || tab === 'history' || data.length > 0;
}
$('#add').onclick = () => openEditor();
$('#cancel').onclick = () => dialog.close();
$('#active').onclick = () => show('active');
$('#history').onclick = () => show('history');
$('#priority').onclick = () => show('active', !priority);
$('#query').oninput = () => render();
$('#tryDemo').onclick = () => { demo = Stock.example(Stock.today()); show('active'); };
$('#exitDemo').onclick = () => { demo = null; show('active'); };
for (const b of document.querySelectorAll('[data-days]')) {
  b.onclick = () => { form.elements.expiry.value = Stock.after(Stock.today(), Number(b.dataset.days)); };
}
form.onsubmit = e => {
  e.preventDefault();
  try {
    const fields = form.elements;
    const entry = Stock.item(editing ?? crypto.randomUUID(), fields.product.value,
      fields.quantity.value, fields.expiry.value);
    const next = editing ? items().map(i => i.id === editing ? entry : i) : [...items(), entry];
    save(next);
    dialog.close();
    show('active');
    $('#notice').textContent = entry.name + (editing ? ' güncellendi.' : ' eklendi.');
  } catch (err) { $('#error').textContent = err.message; }
};
function tick() { if (Stock.today() !== current) render(); }
window.addEventListener('focus', tick);
setInterval(tick, 30000);
render();
