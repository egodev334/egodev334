import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mask } from './mask.mjs';

function run(input, ...args) {
  return spawnSync(process.execPath, ['perde.mjs', ...args], {
    cwd: import.meta.dirname, input, encoding: 'utf8'
  });
}

test('tekrarları ilişkilendirir, farklı çalıştırmalarda sözlüğü sıfırlar', () => {
  assert.deepEqual(mask('a+b@example.org b@test.net a+b@example.org'), {
    text: '<EMAIL_1> <EMAIL_2> <EMAIL_1>', counts: { EMAIL: 3 }
  });
  assert.equal(mask('b@test.net').text, '<EMAIL_1>');
});

test('IP bağlantı noktasını, CRLF ve geçersiz adresleri korur', () => {
  assert.equal(mask('192.0.2.2:443\r\n900.1.2.3 192.0.2.2').text, '<IP_1>:443\r\n900.1.2.3 <IP_1>');
});

test('HTTP başlıklarının tamamını gizler, ikinci geçişte yeniden saymaz', () => {
  const result = mask('Authorization: Basic demo\nCookie: a=1; b=2\nSet-Cookie: sid=3; Secure');
  assert.equal(result.text, 'Authorization: <SECRET_1>\nCookie: <COOKIE_1>\nSet-Cookie: <COOKIE_2>');
  assert.deepEqual(result.counts, { SECRET: 1, COOKIE: 2 });
  assert.deepEqual(mask(result.text), { text: result.text, counts: {} });
});

test('JSON dizesindeki boşluk ve kaçışları işler', () => {
  const data = { password: 'not "real"', apiKey: 'two words', user: 'u@example.com', ok: true };
  assert.deepEqual(JSON.parse(mask(JSON.stringify(data)).text), {
    password: '<SECRET_1>', apiKey: '<SECRET_2>', user: '<EMAIL_1>', ok: true
  });
});

test('sorgu parametrelerini ve ortam değişkenlerini işler', () => {
  assert.equal(mask('/?access_token=abc&x=3\nSERVICE_API_KEY=abc\npwd=xyz').text,
    '/?access_token=<SECRET_1>&x=3\nSERVICE_API_KEY=<SECRET_1>\npwd=<SECRET_2>');
});

test('eksik tırnakta kalan satırı gizler', () => {
  assert.equal(mask('password="two words\nok').text, 'password=<SECRET_1>\nok');
});

test('normal UTF-8 metni ve boş girdiyi değiştirmez', () => {
  for (const s of ['', 'İstek başarılı ✓\nretries=3\n']) assert.deepEqual(mask(s), { text: s, counts: {} });
});

test('kontrol kipi çıktıya kayıt dökmez', () => {
  const result = run('token=demo', '--check');
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.deepEqual(JSON.parse(result.stderr), { SECRET: 1 });
  assert.equal(run('ok', '--check').status, 0);
});

test('örnek dosyayı okur ve sayıları ayrı akışa yazar', () => {
  const result = run('', 'ornek.log', '--stats');
  assert.equal(result.status, 0);
  assert.deepEqual(JSON.parse(result.stderr), { EMAIL: 2, IP: 2, SECRET: 2 });
  assert.doesNotMatch(result.stdout, /example\.org|192\.0|demo-only|sample-only/);
  assert.match(result.stdout, /view=short status=503/);
});

test('var olan çıktıyı korur', t => {
  const dir = mkdtempSync(join(tmpdir(), 'perde-'));
  const path = join(dir, 'test.log');
  t.after(() => { unlinkSync(path); rmdirSync(dir); });
  assert.equal(run('token=abc', '-o', path).status, 0);
  assert.equal(run('overwritten', '-o', path).status, 2);
  assert.equal(readFileSync(path, 'utf8'), 'token=<SECRET_1>');
});

test('ikili dosya ve hatalı komut güvenli biçimde durur', () => {
  for (const result of [run(Buffer.from([255])), run('a\0b'), run('', '--bad'), run('', '-o')]) {
    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
  }
});
