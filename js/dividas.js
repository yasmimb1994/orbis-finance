import { uid, money, byDate, formData, fillForm, resetForm, makeTable, filterRows, sortRows, confirmDelete, exportCSV, exportPDF, toolbar, todayISO, number } from './utils.js';

export function renderDividas(app) {
  const ongoing = sortRows(filterRows(app.data.dividasAndamento, app.search.dividas || '', ['empresa', 'origem', 'status']), app.sort.dividas);
  const negotiating = filterRows(app.data.dividasNegociar, app.search.dividas || '', ['empresa', 'origem', 'observacoes']);
  const root = document.getElementById('dividas');
  root.innerHTML = `
    <div class="module-grid two-forms">
      <form class="panel form-panel" id="dividaAndamentoForm">
        <h2>Dívida em andamento</h2>
        <input type="hidden" name="id">
        <label>Empresa<input required name="empresa"></label>
        <label>Origem<input required name="origem"></label>
        <label>Valor original<input required type="number" step="0.01" name="valorOriginal"></label>
        <label>Valor negociado<input required type="number" step="0.01" name="valorNegociado"></label>
        <label>Parcelas<input required type="number" min="1" name="parcelas"></label>
        <label>Parcela atual<input required type="number" min="1" name="parcelaAtual"></label>
        <label>Valor da parcela<input required type="number" step="0.01" name="valorParcela"></label>
        <label>Próximo vencimento<input required type="date" name="proximoVencimento"></label>
        <label>Status<select name="status"><option>Em dia</option><option>Atrasada</option><option>Quitada</option></select></label>
        <button class="button primary" type="submit">Salvar dívida</button>
      </form>
      <form class="panel form-panel" id="dividaNegociarForm">
        <h2>Dívida para negociar</h2>
        <input type="hidden" name="id">
        <label>Empresa<input required name="empresa"></label>
        <label>Origem<input required name="origem"></label>
        <label>Valor original<input required type="number" step="0.01" name="valorOriginal"></label>
        <label>Valor atual<input required type="number" step="0.01" name="valorAtual"></label>
        <label>Desconto<input name="desconto"></label>
        <label>Parcelamento<input name="parcelamento"></label>
        <label>Observações<textarea name="observacoes" rows="3"></textarea></label>
        <button class="button primary" type="submit">Salvar negociação</button>
      </form>
    </div>
    <section class="panel list-panel" id="dividasExport">
      <div class="panel-head"><h2>Dívidas</h2><select data-sort="dividas"><option value="">Ordenar</option><option value="empresa">Empresa</option><option value="proximoVencimento">Vencimento</option><option value="status">Status</option></select></div>
      ${toolbar('dividas')}
      <h3>Em andamento</h3>
      ${makeTable({
        columns: [
          { key: 'empresa', label: 'Empresa' },
          { key: 'origem', label: 'Origem' },
          { key: 'valorNegociado', label: 'Negociado', format: money },
          { key: 'parcelaAtual', label: 'Parcela' },
          { key: 'valorParcela', label: 'Valor parcela', format: money },
          { key: 'proximoVencimento', label: 'Vencimento', format: byDate },
          { key: 'status', label: 'Status' }
        ],
        rows: ongoing,
        actions: row => `<button class="pay" data-pay-debt="${row.id}">Paguei</button><button data-edit-debt="${row.id}">Editar</button><button data-delete-debt="${row.id}">Excluir</button>`
      })}
      <h3>Para negociar</h3>
      ${makeTable({
        columns: [
          { key: 'empresa', label: 'Empresa' },
          { key: 'origem', label: 'Origem' },
          { key: 'valorOriginal', label: 'Original', format: money },
          { key: 'valorAtual', label: 'Atual', format: money },
          { key: 'desconto', label: 'Desconto' },
          { key: 'parcelamento', label: 'Parcelamento' }
        ],
        rows: negotiating,
        actions: row => `<button data-move-debt="${row.id}">Negociada</button><button data-edit-negotiation="${row.id}">Editar</button><button data-delete-negotiation="${row.id}">Excluir</button>`
      })}
    </section>`;

  document.getElementById('dividaAndamentoForm').onsubmit = event => saveOngoing(event, app);
  document.getElementById('dividaNegociarForm').onsubmit = event => saveNegotiating(event, app);
  root.querySelectorAll('[data-pay-debt]').forEach(btn => btn.onclick = () => payDebt(btn.dataset.payDebt, app));
  root.querySelectorAll('[data-edit-debt]').forEach(btn => btn.onclick = () => fillForm(document.getElementById('dividaAndamentoForm'), app.data.dividasAndamento.find(row => row.id === btn.dataset.editDebt)));
  root.querySelectorAll('[data-delete-debt]').forEach(btn => btn.onclick = () => removeOngoing(btn.dataset.deleteDebt, app));
  root.querySelectorAll('[data-move-debt]').forEach(btn => btn.onclick = () => moveNegotiation(btn.dataset.moveDebt, app));
  root.querySelectorAll('[data-edit-negotiation]').forEach(btn => btn.onclick = () => fillForm(document.getElementById('dividaNegociarForm'), app.data.dividasNegociar.find(row => row.id === btn.dataset.editNegotiation)));
  root.querySelectorAll('[data-delete-negotiation]').forEach(btn => btn.onclick = () => removeNegotiating(btn.dataset.deleteNegotiation, app));
}

function saveOngoing(event, app) {
  event.preventDefault();
  const form = event.currentTarget;
  const item = { ...formData(form), id: form.elements.id.value || uid(), pagamentos: app.data.dividasAndamento.find(row => row.id === form.elements.id.value)?.pagamentos || [] };
  const index = app.data.dividasAndamento.findIndex(row => row.id === item.id);
  index >= 0 ? app.data.dividasAndamento[index] = item : app.data.dividasAndamento.push(item);
  app.persist('Dívida salva.');
  resetForm(form);
}

function saveNegotiating(event, app) {
  event.preventDefault();
  const form = event.currentTarget;
  const item = { ...formData(form), id: form.elements.id.value || uid() };
  const index = app.data.dividasNegociar.findIndex(row => row.id === item.id);
  index >= 0 ? app.data.dividasNegociar[index] = item : app.data.dividasNegociar.push(item);
  app.persist('Dívida para negociar salva.');
  resetForm(form);
}

function payDebt(id, app) {
  const debt = app.data.dividasAndamento.find(row => row.id === id);
  debt.pagamentos = debt.pagamentos || [];
  debt.pagamentos.push(todayISO());
  debt.parcelaAtual = Math.min(number(debt.parcelas), number(debt.parcelaAtual) + 1);
  debt.status = number(debt.parcelaAtual) >= number(debt.parcelas) ? 'Quitada' : 'Pago';
  app.persist('Pagamento registrado.');
}

function moveNegotiation(id, app) {
  const debt = app.data.dividasNegociar.find(row => row.id === id);
  app.data.dividasAndamento.push({
    id: uid(),
    empresa: debt.empresa,
    origem: debt.origem,
    valorOriginal: debt.valorOriginal,
    valorNegociado: debt.valorAtual,
    parcelas: 1,
    parcelaAtual: 1,
    valorParcela: debt.valorAtual,
    proximoVencimento: todayISO(),
    status: 'Em dia',
    pagamentos: []
  });
  app.data.dividasNegociar = app.data.dividasNegociar.filter(row => row.id !== id);
  app.persist('Dívida movida para em andamento.');
}

function removeOngoing(id, app) {
  if (!confirmDelete('esta dívida')) return;
  app.data.dividasAndamento = app.data.dividasAndamento.filter(row => row.id !== id);
  app.persist('Dívida excluída.');
}

function removeNegotiating(id, app) {
  if (!confirmDelete('esta negociação')) return;
  app.data.dividasNegociar = app.data.dividasNegociar.filter(row => row.id !== id);
  app.persist('Negociação excluída.');
}

export const dividasExports = {
  csv: app => exportCSV('dividas-orbis-finance', [...app.data.dividasAndamento, ...app.data.dividasNegociar]),
  pdf: () => exportPDF('Dívidas', 'dividasExport')
};

