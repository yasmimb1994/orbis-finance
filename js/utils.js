export const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const dateFormat = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' });

export const uid = () => crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
export const money = value => currency.format(Number(value || 0));
export const number = value => Number(value || 0);
export const todayISO = () => new Date().toISOString().slice(0, 10);
export const byDate = value => value ? dateFormat.format(new Date(`${value}T00:00:00Z`)) : '-';

export function sum(items, field = 'valor') {
  return items.reduce((total, item) => total + number(item[field]), 0);
}

export function groupSum(items, key, field = 'valor') {
  return items.reduce((groups, item) => {
    const label = item[key] || 'Sem categoria';
    groups[label] = (groups[label] || 0) + number(item[field]);
    return groups;
  }, {});
}

export function progress(current, target) {
  if (!number(target)) return 0;
  return Math.min(100, Math.round((number(current) / number(target)) * 100));
}

export function notify(message, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  setTimeout(() => toast.className = 'toast', 2800);
}

export function confirmDelete(label = 'este registro') {
  return confirm(`Deseja excluir ${label}?`);
}

export function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

export function fillForm(form, item) {
  Object.entries(item).forEach(([key, value]) => {
    if (form.elements[key]) form.elements[key].value = value;
  });
}

export function resetForm(form) {
  form.reset();
  form.dataset.editing = '';
}

export function renderSelectOptions(options) {
  return options.map(option => `<option value="${option}">${option}</option>`).join('');
}

export function exportCSV(filename, rows) {
  if (!rows.length) return notify('Nao ha dados para exportar.', 'warning');
  const headers = Object.keys(rows[0]);
  const csv = [headers.join(';'), ...rows.map(row => headers.map(key => `"${String(row[key] ?? '').replaceAll('"', '""')}"`).join(';'))].join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
  downloadBlob(blob, `${filename}.csv`);
}

export function exportPDF(title, elementId) {
  const source = document.getElementById(elementId);
  const win = window.open('', '_blank');
  win.document.write(`<html><head><title>${title}</title><link rel="stylesheet" href="css/style.css"></head><body><main class="print-page">${source.innerHTML}</main><script>window.print();</script></body></html>`);
  win.document.close();
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function makeTable({ columns, rows, actions = () => '' }) {
  // Atributos data-label permitem transformar tabelas em cards no mobile via CSS.
  const body = rows.length
    ? rows.map(row => `<tr>${columns.map(col => `<td data-label="${col.label}">${col.format ? col.format(row[col.key], row) : row[col.key] || '-'}</td>`).join('')}<td class="row-actions">${actions(row)}</td></tr>`).join('')
    : `<tr><td colspan="${columns.length + 1}" class="empty">Nenhum registro encontrado.</td></tr>`;

  return `<div class="table-wrap"><table><thead><tr>${columns.map(col => `<th>${col.label}</th>`).join('')}<th>Acoes</th></tr></thead><tbody>${body}</tbody></table></div>`;
}

export function filterRows(rows, query, fields) {
  const text = query.trim().toLowerCase();
  if (!text) return rows;
  return rows.filter(row => fields.some(field => String(row[field] || '').toLowerCase().includes(text)));
}

export function sortRows(rows, sortKey) {
  if (!sortKey) return rows;
  return [...rows].sort((a, b) => String(a[sortKey] || '').localeCompare(String(b[sortKey] || ''), 'pt-BR', { numeric: true }));
}

export function chart(canvasId, type, labels, data, label, extra = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || !window.Chart) return null;
  // Destrói o gráfico anterior para evitar sobreposição ao re-renderizar módulos.
  const previous = Chart.getChart(canvas);
  if (previous) previous.destroy();
  return new Chart(canvas, {
    type,
    data: {
      labels,
      datasets: [{
        label,
        data,
        borderColor: '#14B889',
        backgroundColor: extra.colors || ['#14B889', '#E05252', '#D9B56D', '#2E8AA6', '#F8FAFC', '#6B7C86'],
        tension: 0.35,
        fill: type === 'line'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#DDE8EE' } } },
      scales: type === 'doughnut' ? {} : {
        x: { ticks: { color: '#9EB2BF' }, grid: { color: 'rgba(255,255,255,.06)' } },
        y: { ticks: { color: '#9EB2BF' }, grid: { color: 'rgba(255,255,255,.06)' } }
      }
    }
  });
}

export function toolbar(moduleName, placeholder = 'Pesquisar') {
  return `<div class="toolbar">
    <input class="search-input" data-search="${moduleName}" placeholder="${placeholder}">
    <button class="button ghost" data-export="${moduleName}">Excel</button>
    <button class="button ghost" data-pdf="${moduleName}">PDF</button>
  </div>`;
}
