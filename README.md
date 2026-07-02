# Orbis Finance

Orbis Finance é um gerenciador financeiro pessoal responsivo, feito com HTML5, CSS3 e JavaScript ES6+, sem backend e sem frameworks. Todos os dados ficam salvos localmente no navegador por meio de LocalStorage.

## Recursos

- Dashboard com saldo, receitas, gastos, cartões, dívidas, reserva, investimentos e metas de viagem.
- Gráficos com Chart.js para receitas x despesas, gastos por categoria e evolução patrimonial.
- Cadastro, edição, exclusão, pesquisa e ordenação em receitas, gastos, cartões, dívidas, investimentos e viagens.
- Controle de cartões com limite disponível, fatura e compras parceladas.
- Controle de dívidas em andamento e dívidas para negociar.
- Botão "Paguei" para registrar pagamento de dívida e atualizar o painel.
- Reserva de emergência com meta, progresso, gráfico e valor faltante.
- Investimentos por tipo, carteira e corretora.
- Metas de férias e viagens com barra de progresso.
- Relatórios financeiros com gráficos.
- Alertas de vencimento e confirmação antes de excluir.
- Backup e restauração em JSON.
- Exportação de dados em CSV compatível com Excel.
- Exportação para PDF usando impressão do navegador.
- Instalação como PWA no celular ou computador.
- Cache offline após o primeiro carregamento.

## Estrutura

```text
Orbis-Finance/
├── index.html
├── css/
│   ├── style.css
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── dashboard.js
│   ├── receitas.js
│   ├── despesas.js
│   ├── cartoes.js
│   ├── dividas.js
│   ├── investimentos.js
│   ├── reserva.js
│   ├── viagens.js
│   ├── relatorios.js
│   ├── storage.js
│   └── utils.js
├── assets/
│   ├── icons/
│   └── logo/
├── manifest.json
├── service-worker.js
└── README.md
```

## Como executar

Por usar módulos ES6, abra o projeto por um servidor local.

```bash
cd Orbis-Finance
python -m http.server 8080
```

Depois acesse:

```text
http://localhost:8080
```

## Publicar no GitHub Pages

Repositório usado:

```text
https://github.com/yasmimb1994/orbis-finance.git
```

Depois do push para o branch `main`, ative em `Settings > Pages`:

- `Source`: `Deploy from a branch`
- `Branch`: `main`
- `Folder`: `/root`

O endereço esperado será:

```text
https://yasmimb1994.github.io/orbis-finance/
```

## Instalar como app

O Orbis Finance agora funciona como PWA.

No Android:

1. Abra o endereço do sistema no Chrome.
2. Toque no menu do navegador.
3. Escolha `Adicionar à tela inicial` ou `Instalar app`.

No iPhone:

1. Abra o endereço no Safari.
2. Toque no botão de compartilhar.
3. Escolha `Adicionar à Tela de Início`.

Para instalação PWA completa fora do próprio computador, o navegador normalmente exige HTTPS. Em desenvolvimento, `localhost` funciona no computador; no celular usando IP local, a instalação pode variar conforme o navegador. Para publicar como app instalável de verdade, hospede o projeto em um domínio com HTTPS.

## Dados locais

Os dados são salvos no LocalStorage do navegador usado. Limpar dados do site ou usar outro navegador/perfil cria uma base separada.

Use `Backup JSON` com frequência para guardar uma cópia dos dados. Para recuperar, use `Restaurar` e selecione o arquivo JSON exportado.

## Exportação

A opção `Excel` gera um arquivo `.csv` compatível com Excel, LibreOffice e Google Sheets. A opção `PDF` abre a janela de impressão do navegador para salvar como PDF.
