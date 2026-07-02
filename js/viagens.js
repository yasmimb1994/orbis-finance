import { uid, money, byDate, progress, formData, fillForm, resetForm, makeTable, filterRows, sortRows, confirmDelete, exportCSV, exportPDF, toolbar } from './utils.js';

export function renderViagens(app) {
  const rows = sortRows(filterRows(app.data.viagens, app.search.viagens || '', ['destino', 'observacoes']), app.sort.viagens);
  const root = document.getElementById('viagens');
  root.innerHTML = `
    <div class="module-grid">
      <form class="panel form-panel" id="viagensForm">
        <h2>Nova meta de viagem</h2>
        <input type="hidden" name="id">
        <label>Destino<input required name="destino"></label>
        <label>Meta financeira<input required type="number" min="0" step="0.01" name="meta"></label>
        <label>Valor guardado<input required type="number" min="0" step="0.01" name="guardado"></label>
        <label>Data prevista<input type="date" name="data"></label>
        <label>Observações<textarea name="observacoes" rows="3"></textarea></label>
        <button class="button primary" type="submit">Salvar viagem</button>
      </form>
      <section class="panel list-panel" id="viagensExport">
        <div class="panel-head"><h2>Férias / Viagens</h2><select data-sort="viagens"><option value="">Ordenar</option><option value="destino">Destino</option><option value="data">Data</option><option value="meta">Meta</option></select></div>
        ${toolbar('viagens')}
        ${makeTable({
          columns: [
            { key: 'destino', label: 'Destino' },
            { key: 'meta', label: 'Meta', format: money },
            { key: 'guardado', label: 'Guardado', format: money },
            { key: 'data', label: 'Data', format: byDate },
            { key: 'progresso', label: 'Progresso', format: (_, row) => `<div class="progress"><span style="width:${progress(row.guardado, row.meta)}%"></span></div>${progress(row.guardado, row.meta)}%` }
          ],
          rows,
          actions: row => `<button data-edit-trip="${row.id}">Editar</button><button data-delete-trip="${row.id}">Excluir</button>`
        })}
      </section>
    </div>`;

  document.getElementById('viagensForm').onsubmit = event => save(event, app);
  root.querySelectorAll('[data-edit-trip]').forEach(btn => btn.onclick = () => fillForm(document.getElementById('viagensForm'), app.data.viagens.find(row => row.id === btn.dataset.editTrip)));
  root.querySelectorAll('[data-delete-trip]').forEach(btn => btn.onclick = () => remove(btn.dataset.deleteTrip, app));
}

function save(event, app) {
  event.preventDefault();
  const form = event.currentTarget;
  const item = { ...formData(form), id: form.elements.id.value || uid() };
  const index = app.data.viagens.findIndex(row => row.id === item.id);
  index >= 0 ? app.data.viagens[index] = item : app.data.viagens.push(item);
  app.persist('Meta de viagem salva.');
  resetForm(form);
}

function remove(id, app) {
  if (!confirmDelete('esta viagem')) return;
  app.data.viagens = app.data.viagens.filter(row => row.id !== id);
  app.persist('Viagem excluída.');
}

export const viagensExports = {
  csv: app => exportCSV('viagens-orbis-finance', app.data.viagens),
  pdf: () => exportPDF('Viagens', 'viagensExport')
};

