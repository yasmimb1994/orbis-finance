const STORAGE_KEY = 'orbisFinanceData';

export const emptyData = {
  receitas: [],
  despesas: [],
  cartoes: [],
  dividasAndamento: [],
  dividasNegociar: [],
  reserva: { meta: 0, atual: 0, historico: [] },
  investimentos: [],
  viagens: []
};

export function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return structuredClone(emptyData);

  try {
    // Mescla com o formato atual para preservar compatibilidade com backups antigos.
    return { ...structuredClone(emptyData), ...JSON.parse(saved) };
  } catch {
    return structuredClone(emptyData);
  }
}

export function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function exportBackup(data) {
  const payload = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), data }, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `orbis-finance-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function importBackup(file) {
  const text = await file.text();
  const parsed = JSON.parse(text);
  const imported = parsed.data || parsed;
  return { ...structuredClone(emptyData), ...imported };
}
