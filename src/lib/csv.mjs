export function toCSV(rows, columns) {
  const cell = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [columns.map(([, label]) => cell(label)).join(',')];
  for (const r of rows) lines.push(columns.map(([key]) => cell(typeof key === 'function' ? key(r) : r[key])).join(','));
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}
