import { Utils } from './utils.js';
import { db, Database } from './db.js';
import { Components } from './components.js';
import { MentorEngine } from './mentorEngine.js';
import { UIRenderer } from './rnd-ui.js';

export const PageRenderers = {
    Dashboard: (appState) => {
        const hora = new Date().getHours();
        let saudacao = 'Boa noite';
        if (hora >= 5 && hora < 12) saudacao = 'Bom dia';
        else if (hora >= 12 && hora < 18) saudacao = 'Boa tarde';
        
        const dadosAnora = MentorEngine.extrairDadosParaAnora(db, Database);
        const resultadoMentoria = MentorEngine.calculateMentorScore(dadosAnora);

        // Lógica para detectar Onboarding (Cold Start Problem)
        const isAppEmpty = db.bancos.length === 0 && db.transacoes.length === 0;

        const saldoAtualGlobal = Database.getTotals().saldo;

        const actionsHtml = `
            <button data-action="iniciarFechamentoMes" class="bg-surface border border-border text-text-secondary hover:text-text-primary px-4 py-2.5 rounded-[12px] text-sm font-bold shadow-soft hover:-translate-y-0.5 transition-all flex items-center gap-2"><i class="fa-solid fa-flag-checkered"></i></button>
            <button data-action="openModal" data-modal="modal-transacao" data-type="receita" class="bg-success text-white px-5 py-2.5 rounded-[12px] text-sm font-bold shadow-success-glow hover:-translate-y-0.5 hover:bg-success/90 transition-all flex items-center gap-2"><i class="fa-solid fa-arrow-down"></i> <span class="hidden sm:inline">Receita</span></button>
            <button data-action="openModal" data-modal="modal-transacao" data-type="despesa" class="bg-danger text-white px-5 py-2.5 rounded-[12px] text-sm font-bold shadow-danger-glow hover:-translate-y-0.5 hover:bg-danger/90 transition-all flex items-center gap-2"><i class="fa-solid fa-arrow-up"></i> <span class="hidden sm:inline">Despesa</span></button>
        `;
        
        let dateStart, dateEnd;
        let prevDateStart, prevDateEnd;
        const targetYear = new Date().getFullYear();
        const targetMonth = new Date().getMonth();
        
        if (appState.dashboardPeriod === 'este_mes') {
            dateStart = new Date(targetYear, targetMonth, 1);
            dateEnd = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);
            prevDateStart = new Date(targetYear, targetMonth - 1, 1);
            prevDateEnd = new Date(targetYear, targetMonth, 0, 23, 59, 59);
        } else if (appState.dashboardPeriod === 'mes_passado') {
            dateStart = new Date(targetYear, targetMonth - 1, 1);
            dateEnd = new Date(targetYear, targetMonth, 0, 23, 59, 59);
            prevDateStart = new Date(targetYear, targetMonth - 2, 1);
            prevDateEnd = new Date(targetYear, targetMonth - 1, 0, 23, 59, 59);
        } else if (appState.dashboardPeriod === 'trimestre') {
            dateStart = new Date(targetYear, targetMonth - 2, 1);
            dateEnd = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);
            prevDateStart = new Date(targetYear, targetMonth - 5, 1);
            prevDateEnd = new Date(targetYear, targetMonth - 2, 0, 23, 59, 59);
        } else if (appState.dashboardPeriod === 'este_ano') {
            dateStart = new Date(targetYear, 0, 1);
            dateEnd = new Date(targetYear, 11, 31, 23, 59, 59);
            prevDateStart = new Date(targetYear - 1, 0, 1);
            prevDateEnd = new Date(targetYear - 1, 11, 31, 23, 59, 59);
        } else if (appState.dashboardPeriod.match(/^\d{4}-\d{2}-\d{2}$/)) {
            const parts = appState.dashboardPeriod.split('-');
            const y = parseInt(parts[0]);
            const m = parseInt(parts[1]) - 1;
            const d = parseInt(parts[2]);
            dateStart = new Date(y, m, d, 0, 0, 0);
            dateEnd = new Date(y, m, d, 23, 59, 59);
            
            const prev = new Date(y, m, d - 1);
            prevDateStart = new Date(prev.getFullYear(), prev.getMonth(), prev.getDate(), 0, 0, 0);
            prevDateEnd = new Date(prev.getFullYear(), prev.getMonth(), prev.getDate(), 23, 59, 59);
        }

        const transacoesPeriodoAtual = db.transacoes.filter(t => {
            const d = new Date((t.data || t.id) + 'T12:00:00');
            return d >= dateStart && d <= dateEnd;
        });
        const transacoesAnteriores = db.transacoes.filter(t => {
            const d = new Date((t.data || t.id) + 'T12:00:00');
            return d >= prevDateStart && d <= prevDateEnd;
        });

        const hojeObj = new Date();
        const fimDoMesAtual = new Date(hojeObj.getFullYear(), hojeObj.getMonth() + 1, 0, 23, 59, 59);
        
        const contasPendentesMes = db.agendamentos.filter(a => {
            if (a.status !== 'pendente') return false;
            if (a.tipo === 'receita') return false; 
            const dtVenc = new Date(a.dataVencimento + 'T12:00:00');
            return dtVenc <= fimDoMesAtual;
        }).reduce((acc, curr) => acc + (curr.valor || 0), 0);
        
        const atual = {
            receitas: transacoesPeriodoAtual.filter(t=>t.tipo==='receita').reduce((a,b)=>a+(b.valor||0),0),
            despesas: transacoesPeriodoAtual.filter(t=>t.tipo==='despesa').reduce((a,b)=>a+(b.valor||0),0),
            saldo: Database.getTotals().saldo,
            contasPendentes: contasPendentesMes
        };
        
        const anterior = {
            receitas: transacoesAnteriores.filter(t=>t.tipo==='receita').reduce((a,b)=>a+(b.valor||0),0),
            despesas: transacoesAnteriores.filter(t=>t.tipo==='despesa').reduce((a,b)=>a+(b.valor||0),0)
        };

        const isSpecificDate = appState.dashboardPeriod.match(/^\d{4}-\d{2}-\d{2}$/);
        const dateValue = isSpecificDate ? appState.dashboardPeriod : '';

        // FIX UX: Botões ativos agora usam bg-brand-medium text-white, removendo o visual de "botão preto bugado"
        const filterHtml = `
        <div class="flex gap-2 border-b border-border pb-4 overflow-x-auto items-center w-full xl:w-auto">
            <button data-action="setDashboardPeriod" data-payload="este_mes" class="px-5 py-2 rounded-[8px] text-xs font-bold transition-all whitespace-nowrap ${appState.dashboardPeriod === 'este_mes' ? 'bg-brand-medium text-white shadow-sm' : 'bg-transparent text-text-secondary hover:bg-border'}">Este mês</button>
            <button data-action="setDashboardPeriod" data-payload="mes_passado" class="px-5 py-2 rounded-[8px] text-xs font-bold transition-all whitespace-nowrap ${appState.dashboardPeriod === 'mes_passado' ? 'bg-brand-medium text-white shadow-sm' : 'bg-transparent text-text-secondary hover:bg-border'}">Mês passado</button>
            <button data-action="setDashboardPeriod" data-payload="trimestre" class="px-5 py-2 rounded-[8px] text-xs font-bold transition-all whitespace-nowrap ${appState.dashboardPeriod === 'trimestre' ? 'bg-brand-medium text-white shadow-sm' : 'bg-transparent text-text-secondary hover:bg-border'}">Trimestre</button>
            <button data-action="setDashboardPeriod" data-payload="este_ano" class="px-5 py-2 rounded-[8px] text-xs font-bold transition-all whitespace-nowrap ${appState.dashboardPeriod === 'este_ano' ? 'bg-brand-medium text-white shadow-sm' : 'bg-transparent text-text-secondary hover:bg-border'}">Este ano</button>
            
            <div class="ml-auto flex items-center gap-2">
                <input type="date" data-change="setDashboardDate" value="${dateValue}" title="Escolher data específica" class="px-3 py-1.5 text-text-primary text-xs font-bold bg-surface rounded-[8px] border border-border shadow-sm focus:outline-none focus:border-brand-medium cursor-pointer transition-all ${isSpecificDate ? 'bg-brand-medium text-white border-transparent' : ''}">
            </div>
        </div>`;

        // Se o App estiver vazio, renderiza o Onboarding em vez dos gráficos vazios
        if (isAppEmpty) {
            UIRenderer.updateDOM('main-content', `
                <div class="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
                    <div>
                        <h2 class="text-2xl font-bold text-text-primary mb-1">${saudacao}!</h2>
                        <div class="mt-1 flex items-baseline gap-2">
                            <span class="text-sm text-text-secondary">Saldo Total:</span>
                            <span class="text-3xl font-black text-text-primary tracking-tight font-mono">R$ 0,00</span>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-3">
                        ${actionsHtml}
                    </div>
                </div>
                ${Components.onboardingSection()}
            `);
            return;
        }

        // Renderização padrão se houver dados
        UIRenderer.updateDOM('main-content', `
            <div class="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
                <div>
                    <h2 class="text-2xl font-bold text-text-primary mb-1">${saudacao}!</h2>
                    <div class="mt-1 flex items-baseline gap-2">
                        <span class="text-sm text-text-secondary">Saldo Total:</span>
                        <span class="text-3xl font-black text-text-primary tracking-tight font-mono">${Utils.formatMoney(saldoAtualGlobal)}</span>
                    </div>
                </div>
                <div class="flex flex-wrap gap-3">
                    ${actionsHtml}
                </div>
            </div>

            ${Components.insightsSection(resultadoMentoria)}
            ${resultadoMentoria.isOnboarding ? '' : Components.dashboardPillars(resultadoMentoria.pillars)}
            
            <div class="mb-10 pt-6 border-t border-border">
                <div class="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-4">
                    <h3 class="font-bold text-text-primary text-base tracking-tight flex items-center gap-2 font-primary">
                        <i class="fa-solid fa-chart-line text-text-secondary"></i> Visão de Fluxo
                    </h3>
                    ${filterHtml}
                </div>
                ${Components.dashboardCards(atual, anterior)}
            </div>
            
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                ${Components.dashboardCategories(transacoesPeriodoAtual)}
                ${Components.dashboardRecentTransactions(transacoesPeriodoAtual.slice(0, 5), resultadoMentoria)}
            </div>
        `);
    },
    Transacoes: (appState) => {
        const bancoPadraoId = db.bancos.length > 0 ? db.bancos[0].id : '';
        const actionsHtml = `
            <button data-action="iniciarImportacaoOFX" data-banco-id="${bancoPadraoId}" class="bg-surface border border-border text-text-primary px-5 py-2.5 rounded-[12px] text-sm font-bold hover:bg-bg transition-all shadow-sm flex items-center gap-2"><i class="fa-solid fa-file-import"></i> Importar</button>
            <button data-action="openModal" data-modal="modal-transacao" data-type="despesa" class="bg-brand-medium text-white px-5 py-2.5 rounded-[12px] text-sm font-bold hover:bg-brand-dark transition-all shadow-sm hover:-translate-y-0.5 flex items-center gap-2"><i class="fa-solid fa-plus"></i> Novo Lançamento</button>
        `;
        
        let filtered = db.transacoes;
        const f = appState.filters;
        
        if(f.desc) {
            const termoBusca = f.desc.toLowerCase();
            filtered = filtered.filter(t => {
                const textoRef = t.codigoRef ? t.codigoRef.toLowerCase() : `tx-${t.id.toString(36).substring(0,6).toLowerCase()}`;
                return t.desc.toLowerCase().includes(termoBusca) || textoRef.includes(termoBusca);
            });
        }
        if(f.categoria) filtered = filtered.filter(t => t.categoria === f.categoria);
        if(f.mes !== '') filtered = filtered.filter(t => new Date(t.data || t.id).getMonth() === parseInt(f.mes));
        if(f.bancoId) {
            const [type, id] = f.bancoId.split('_');
            if(type === 'banco') filtered = filtered.filter(t => !t.isCartao && t.bancoId == id);
            if(type === 'cartao') filtered = filtered.filter(t => t.isCartao && t.bancoId == id);
        }

        filtered.sort((a, b) => new Date(b.data) - new Date(a.data));

        const totalItems = filtered.length;
        const perPage = appState.txPerPage || 10;
        const totalPages = Math.ceil(totalItems / perPage) || 1;
        
        let currentPage = appState.txPage || 1;
        if (currentPage > totalPages) currentPage = totalPages;
        if (currentPage < 1) currentPage = 1;

        const startIndex = (currentPage - 1) * perPage;
        const pagedTransactions = filtered.slice(startIndex, startIndex + perPage);

        let pageButtons = '';
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
                pageButtons += `<button data-action="setTxPage" data-payload="${i}" class="w-8 h-8 flex items-center justify-center rounded-[8px] text-sm font-bold transition-colors ${i === currentPage ? 'bg-brand-medium text-white shadow-sm' : 'bg-surface border border-border text-text-secondary hover:bg-border'}">${i}</button>`;
            } else if (i === currentPage - 2 || i === currentPage + 2) {
                if (!pageButtons.endsWith('...</span>')) {
                    pageButtons += `<span class="text-text-secondary px-1">...</span>`;
                }
            }
        }

        const paginationHtml = totalItems > 0 ? `
            <div class="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-6 border-t border-border">
                <div class="flex items-center gap-2 text-sm text-text-secondary">
                    <span>Exibir:</span>
                    <select data-change="changeTxPerPage" class="bg-surface border border-border rounded-[8px] p-1.5 text-text-primary outline-none focus:border-brand-medium cursor-pointer">
                        <option value="10" ${perPage === 10 ? 'selected' : ''}>10</option>
                        <option value="20" ${perPage === 20 ? 'selected' : ''}>20</option>
                        <option value="50" ${perPage === 50 ? 'selected' : ''}>50</option>
                        <option value="100" ${perPage === 100 ? 'selected' : ''}>100</option>
                    </select>
                    <span>por página</span>
                </div>
                <div class="flex items-center gap-1">
                    <button data-action="setTxPage" data-payload="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''} class="w-8 h-8 flex items-center justify-center rounded-[8px] text-sm font-bold bg-surface border border-border text-text-secondary hover:bg-border transition-colors disabled:opacity-50 disabled:cursor-not-allowed"><i class="fa-solid fa-chevron-left"></i></button>
                    ${pageButtons}
                    <button data-action="setTxPage" data-payload="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''} class="w-8 h-8 flex items-center justify-center rounded-[8px] text-sm font-bold bg-surface border border-border text-text-secondary hover:bg-border transition-colors disabled:opacity-50 disabled:cursor-not-allowed"><i class="fa-solid fa-chevron-right"></i></button>
                </div>
            </div>
        ` : '';

        UIRenderer.updateDOM('main-content', `
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-text-primary mb-1">Transações</h2>
                    <p class="text-text-primary opacity-80 text-sm font-medium">Acompanhe e filtre suas movimentações.</p>
                </div>
                <div class="flex flex-wrap gap-3">
                    ${actionsHtml}
                </div>
            </div>

            <div class="bg-surface p-6 rounded-[16px] border border-border shadow-sm mb-6 transition-colors duration-300">
                ${Components.filtersSection(f, db.bancos, db.categorias, db.cartoes)}
            </div>
            <div class="bg-surface p-6 rounded-[16px] border border-border shadow-sm transition-colors duration-300 flex flex-col min-h-[400px]">
                ${Components.transactionList(pagedTransactions, appState)}
                ${paginationHtml}
            </div>
        `);
    },

    Agendamentos: (appState) => {
        const actionsHtml = `<button data-action="openModal" data-modal="modal-agendamento" class="bg-brand-medium hover:bg-brand-dark text-white px-5 py-2.5 rounded-[12px] text-sm font-bold transition-all shadow-sm flex items-center gap-2 hover:-translate-y-0.5"><i class="fa-solid fa-plus"></i> Nova Conta</button>`;
        
        UIRenderer.updateDOM('main-content', `
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-text-primary mb-1">Contas a Pagar e Receber</h2>
                    <p class="text-text-primary opacity-80 text-sm font-medium">Gerencie suas obrigações e previsões financeiras.</p>
                </div>
                <div class="flex flex-wrap gap-3">
                    ${actionsHtml}
                </div>
            </div>
            ${Components.agendamentosPage(db, appState)}
        `);
    },

    Contas: (appState) => {
        const bancoPadraoId = db.bancos.length > 0 ? db.bancos[0].id : '';
        const actionsHtml = `
            <button data-action="iniciarImportacaoOFX" data-banco-id="${bancoPadraoId}" class="bg-surface border border-border text-text-primary px-5 py-2.5 rounded-[12px] text-sm font-bold hover:bg-bg transition-all shadow-sm flex items-center gap-2"><i class="fa-solid fa-file-import"></i> Importar</button>
            <button data-action="openModal" data-modal="modal-banco" class="bg-surface border border-border text-text-primary px-5 py-2.5 rounded-[12px] text-sm font-bold hover:bg-bg transition-all shadow-sm"><i class="fa-solid fa-building-columns mr-2"></i> Nova Conta</button>
            <button data-action="openModal" data-modal="modal-cartao" class="bg-brand-medium text-white px-5 py-2.5 rounded-[12px] text-sm font-bold hover:bg-brand-dark transition-all shadow-sm hover:-translate-y-0.5"><i class="fa-regular fa-credit-card mr-2"></i> Novo Cartão</button>
        `;
        
        const selectBancosCartao = document.getElementById('cartao-bancoId');
        if(selectBancosCartao) {
            const bankOptions = db.bancos.map(b => {
                const displayName = Utils.formatBankName(b);
                return `<option value="${b.id}">${Utils.escapeHTML(displayName)}</option>`;
            }).join('');
            selectBancosCartao.innerHTML = '<option value="" disabled selected>Selecione a conta</option>' + bankOptions;
        }

        UIRenderer.updateDOM('main-content', `
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-text-primary mb-1">Carteira</h2>
                    <p class="text-text-primary opacity-80 text-sm font-medium">Gerencie seus saldos e faturas de cartões.</p>
                </div>
                <div class="flex flex-wrap gap-3">
                    ${actionsHtml}
                </div>
            </div>
            ${Components.contasDashboard(db.bancos, db.cartoes, db.comprasCartao, appState)}
        `);
    },

    Metas: (appState) => {
        const actionsHtml = `<button data-action="openModal" data-modal="modal-meta" class="bg-brand-medium text-white px-6 py-2.5 rounded-[12px] font-bold text-sm shadow-sm hover:-translate-y-0.5 transition-all hover:bg-brand-dark"><i class="fa-solid fa-plus mr-2"></i> Criar Meta</button>`;
        
        UIRenderer.updateDOM('main-content', `
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-text-primary mb-1">Metas e Reservas</h2>
                    <p class="text-text-primary opacity-80 text-sm font-medium">Planeje seus objetivos e blinde seu futuro.</p>
                </div>
                <div class="flex flex-wrap gap-3">
                    ${actionsHtml}
                </div>
            </div>
            ${Components.goalsPage(db.metas, db.transacoes)}
        `);
    },

    Orcamento: (appState) => {
        const actionsHtml = `
            <button data-action="openModal" data-modal="modal-orcamento-inteligente" class="bg-surface border border-brand-medium text-brand-medium px-5 py-2.5 rounded-[12px] text-sm font-bold shadow-sm hover:bg-brand-medium hover:text-white transition-all flex items-center gap-2"><i class="fa-solid fa-wand-magic-sparkles"></i> IA</button>
            <button data-action="openModal" data-modal="modal-orcamento" class="bg-brand-medium text-white px-5 py-2.5 rounded-[12px] text-sm font-bold shadow-sm hover:-translate-y-0.5 hover:bg-brand-dark transition-all"><i class="fa-solid fa-plus mr-2"></i> Novo Orçamento</button>
        `;
        
        UIRenderer.updateDOM('main-content', `
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-text-primary mb-1">Orçamentos</h2>
                    <p class="text-text-primary opacity-80 text-sm font-medium">Controle seus limites por categoria.</p>
                </div>
                <div class="flex flex-wrap gap-3">
                    ${actionsHtml}
                </div>
            </div>
            ${Components.budgetView(db.orcamentos, db.transacoes, appState)}
        `);
    },

    Relatorios: (appState) => {
        const h = new Date();
        const firstDay = `01/${h.getMonth() < 9 ? '0'+(h.getMonth()+1) : h.getMonth()+1}`;
        const lastDay = new Date(h.getFullYear(), h.getMonth() + 1, 0).getDate();
        const lastDayStr = `${lastDay}/${h.getMonth() < 9 ? '0'+(h.getMonth()+1) : h.getMonth()+1}/${h.getFullYear()}`;

        const actionsHtml = `
            <button class="bg-surface border border-border text-text-primary px-4 py-2.5 rounded-[12px] text-sm font-bold shadow-sm flex items-center gap-2 hover:bg-bg">
                <i class="fa-regular fa-calendar"></i> ${firstDay} - ${lastDayStr}
            </button>
            <button data-action="exportPDF" class="bg-text-primary text-bg px-5 py-2.5 rounded-[12px] text-sm font-bold shadow-sm flex items-center gap-2 transition-transform hover:-translate-y-0.5">
                <i class="fa-solid fa-download"></i> PDF
            </button>
        `;

        UIRenderer.updateDOM('main-content', `
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-text-primary mb-1">Relatórios</h2>
                    <p class="text-text-primary opacity-80 text-sm font-medium">Análises detalhadas da sua saúde financeira.</p>
                </div>
                <div class="flex flex-wrap gap-3">
                    ${actionsHtml}
                </div>
            </div>
            ${Components.reportsPage(db, appState)}
        `);
    },

    Categorias: (appState) => {
        UIRenderer.updateDOM('main-content', `
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-text-primary mb-1">Categorias</h2>
                    <p class="text-text-primary opacity-80 text-sm font-medium">Organize e personalize as tags do seu sistema.</p>
                </div>
            </div>
            ${Components.categoriesPage(db, appState)}
        `);
    },

    Configuracoes: (appState) => {
        UIRenderer.updateDOM('main-content', `
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-text-primary mb-1">Configurações</h2>
                    <p class="text-text-primary opacity-80 text-sm font-medium">Gerencie seu perfil e as preferências da Nuvora.</p>
                </div>
            </div>
            ${Components.settingsPage(db)}
        `);
    },

    Contatos: (appState) => {
        const actionsHtml = `<button data-action="openModal" data-modal="modal-contato" class="bg-brand-medium text-white px-6 py-2.5 rounded-[12px] font-bold text-sm shadow-sm hover:-translate-y-0.5 hover:bg-brand-dark transition-all"><i class="fa-solid fa-plus mr-2"></i> Novo Contato</button>`;
        
        UIRenderer.updateDOM('main-content', `
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-text-primary mb-1">Contatos</h2>
                    <p class="text-text-primary opacity-80 text-sm font-medium">Associe nomes às suas transferências e PIX.</p>
                </div>
                <div class="flex flex-wrap gap-3">
                    ${actionsHtml}
                </div>
            </div>
            ${Components.contatosPage(db.contatos)}
        `);
    }
};