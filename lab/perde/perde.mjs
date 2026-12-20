import { readFileSync, writeFileSync } from 'node:fs';
import { mask } from './mask.mjs';

const help = [
  'Perde · Destek kayıtlarını yerel olarak maskele',
  'node perde.mjs [girdi.log | -] [-o yeni.log] [--stats | --check]',
  'Girdi belirtilmezse standart girdi okunur. -o var olan dosyayı değiştirmez.',
  '--stats  Yalnızca tür ve eşleşme sayılarını stderr akışına yaz.',
  '--check  İçeriği yazdırma. Eşleşme varsa 1, yoksa 0 koduyla çık.',
].join('\n');

function main(args) {
  if (args.includes('--help') || args.includes('-h')) {
    console.log(help);
    return 0;
  }
  let file, out, check = false, stats = false;
  while (args.length) {
    const arg = args.shift();
    if (arg === '--stats') stats = true;
    else if (arg === '--check') check = true;
    else if (arg === '-o' && !out && args[0] && !args[0].startsWith('-')) out = args.shift();
    else if (!file && (arg === '-' || !arg.startsWith('-'))) file = arg;
    else throw new Error('usage');
  }
  if ((check && out) || (!file && process.stdin.isTTY)) throw new Error('usage');
  const bytes = readFileSync(file && file !== '-' ? file : 0);
  const input = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  if (input.includes('\0')) throw new Error('binary');
  const { text, counts } = mask(input);
  if (stats || check) console.error(JSON.stringify(counts));
  if (check) return Object.keys(counts).length ? 1 : 0;
  if (out) writeFileSync(out, text, { flag: 'wx', mode: 0o600 });
  else process.stdout.write(text);
  return 0;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  if (error.message === 'usage') console.error(help);
  else if (error.code === 'EEXIST') console.error('Çıktı dosyası zaten var. Yeni bir ad seçin.');
  else console.error('İşlem başarısız. UTF-8 metin dosyasını ve erişim izinlerini kontrol edin.');
  process.exitCode = 2;
}
