import { loadData, saveData, exportBackup, importBackup } from './storage.js';
import { notify, exportPDF } from './utils.js';
import { renderDashboard, alerts } from './dashboard.js';
import { renderReceitas, receitasExports } from './receitas.js';
import { renderDespesas, despesasExports } from './despesas.js';
import { renderCartoes, cartoesExports } from './cartoes.js';
import { renderDividas, dividasExports } from './dividas.js';
import { renderReserva, reservaExports } from './reserva.js';
import { renderInvestimentos, investimentosExports } from './investimentos.js';
import { renderViagens, viagensExports } from './viagens.js';
import { renderRelatorios, relatoriosExports } from './relatorios.js';

const renderers = {
  dashboard: renderDashboard,
  receitas: renderReceitas,
  despesas: renderDespesas,
  cartoes: renderCartoes,
  dividas: renderDividas,
  reserva: renderReserva,
  investimentos: renderInvestimentos,
  viagens: renderViagens,
  relatorios: renderRelatorios
};

const exporters = {
  receitas: receitasExports,
  despesas: despesasExports,
  cartoes: cartoesExports,
  dividas: dividasExports,
  reserva: reservaExports,
  investimentos: investimentosExports,
  viagens: viagensExports,
  relatorios: relatoriosExports
};

const titles = {
  dashboard: 'Dashboard',
  receitas: 'Receitas',
  despesas: 'Gastos Fixos',
  cartoes: 'Cartões de Crédito',
  dividas: 'Dívidas',
  reserva: 'Reserva de Emergência',
  investimentos: 'Investimentos',
  viagens: 'Férias / Viagens',
  relatorios: 'Relatórios'
};

const app = {
  data: loadData(),
  current: 'dashboard',
  history: [],
  search: {},
  sort: {},
  // Persiste o estado inteiro e re-renderiza a tela ativa para manter os totais sincronizados.
  persist(message) {
    saveData(this.data);
    this.render();
    notify(message);
  },
  render() {
    renderers[this.current](this);
    renderAlerts();
    bindDynamicControls();
    // Mantém os cartões do dashboard atualizados mesmo quando o usuário está em outro módulo.
    if (this.current !== 'dashboard') renderDashboard(this);
  }
};

function setView(view, trackHistory = true) {
  if (!renderers[view] || view === app.current) return;
  if (trackHistory) app.history.push(app.current);
  app.current = view;
  document.querySelectorAll('.view').forEach(item => item.classList.toggle('active', item.id === view));
  document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.view === view));
  document.getElementById('pageTitle').textContent = titles[view];
  updateBackButton();
  document.getElementById('sidebar').classList.remove('open');
  app.render();
}

function bindStaticControls() {
  document.querySelectorAll('.nav-item').forEach(button => button.onclick = event => {
    event.preventDefault();
    setView(button.dataset.view);
  });
  document.getElementById('backButton').onclick = () => {
    const previous = app.history.pop();
    if (previous) setView(previous, false);
  };
  document.getElementById('menuToggle').onclick = () => document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('backupButton').onclick = () => exportBackup(app.data);
  document.getElementById('restoreInput').onchange = async event => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      app.data = await importBackup(file);
      app.persist('Backup restaurado.');
    } catch {
      notify('Arquivo de backup inválido.', 'warning');
    }
  };
}

function bindDynamicControls() {
  // Controles criados pelos módulos são recriados a cada renderização.
  document.querySelectorAll('[data-search]').forEach(input => {
    input.value = app.search[input.dataset.search] || '';
    input.oninput = () => {
      app.search[input.dataset.search] = input.value;
      app.render();
    };
  });
  document.querySelectorAll('[data-sort]').forEach(select => {
    select.value = app.sort[select.dataset.sort] || '';
    select.onchange = () => {
      app.sort[select.dataset.sort] = select.value;
      app.render();
    };
  });
  document.querySelectorAll('[data-export]').forEach(button => {
    button.onclick = () => exporters[button.dataset.export]?.csv?.(app);
  });
  document.querySelectorAll('[data-pdf]').forEach(button => {
    button.onclick = event => {
      event.preventDefault();
      const key = button.dataset.pdf;
      exporters[key]?.pdf ? exporters[key].pdf(app) : exportPDF(titles[key] || 'Orbis Finance', `${key}Export`);
    };
  });
}

function updateBackButton() {
  const button = document.getElementById('backButton');
  button.disabled = app.history.length === 0;
}

function renderAlerts() {
  const root = document.getElementById('alerts');
  const messages = alerts(app.data);
  root.innerHTML = messages.map(message => `<div class="alert-banner">${message}</div>`).join('');
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js')
      .catch(() => notify('Nao foi possivel ativar o modo app offline.', 'warning'));
  });
}

bindStaticControls();
app.render();
updateBackButton();
registerServiceWorker();
