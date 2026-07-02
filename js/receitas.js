import { uid, money, byDate, formData, fillForm, resetForm, renderSelectOptions, makeTable, filterRows, sortRows, notify, confirmDelete, exportCSV, exportPDF, toolbar } from './utils.js';

const categories = ['Salário', 'Ajuda de custo', 'Freelancer', 'Hora extra', 'Cashback', 'Outro'];
const columns = [
  { key: 'valor', label: 'Valor', format: money },
  { key: 'categoria', label: 'Categoria' },
  { key: 'data', label: 'Data', format: byDate },
  { key: 'observacao', label: 'Observação' }
];

export function renderReceitas(app) {
  const rows = sortRows(filterRows(app.data.receitas, app.search.receitas || '', ['categoria', 'observacao', 'valor']), app.sort.receitas);
  const root = document.getElementById('receitas');
  root.innerHTML = `
    <div class="module-grid">
      <form class="panel form-panel" id="receitasForm">
        <h2>Nova receita</h2>
        <input type="hidden" name="id">
        <label>Valor<input required type="number" min="0" step="0.01" name="valor"></label>
        <label>Categoria<select name="categoria">${renderSelectOptions(categories)}</select></label>
        <label>Data<input required type="date" name="data"></label>
        <label>Observação<textarea name="observacao" rows="3"></textarea></label>
        <button class="button primary" type="submit">Salvar receita</button>
      </form>
      <section class="panel list-panel" id="receitasExport">
        <div class="panel-head"><h2>Receitas cadastradas</h2><select data-sort="receitas"><option value="">Ordenar</option><option value="data">Data</option><option value="categoria">Categoria</option><option value="valor">Valor</option></select></div>
        ${toolbar('receitas')}
        ${makeTable({ columns, rows, actions: row => `<button data-edit-receita="${row.id}">Editar</button><button data-delete-receita="${row.id}">Excluir</button>` })}
      </section>
    </div>`;

  document.getElementById('receitasForm').onsubmit = event => save(event, app);
  root.querySelectorAll('[data-edit-receita]').forEach(btn => btn.onclick = () => edit(btn.dataset.editReceita, app));
  root.querySelectorAll('[data-delete-receita]').forEach(btn => btn.onclick = () => remove(btn.dataset.deleteReceita, app));
}

function save(event, app) {
  event.preventDefault();
  const form = event.currentTarget;
  const item = { ...formData(form), id: form.elements.id.value || uid() };
  const index = app.data.receitas.findIndex(row => row.id === item.id);
  index >= 0 ? app.data.receitas[index] = item : app.data.receitas.push(item);
  app.persist('Receita salva.');
  resetForm(form);
}

function edit(id, app) {
  fillForm(document.getElementById('receitasForm'), app.data.receitas.find(row => row.id === id));
}

function remove(id, app) {
  if (!confirmDelete('esta receita')) return;
  app.data.receitas = app.data.receitas.filter(row => row.id !== id);
  app.persist('Receita excluída.');
}

export const receitasExports = {
  csv: app => exportCSV('receitas-orbis-finance', app.data.receitas),
  pdf: () => exportPDF('Receitas', 'receitasExport')
};

