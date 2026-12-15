export function plural(n, [one, few, many]) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

export function phoneDigits(raw) {
  let d = raw.replace(/\D/g, '');
  if (raw.trim().startsWith('+7')) d = d.slice(1);
  else if (d.length === 11 && /^[78]/.test(d)) d = d.slice(1);
  return d.slice(0, 10);
}

export function formatPhone(d) {
  if (!d) return '';
  let out = '+7 (' + d.slice(0, 3);
  if (d.length > 3) out += ') ' + d.slice(3, 6);
  if (d.length > 6) out += '-' + d.slice(6, 8);
  if (d.length > 8) out += '-' + d.slice(8, 10);
  return out;
}
