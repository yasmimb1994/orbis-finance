import { uid, money, byDate, formData, fillForm, resetForm, renderSelectOptions, makeTable, filterRows, sortRows, confirmDelete, groupSum, chart, exportCSV, exportPDF, toolbar } from './utils.js';

const types = ['Tesouro Direto', 'CDB', 'LCI', 'LCA', 'ETF', 'FIIs', 'Fundos', 'Ações', 'Criptomoedas', 'Outros'];
const columns = [
  { key: 'valor', label: 'Valor investido', format: money },
  { key: 'tipo', label: 'Tipo' },
  { key: 'carteira', label: 'Carteira' },
  { key: 'corretora', label: 'Corretora' },
  { key: 'data', label: 'Data', format: byDate },
  { key: 'liquidez', label: 'Liquidez' },
  { key: 'rentabilidade', label: 'Rentabilidade' }
];

export function renderInvestimentos(app) {
  const rows = sortRows(filterRows(app.data.investimentos, app.search.investimentos || '', ['tipo', 'carteira', 'corretora']), app.sort.investimentos);
  const grouped = groupSum(app.data.investimentos, 'tipo', 'valor');
  const root = document.getElementById('investimentos');
  root.innerHTML = `
    <div class="module-grid">
      <form class="panel form-panel" id="investimentosForm">
        <h2>Novo investimento</h2>
        <input type="hidden" name="id">
        <label>Valor investido<input required type="number" min="0" step="0.01" name="valor"></label>
        <label>Tipo<select name="tipo">${renderSelectOptions(types)}</select></label>
        <label>Carteira<input name="carteira"></label>
        <label>Corretora<input name="corretora"></label>
        <label>Data<input required type="date" name="data"></label>
        <label>Liquidez<input name="liquidez"></label>
        <label>Rentabilidade<input name="rentabilidade"></label>
        <label>Observações<textarea name="observacoes" rows="3"></textarea></label>
        <button class="button primary" type="submit">Salvar investimento</button>
      </form>
      <section class="panel list-panel" id="investimentosExport">
        <div class="panel-head"><h2>Investimentos</h2><select data-sort="investimentos"><option value="">Ordenar</option><option value="data">Data</option><option value="tipo">Tipo</option><option value="valor">Valor</option></select></div>
        <div class="metric"><span>Total investido</span><strong>${money(app.data.investimentos.reduce((t, i) => t + Number(i.valor || 0), 0))}</strong></div>
        <div class="chart-box small"><canvas id="investimentosChart"></canvas></div>
        ${toolbar('investimentos')}
        ${makeTable({ columns, rows, actions: row => `<button data-edit-invest="${row.id}">Editar</button><button data-delete-invest="${row.id}">Excluir</button>` })}
      </section>
    </div>`;

  document.getElementById('investimentosForm').onsubmit = event => save(event, app);
  root.querySelectorAll('[data-edit-invest]').forEach(btn => btn.onclick = () => fillForm(document.getElementById('investimentosForm'), app.data.investimentos.find(row => row.id === btn.dataset.editInvest)));
  root.querySelectorAll('[data-delete-invest]').forEach(btn => btn.onclick = () => remove(btn.dataset.deleteInvest, app));
  chart('investimentosChart', 'doughnut', Object.keys(grouped), Object.values(grouped), 'Investimentos');
}

function save(event, app) {
  event.preventDefault();
  const form = event.currentTarget;
  const item = { ...formData(form), id: form.elements.id.value || uid() };
  const index = app.data.investimentos.findIndex(row => row.id === item.id);
  index >= 0 ? app.data.investimentos[index] = item : app.data.investimentos.push(item);
  app.persist('Investimento salvo.');
  resetForm(form);
}

function remove(id, app) {
  if (!confirmDelete('este investimento')) return;
  app.data.investimentos = app.data.investimentos.filter(row => row.id !== id);
  app.persist('Investimento excluído.');
}

export const investimentosExports = {
  csv: app => exportCSV('investimentos-orbis-finance', app.data.investimentos),
  pdf: () => exportPDF('Investimentos', 'investimentosExport')
};

