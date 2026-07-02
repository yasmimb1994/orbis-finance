import { uid, money, number, formData, fillForm, resetForm, makeTable, filterRows, sortRows, confirmDelete, exportCSV, exportPDF, toolbar } from './utils.js';

const purchaseCategories = ['Mercado', 'Transporte', 'Saúde', 'Educação', 'Lazer', 'Casa', 'Serviços', 'Outros'];

export function cardInvoice(card) {
  return (card.compras || []).reduce((total, purchase) => total + number(purchase.valor), 0);
}

export function cardInstallments(card) {
  return (card.compras || []).filter(purchase => purchase.parcelado === 'Sim').reduce((total, purchase) => total + number(purchase.valor) * number(purchase.parcelas), 0);
}

export function renderCartoes(app) {
  const rows = sortRows(filterRows(app.data.cartoes, app.search.cartoes || '', ['nome', 'banco']), app.sort.cartoes);
  const root = document.getElementById('cartoes');
  root.innerHTML = `
    <div class="module-grid">
      <form class="panel form-panel" id="cartoesForm">
        <h2>Novo cartão</h2>
        <input type="hidden" name="id">
        <label>Nome<input required name="nome"></label>
        <label>Banco<input required name="banco"></label>
        <label>Limite<input required type="number" min="0" step="0.01" name="limite"></label>
        <label>Fechamento<input required type="number" min="1" max="31" name="fechamento"></label>
        <label>Vencimento<input required type="number" min="1" max="31" name="vencimento"></label>
        <button class="button primary" type="submit">Salvar cartão</button>
      </form>
      <section class="panel list-panel" id="cartoesExport">
        <div class="panel-head"><h2>Cartões de crédito</h2><select data-sort="cartoes"><option value="">Ordenar</option><option value="nome">Nome</option><option value="banco">Banco</option><option value="limite">Limite</option></select></div>
        ${toolbar('cartoes')}
        ${rows.map(cardTemplate).join('') || '<p class="empty">Nenhum cartão cadastrado.</p>'}
      </section>
    </div>`;

  document.getElementById('cartoesForm').onsubmit = event => saveCard(event, app);
  root.querySelectorAll('[data-edit-card]').forEach(btn => btn.onclick = () => fillForm(document.getElementById('cartoesForm'), app.data.cartoes.find(row => row.id === btn.dataset.editCard)));
  root.querySelectorAll('[data-delete-card]').forEach(btn => btn.onclick = () => removeCard(btn.dataset.deleteCard, app));
  root.querySelectorAll('[data-purchase-form]').forEach(form => form.onsubmit = event => savePurchase(event, app));
  root.querySelectorAll('[data-delete-purchase]').forEach(btn => btn.onclick = () => removePurchase(btn.dataset.cardId, btn.dataset.deletePurchase, app));
}

function cardTemplate(card) {
  const invoice = cardInvoice(card);
  const available = number(card.limite) - invoice;
  return `<article class="card-account">
    <div class="card-account-head">
      <div><strong>${card.nome}</strong><span>${card.banco}</span></div>
      <div class="right"><span>Limite disponível</span><strong class="${available < 0 ? 'negative' : 'positive'}">${money(available)}</strong></div>
    </div>
    <div class="mini-grid">
      <span>Limite: <b>${money(card.limite)}</b></span>
      <span>Fatura: <b>${money(invoice)}</b></span>
      <span>Parcelado: <b>${money(cardInstallments(card))}</b></span>
      <span>Fecha dia ${card.fechamento} · vence dia ${card.vencimento}</span>
    </div>
    <form class="purchase-form" data-purchase-form="${card.id}">
      <input name="nome" placeholder="Compra" required>
      <select name="categoria">${purchaseCategories.map(item => `<option>${item}</option>`).join('')}</select>
      <input name="valor" type="number" min="0" step="0.01" placeholder="Valor" required>
      <select name="parcelado"><option>Não</option><option>Sim</option></select>
      <input name="parcelas" type="number" min="1" placeholder="Parcelas" value="1">
      <input name="parcelaAtual" type="number" min="1" placeholder="Atual" value="1">
      <button class="button primary" type="submit">Adicionar</button>
    </form>
    ${makeTable({
      columns: [
        { key: 'nome', label: 'Compra' },
        { key: 'categoria', label: 'Categoria' },
        { key: 'valor', label: 'Valor', format: money },
        { key: 'parcelado', label: 'Parcelado' },
        { key: 'parcelas', label: 'Parcelas' }
      ],
      rows: card.compras || [],
      actions: purchase => `<button data-card-id="${card.id}" data-delete-purchase="${purchase.id}">Excluir</button>`
    })}
    <div class="row-actions card-actions"><button data-edit-card="${card.id}">Editar cartão</button><button data-delete-card="${card.id}">Excluir cartão</button></div>
  </article>`;
}

function saveCard(event, app) {
  event.preventDefault();
  const form = event.currentTarget;
  const item = { ...formData(form), id: form.elements.id.value || uid(), compras: [] };
  const index = app.data.cartoes.findIndex(row => row.id === item.id);
  if (index >= 0) item.compras = app.data.cartoes[index].compras || [];
  index >= 0 ? app.data.cartoes[index] = item : app.data.cartoes.push(item);
  app.persist('Cartão salvo.');
  resetForm(form);
}

function savePurchase(event, app) {
  event.preventDefault();
  const form = event.currentTarget;
  const card = app.data.cartoes.find(row => row.id === form.dataset.purchaseForm);
  card.compras = card.compras || [];
  card.compras.push({ ...formData(form), id: uid() });
  app.persist('Compra adicionada.');
}

function removeCard(id, app) {
  if (!confirmDelete('este cartão')) return;
  app.data.cartoes = app.data.cartoes.filter(row => row.id !== id);
  app.persist('Cartão excluído.');
}

function removePurchase(cardId, purchaseId, app) {
  if (!confirmDelete('esta compra')) return;
  const card = app.data.cartoes.find(row => row.id === cardId);
  card.compras = card.compras.filter(row => row.id !== purchaseId);
  app.persist('Compra excluída.');
}

export const cartoesExports = {
  csv: app => exportCSV('cartoes-orbis-finance', app.data.cartoes.map(card => ({ ...card, fatura: cardInvoice(card), limiteDisponivel: number(card.limite) - cardInvoice(card) }))),
  pdf: () => exportPDF('Cartões', 'cartoesExport')
};

