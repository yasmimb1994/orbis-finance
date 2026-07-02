import { uid, money, byDate, formData, fillForm, resetForm, renderSelectOptions, makeTable, filterRows, sortRows, notify, confirmDelete, exportCSV, exportPDF, toolbar, todayISO } from './utils.js';

const categories = ['Moradia', 'Energia', 'Água', 'Internet', 'Telefone', 'Transporte', 'Saúde', 'Educação', 'Assinaturas', 'Outros'];
const columns = [
  { key: 'categoria', label: 'Categoria' },
  { key: 'valor', label: 'Valor', format: money },
  { key: 'vencimento', label: 'Vencimento', format: byDate },
  { key: 'pago', label: 'Pago' },
  { key: 'observacao', label: 'Observação' }
];

export function renderDespesas(app) {
  const rows = sortRows(filterRows(app.data.despesas, app.search.despesas || '', ['categoria', 'observacao', 'pago']), app.sort.despesas);
  const upcoming = app.data.despesas.filter(item => item.pago !== 'Sim' && item.vencimento >= todayISO()).slice(0, 5);
  const late = app.data.despesas.filter(item => item.pago !== 'Sim' && item.vencimento < todayISO());
  const root = document.getElementById('despesas');
  root.innerHTML = `
    <div class="insight-row">
      <div class="metric alert"><span>Contas atrasadas</span><strong>${late.length}</strong></div>
      <div class="metric"><span>Próximos vencimentos</span><strong>${upcoming.length}</strong></div>
    </div>
    <div class="module-grid">
      <form class="panel form-panel" id="despesasForm">
        <h2>Novo gasto fixo</h2>
        <input type="hidden" name="id">
        <label>Categoria<select name="categoria">${renderSelectOptions(categories)}</select></label>
        <label>Valor<input required type="number" min="0" step="0.01" name="valor"></label>
        <label>Data de vencimento<input required type="date" name="vencimento"></label>
        <label>Pago<select name="pago"><option>Não</option><option>Sim</option></select></label>
        <label>Observação<textarea name="observacao" rows="3"></textarea></label>
        <button class="button primary" type="submit">Salvar gasto</button>
      </form>
      <section class="panel list-panel" id="despesasExport">
        <div class="panel-head"><h2>Gastos fixos</h2><select data-sort="despesas"><option value="">Ordenar</option><option value="vencimento">Vencimento</option><option value="categoria">Categoria</option><option value="valor">Valor</option></select></div>
        ${toolbar('despesas')}
        ${makeTable({ columns, rows, actions: row => `<button data-edit-despesa="${row.id}">Editar</button><button data-delete-despesa="${row.id}">Excluir</button>` })}
      </section>
    </div>`;

  document.getElementById('despesasForm').onsubmit = event => save(event, app);
  root.querySelectorAll('[data-edit-despesa]').forEach(btn => btn.onclick = () => fillForm(document.getElementById('despesasForm'), app.data.despesas.find(row => row.id === btn.dataset.editDespesa)));
  root.querySelectorAll('[data-delete-despesa]').forEach(btn => btn.onclick = () => remove(btn.dataset.deleteDespesa, app));
}

function save(event, app) {
  event.preventDefault();
  const form = event.currentTarget;
  const item = { ...formData(form), id: form.elements.id.value || uid() };
  const index = app.data.despesas.findIndex(row => row.id === item.id);
  index >= 0 ? app.data.despesas[index] = item : app.data.despesas.push(item);
  app.persist('Gasto fixo salvo.');
  resetForm(form);
}

function remove(id, app) {
  if (!confirmDelete('este gasto')) return;
  app.data.despesas = app.data.despesas.filter(row => row.id !== id);
  app.persist('Gasto excluído.');
}

export const despesasExports = {
  csv: app => exportCSV('gastos-fixos-orbis-finance', app.data.despesas),
  pdf: () => exportPDF('Gastos Fixos', 'despesasExport')
};

