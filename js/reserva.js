import { money, number, progress, formData, chart, exportCSV, exportPDF } from './utils.js';

export function renderReserva(app) {
  const reserva = app.data.reserva;
  const pct = progress(reserva.atual, reserva.meta);
  const root = document.getElementById('reserva');
  root.innerHTML = `
    <div class="module-grid">
      <form class="panel form-panel" id="reservaForm">
        <h2>Reserva de emergência</h2>
        <label>Meta<input required type="number" min="0" step="0.01" name="meta" value="${reserva.meta || ''}"></label>
        <label>Valor atual<input required type="number" min="0" step="0.01" name="atual" value="${reserva.atual || ''}"></label>
        <button class="button primary" type="submit">Atualizar reserva</button>
      </form>
      <section class="panel" id="reservaExport">
        <div class="panel-head"><h2>Progresso</h2><div><button class="button ghost" data-export="reserva">Excel</button><button class="button ghost" data-pdf="reserva">PDF</button></div></div>
        <div class="big-progress"><span style="width:${pct}%"></span></div>
        <div class="insight-row">
          <div class="metric"><span>Concluído</span><strong>${pct}%</strong></div>
          <div class="metric"><span>Quanto falta</span><strong>${money(Math.max(0, number(reserva.meta) - number(reserva.atual)))}</strong></div>
        </div>
        <div class="chart-box"><canvas id="reservaChart"></canvas></div>
      </section>
    </div>`;

  document.getElementById('reservaForm').onsubmit = event => {
    event.preventDefault();
    const values = formData(event.currentTarget);
    app.data.reserva = { meta: values.meta, atual: values.atual, historico: [...(app.data.reserva.historico || []), { data: new Date().toISOString().slice(0, 10), valor: values.atual }] };
    app.persist('Reserva atualizada.');
  };
  chart('reservaChart', 'doughnut', ['Guardado', 'Falta'], [number(reserva.atual), Math.max(0, number(reserva.meta) - number(reserva.atual))], 'Reserva');
}

export const reservaExports = {
  csv: app => exportCSV('reserva-orbis-finance', [app.data.reserva]),
  pdf: () => exportPDF('Reserva', 'reservaExport')
};

