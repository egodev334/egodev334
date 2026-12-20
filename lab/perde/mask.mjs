// Each run has its own dictionary. Never serialize it or include values in errors.
export function mask(input) {
  const labels = new Map();
  const counts = {};
  function label(kind, value) {
    if (!value || /^<(?:EMAIL|IP|SECRET|COOKIE)_\d+>$/.test(value)) return value;
    counts[kind] = (counts[kind] ?? 0) + 1;
    if (!labels.has(kind)) labels.set(kind, new Map());
    const seen = labels.get(kind);
    if (!seen.has(value)) seen.set(value, '<' + kind + '_' + (seen.size + 1) + '>');
    return seen.get(value);
  }

  // Match whole HTTP header values first. Cookies may contain multiple fields.
  const headers = /(^[ \t]*(?:set-cookie|cookie|(?:proxy-)?authorization)[ \t]*:[ \t]*)([^\r\n]+)/gim;
  const fields = /((?<![\w-])["']?(?:[\w-]+[_-])?(?:password|passwd|pwd|secret|token|api[_-]?key|accessToken|refreshToken|clientSecret|authorization|cookie|set-cookie)["']?[ \t]*[:=][ \t]*)("(?:[^"\\\r\n]|\\[^\r\n])*"|'(?:[^'\\\r\n]|\\[^\r\n])*'|["'][^\r\n]*|(?:bearer|basic)[ \t]+[^\s,;&}]+|[^\s,;&}]+)/gi;
  const email = /(?<![a-z0-9._%+-])[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;
  const ipv4 = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;

  const text = input
    .replace(headers, (_, key, value) =>
      key + label(/cookie/i.test(key) ? 'COOKIE' : 'SECRET', value))
    .replace(fields, (_, key, raw) => {
      const q = raw[0];
      const quoted = (q === '"' || q === "'") && raw.length > 1 && raw.endsWith(q);
      const value = quoted ? raw.slice(1, -1) : raw;
      const masked = label(/cookie/i.test(key) ? 'COOKIE' : 'SECRET', value);
      return key + (quoted ? q + masked + q : masked);
    })
    .replace(email, value => label('EMAIL', value))
    .replace(ipv4, value => value.split('.').every(part => Number(part) <= 255)
      ? label('IP', value) : value);
  return { text, counts };
}
