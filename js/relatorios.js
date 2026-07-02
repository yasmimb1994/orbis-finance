import { groupSum, chart, money, sum } from './utils.js';
import { totals } from './dashboard.js';

export function renderRelatorios(app) {
  const data = app.data;
  const t = totals(data);
  const expenseGroups = groupSum(data.despesas, 'categoria');
  const revenueGroups = groupSum(data.receitas, 'categoria');
  const investmentGroups = groupSum(data.investimentos, 'tipo', 'valor');
  const reserveHistory = data.reserva.historico || [];
  const root = document.getElementById('relatorios');
  root.innerHTML = `
    <div class="report-actions">
      <button class="button ghost" data-pdf="relatorios">PDF</button>
    </div>
    <section class="panel" id="relatoriosExport">
      <div class="dashboard-grid compact">
        <div class="metric"><span>Patrimônio estimado</span><strong>${money(t.patrimonio)}</strong></div>
        <div class="metric"><span>Receitas totais</span><strong>${money(sum(data.receitas))}</strong></div>
        <div class="metric"><span>Investimentos</span><strong>${money(sum(data.investimentos))}</strong></div>
      </div>
      <div class="charts-grid">
        <section><h2>Gastos por categoria</h2><div class="chart-box"><canvas id="reportExpense"></canvas></div></section>
        <section><h2>Receitas</h2><div class="chart-box"><canvas id="reportRevenue"></canvas></div></section>
        <section><h2>Evolução patrimonial</h2><div class="chart-box"><canvas id="reportWealth"></canvas></div></section>
        <section><h2>Evolução da reserva</h2><div class="chart-box"><canvas id="reportReserve"></canvas></div></section>
        <section class="wide"><h2>Evolução dos investimentos</h2><div class="chart-box"><canvas id="reportInvestments"></canvas></div></section>
      </div>
    </section>`;

  chart('reportExpense', 'doughnut', Object.keys(expenseGroups), Object.values(expenseGroups), 'Gastos');
  chart('reportRevenue', 'bar', Object.keys(revenueGroups), Object.values(revenueGroups), 'Receitas', { colors: ['#14B889'] });
  chart('reportWealth', 'line', ['Saldo', 'Reserva', 'Investimentos', 'Patrimônio'], [t.saldo, t.reserva, t.investimentos, t.patrimonio], 'Patrimônio');
  chart('reportReserve', 'line', reserveHistory.map(item => item.data), reserveHistory.map(item => item.valor), 'Reserva');
  chart('reportInvestments', 'bar', Object.keys(investmentGroups), Object.values(investmentGroups), 'Investimentos', { colors: ['#D9B56D'] });
}

export const relatoriosExports = {
  pdf: () => {
    const source = document.getElementById('relatoriosExport');
    const win = window.open('', '_blank');
    win.document.write(`<html><head><title>Relatórios</title><link rel="stylesheet" href="css/style.css"></head><body><main class="print-page">${source.innerHTML}</main><script>window.print();</script></body></html>`);
    win.document.close();
  }
};

