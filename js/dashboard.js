import { money, sum, number, groupSum, chart, progress, todayISO } from './utils.js';
import { cardInvoice } from './cartoes.js';

export function totals(data) {
  const receitas = sum(data.receitas);
  const gastos = sum(data.despesas);
  const cartoes = data.cartoes.reduce((total, card) => total + cardInvoice(card), 0);
  const dividas = data.dividasAndamento.reduce((total, debt) => total + number(debt.valorParcela), 0);
  const reserva = number(data.reserva.atual);
  const investimentos = sum(data.investimentos);
  const viagem = data.viagens.reduce((total, trip) => total + number(trip.guardado), 0);
  return {
    saldo: receitas - gastos - cartoes - dividas,
    receitas,
    gastos,
    cartoes,
    dividas,
    reserva,
    investimentos,
    viagem,
    patrimonio: receitas - gastos - cartoes - dividas + reserva + investimentos + viagem
  };
}

export function renderDashboard(app) {
  const t = totals(app.data);
  const expensesByCategory = groupSum(app.data.despesas, 'categoria');
  const root = document.getElementById('dashboard');
  root.innerHTML = `
    <div class="dashboard-grid">
      ${metric('Saldo disponível', t.saldo, t.saldo >= 0 ? 'positive' : 'negative')}
      ${metric('Receitas', t.receitas, 'positive')}
      ${metric('Gastos', t.gastos, 'negative')}
      ${metric('Cartões', t.cartoes, 'warning')}
      ${metric('Dívidas', t.dividas, 'negative')}
      ${metric('Reserva de emergência', t.reserva, 'positive', `${progress(t.reserva, app.data.reserva.meta)}% da meta`)}
      ${metric('Investimentos', t.investimentos, 'positive')}
      ${metric('Meta de viagem', t.viagem, 'warning')}
    </div>
    <div class="charts-grid">
      <section class="panel"><h2>Receitas x Despesas</h2><div class="chart-box"><canvas id="cashChart"></canvas></div></section>
      <section class="panel"><h2>Gastos por categoria</h2><div class="chart-box"><canvas id="expenseChart"></canvas></div></section>
      <section class="panel wide"><h2>Evolução do patrimônio</h2><div class="chart-box"><canvas id="wealthChart"></canvas></div></section>
    </div>`;

  chart('cashChart', 'bar', ['Receitas', 'Gastos', 'Cartões', 'Dívidas'], [t.receitas, t.gastos, t.cartoes, t.dividas], 'Valores', { colors: ['#14B889', '#E05252', '#D9B56D', '#B94B55'] });
  chart('expenseChart', 'doughnut', Object.keys(expensesByCategory), Object.values(expensesByCategory), 'Gastos');
  chart('wealthChart', 'line', ['Receitas', 'Saldo', 'Reserva', 'Investimentos', 'Patrimônio'], [t.receitas, t.saldo, t.reserva, t.investimentos, t.patrimonio], 'Evolução');
}

function metric(label, value, tone, hint = '') {
  return `<article class="summary-card ${tone}">
    <span>${label}</span>
    <strong>${money(value)}</strong>
    ${hint ? `<small>${hint}</small>` : ''}
  </article>`;
}

export function alerts(data) {
  const today = todayISO();
  const lateExpenses = data.despesas.filter(item => item.pago !== 'Sim' && item.vencimento < today);
  const lateDebts = data.dividasAndamento.filter(item => item.status !== 'Quitada' && item.proximoVencimento < today);
  const messages = [];
  if (lateExpenses.length) messages.push(`${lateExpenses.length} conta(s) fixa(s) atrasada(s).`);
  if (lateDebts.length) messages.push(`${lateDebts.length} dívida(s) com vencimento atrasado.`);
  return messages;
}

