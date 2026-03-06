import { Utils } from './utils.js';
import { CoreComponents } from './cmp-core.js';

export const DashboardComponents = {
    dashboardCards: (atual, anterior) => {
        const calcTrend = (a, b) => {
            if (b === 0) return { val: a > 0 ? 100 : 0, isUp: a > 0 };
            const diff = ((a - b) / b) * 100;
            return { val: Math.abs(diff).toFixed(1), isUp: diff >= 0 };
        };

        const recT = calcTrend(atual.receitas, anterior.receitas);
        const desT = calcTrend(atual.despesas, anterior.despesas);

        // Adicionado 'accentColor' para dar a identidade visual sutil (Verde/Vermelho)
        // Adicionado min-h-[140px] para blindar a distorção no zoom
        const renderDeltaCard = (title, val, trendObj, icon, isExpense, accentColor, iconColorClass) => {
            const isGood = isExpense ? !trendObj.isUp : trendObj.isUp;
            const deltaColor = isGood ? 'text-success bg-success/10' : 'text-danger bg-danger/10';
            const deltaSign = trendObj.isUp ? '▲' : '▼';
            const deltaVal = trendObj.val;

            return `
            <div class="bg-surface p-5 rounded-[16px] border border-border border-l-4 ${accentColor} shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md cursor-default flex flex-col justify-between group min-h-[140px]">
                <h2 class="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2 flex justify-between items-center">
                    ${title}
                    <div class="w-8 h-8 rounded-lg bg-bg border border-border ${iconColorClass} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        <i class="fa-solid ${icon}"></i>
                    </div>
                </h2>
                <div class="flex items-baseline gap-2 mb-3">
                    <span class="text-3xl font-bold text-text-primary font-mono tracking-tight">${Utils.formatMoney(val)}</span>
                </div>
                <div class="mt-auto flex items-center text-[11px] font-bold">
                    <span class="${deltaColor} px-2 py-0.5 rounded-full flex items-center gap-1">
                        ${deltaSign} ${deltaVal}%
                    </span>
                    <span class="text-text-secondary ml-2 font-medium">vs mês anterior</span>
                </div>
            </div>`;
        };

        const contasPendentes = atual.contasPendentes || 0;
        const saldoLivre = atual.saldo - contasPendentes;
        const pendentesFmt = Utils.formatMoney(contasPendentes);

        // Card de Saldo Livre com identidade roxa
        const cardSaldoLivre = `
        <div class="bg-surface p-5 rounded-[16px] border border-border border-l-4 border-l-brand-medium shadow-sm flex flex-col justify-between relative overflow-hidden group hover:-translate-y-1 hover:shadow-md transition-all min-h-[140px]">
            <div class="flex justify-between items-start mb-2">
                <div>
                    <h4 class="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        Saldo Livre Projetado
                    </h4>
                    <h2 class="text-3xl font-bold text-brand-medium font-mono tracking-tight">${Utils.formatMoney(saldoLivre)}</h2>
                </div>
                <div class="w-8 h-8 rounded-lg bg-bg border border-border text-brand-medium flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <i class="fa-solid fa-unlock-keyhole"></i>
                </div>
            </div>
            <div class="mt-auto text-[11px] text-text-secondary flex flex-col gap-1 border-t border-border pt-2">
                <div class="flex justify-between items-center"><span>Reservado p/ Contas:</span> <span class="font-mono font-bold text-danger">- ${pendentesFmt}</span></div>
            </div>
        </div>`;

        // Correção Segura: Grid inline style fluido não quebra o parser do Tailwind
        return `
        <div class="grid gap-6" style="grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));">
            ${renderDeltaCard('Receitas do Mês', atual.receitas, recT, 'fa-arrow-trend-up', false, 'border-l-success', 'text-success')}
            ${renderDeltaCard('Despesas do Mês', atual.despesas, desT, 'fa-arrow-trend-down', true, 'border-l-danger', 'text-danger')}
            ${cardSaldoLivre}
        </div>`;
    },

    // Renderiza o Checklist de Onboarding
    onboardingSection: () => {
        return `
        <div class="bg-surface border border-brand-medium/30 rounded-[20px] p-8 shadow-medium relative overflow-hidden">
            <div class="absolute -right-20 -top-20 w-64 h-64 bg-brand-soft/10 rounded-full blur-3xl pointer-events-none"></div>
            
            <div class="flex items-start gap-6 relative z-10">
                <div class="w-16 h-16 rounded-full bg-gradient-to-br from-brand-deep to-brand-medium flex items-center justify-center text-white shadow-lg shrink-0">
                    <i class="fa-solid fa-wand-magic-sparkles text-2xl"></i>
                </div>
                <div class="flex-1">
                    <h2 class="text-2xl font-bold text-text-primary mb-2">Bem-vindo(a) à Nuvora</h2>
                    <p class="text-text-secondary text-sm mb-6 max-w-2xl">Eu sou a Anora, sua inteligência financeira. Para que eu possa analisar seus padrões e guiar suas decisões, precisamos construir sua base. Siga os passos abaixo:</p>
                    
                    <div class="grid gap-4" style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));">
                        <button data-action="openModal" data-modal="modal-banco" class="flex items-center gap-4 p-4 rounded-[12px] bg-bg border border-border hover:border-brand-medium hover:shadow-soft transition-all text-left group">
                            <div class="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-secondary group-hover:text-brand-medium group-hover:bg-brand-soft/20 transition-colors">1</div>
                            <div>
                                <h4 class="font-bold text-text-primary text-sm">Criar Conta Bancária</h4>
                                <span class="text-[10px] text-text-secondary block mt-0.5">Onde seu dinheiro está guardado</span>
                            </div>
                        </button>
                        
                        <button data-action="openModal" data-modal="modal-transacao" data-type="receita" class="flex items-center gap-4 p-4 rounded-[12px] bg-bg border border-border hover:border-success hover:shadow-soft transition-all text-left group">
                            <div class="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-secondary group-hover:text-success group-hover:bg-success/10 transition-colors">2</div>
                            <div>
                                <h4 class="font-bold text-text-primary text-sm">Adicionar Renda Atual</h4>
                                <span class="text-[10px] text-text-secondary block mt-0.5">Registre seu saldo inicial ou salário</span>
                            </div>
                        </button>

                        <button data-action="openModal" data-modal="modal-transacao" data-type="despesa" class="flex items-center gap-4 p-4 rounded-[12px] bg-bg border border-border hover:border-danger hover:shadow-soft transition-all text-left group">
                            <div class="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-secondary group-hover:text-danger group-hover:bg-danger/10 transition-colors">3</div>
                            <div>
                                <h4 class="font-bold text-text-primary text-sm">Registrar Despesa</h4>
                                <span class="text-[10px] text-text-secondary block mt-0.5">Adicione seu primeiro gasto</span>
                            </div>
                        </button>

                        <button data-action="navigate" data-payload="Categorias" class="flex items-center gap-4 p-4 rounded-[12px] bg-bg border border-border hover:border-brand-medium hover:shadow-soft transition-all text-left group">
                            <div class="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-secondary group-hover:text-brand-medium group-hover:bg-brand-soft/20 transition-colors">4</div>
                            <div>
                                <h4 class="font-bold text-text-primary text-sm">Revisar Categorias</h4>
                                <span class="text-[10px] text-text-secondary block mt-0.5">Personalize como você divide seus gastos</span>
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </div>`;
    },

    insightsSection: (mentoria) => {
        const insightPrincipal = mentoria.insights && mentoria.insights.length > 0 
            ? mentoria.insights[mentoria.insights.length - 1] 
            : "Seus dados estão sendo processados pela inteligência Nuvora.";

        let scoreDisplayHtml = '';
        if (mentoria.score === '-' || !mentoria.score) {
            scoreDisplayHtml = `<span class="border border-white/20 px-2 py-0.5 rounded text-[9px] font-bold shadow-inner uppercase tracking-wider" style="background-color: rgba(0, 0, 0, 0.3); color: #FFFFFF;">Calculando perfil...</span>`;
        } else {
            scoreDisplayHtml = `<span class="border border-white/20 px-2 py-0.5 rounded text-[10px] font-bold shadow-inner" style="background-color: rgba(0, 0, 0, 0.3); color: #FFFFFF;">Score: ${mentoria.score}</span>`;
        }

        let btnHtml = '';
        if (mentoria.recommendation && mentoria.onboardingAction) {
             const { label, action, modal, type } = mentoria.onboardingAction;
             btnHtml = `<button data-action="${action}" data-modal="${modal}" ${type ? `data-type="${type}"` : ''} class="shrink-0 whitespace-nowrap bg-white text-brand-deep font-bold px-4 py-2 rounded-[8px] hover:bg-gray-100 transition-all text-xs shadow-sm"><i class="fa-solid fa-bolt mr-1"></i> ${label}</button>`;
        }

        return `
        <div class="rounded-[12px] p-3 md:p-4 mb-8 flex flex-col md:flex-row items-center gap-4 transition-all duration-300 shadow-sm relative overflow-hidden" style="background: linear-gradient(90deg, var(--c-brand-deep) 0%, var(--c-brand-dark) 100%); color: #FFFFFF;">
            <div class="absolute -right-10 -top-10 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none"></div>

            <div class="w-8 h-8 rounded-full border border-white/20 text-white flex items-center justify-center shrink-0 shadow-inner" style="background-color: rgba(255, 255, 255, 0.1);">
                <i class="fa-solid fa-wand-magic-sparkles text-xs"></i>
            </div>
            
            <div class="flex-1 w-full flex flex-col md:flex-row md:items-center justify-between gap-2 relative z-10">
                <div>
                    <div class="flex items-center gap-2 mb-0.5">
                        <h3 class="text-[10px] font-black uppercase tracking-wider" style="color: #A78BFA;">Mentoria Anora</h3>
                        ${scoreDisplayHtml}
                    </div>
                    <p class="text-[13px] leading-tight font-medium" style="color: #FFFFFF;">
                        ${Utils.escapeHTML(insightPrincipal)}
                    </p>
                </div>
                ${btnHtml}
            </div>
        </div>`;
    },

    dashboardPillars: (pillars) => {
        const getPillarConfig = (score, name) => {
            let status, icon, color;
            if (score >= 80) status = 'Excelente'; 
            else if (score >= 60) status = 'Equilibrado'; 
            else if (score >= 40) status = 'Atenção'; 
            else status = 'Crítico'; 

            if(name === 'fluxoCaixa') { icon = 'fa-arrow-trend-up'; color = 'text-reserve'; } 
            else if(name === 'reservas') { icon = 'fa-shield-halved'; color = 'text-investment'; } 
            else if(name === 'credito') { icon = 'fa-credit-card'; color = 'text-credit'; } 
            else if(name === 'futuro') { icon = 'fa-road'; color = 'text-text-secondary'; } 

            return { status, icon, color };
        };

        const renderCard = (key, title, desc) => {
            const score = pillars[key];
            const cfg = getPillarConfig(score, key);
            
            let feedbackText = 'text-text-secondary';
            if(cfg.status === 'Excelente') feedbackText = 'text-success';
            if(cfg.status === 'Crítico') feedbackText = 'text-danger';

            return `
            <div class="bg-surface p-5 rounded-[16px] border border-border shadow-sm hover:-translate-y-1 hover:shadow-md transition-all flex flex-col justify-between group cursor-default min-h-[140px]">
                <div class="flex justify-between items-start mb-4">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-[12px] bg-bg border border-border ${cfg.color} flex items-center justify-center text-lg shadow-sm group-hover:scale-110 transition-transform">
                            <i class="fa-solid ${cfg.icon}"></i>
                        </div>
                        <div>
                            <h4 class="font-bold text-text-primary text-[13px] tracking-wide font-primary">${title}</h4>
                            <span class="text-[9px] font-black uppercase tracking-wider ${feedbackText}">${cfg.status}</span>
                        </div>
                    </div>
                    <span class="text-xl font-bold font-mono text-text-primary">${score}<span class="text-xs text-text-secondary font-sans">/100</span></span>
                </div>
                <div>
                    <div class="w-full bg-border rounded-full h-[6px] mb-2.5 overflow-hidden">
                        <div class="bg-brand-medium h-[6px] rounded-full transition-all duration-1000" style="width: ${score}%"></div>
                    </div>
                    <p class="text-[10px] text-text-secondary leading-relaxed font-medium">${desc}</p>
                </div>
            </div>`;
        };

        return `
        <div class="mb-10">
            <h3 class="font-bold text-text-primary text-base mb-4 tracking-tight flex items-center gap-2 font-primary">
                <i class="fa-solid fa-chart-column text-text-secondary"></i> Saúde Financeira
            </h3>
            <div class="grid gap-4" style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));">
                ${renderCard('fluxoCaixa', 'Fluxo de Caixa', 'Margem de manobra financeira.')}
                ${renderCard('reservas', 'Reservas', 'Blindagem contra imprevistos.')}
                ${renderCard('credito', 'Crédito', 'Dependência de terceiros.')}
                ${renderCard('futuro', 'O Futuro', 'Peso dos parcelamentos.')}
            </div>
        </div>
        `;
    },

    dashboardCategories: (transacoesPeriodoAtual) => {
        const cats = {};
        transacoesPeriodoAtual.filter(t => t.tipo === 'despesa').forEach(t => { 
            cats[t.categoria] = (cats[t.categoria] || 0) + t.valor; 
        });
        
        const sortedCats = Object.entries(cats).sort((a,b) => b[1] - a[1]).slice(0, 5); 
        const maxVal = sortedCats.length > 0 ? sortedCats[0][1] : 1;

        const listHtml = sortedCats.map(c => {
            const pctBar = (c[1] / maxVal) * 100;
            const catObj = CoreComponents._getCategoryConfig(c[0]);
            
            return `
            <div data-key="cat_${Utils.escapeHTML(c[0])}" class="flex items-center gap-4 py-3 group">
                <div class="w-10 h-10 rounded-[12px] flex items-center justify-center text-white border border-border text-sm shadow-sm group-hover:scale-110 transition-transform" style="background-color: ${catObj.cor}">
                    <i class="fa-solid ${catObj.icone}"></i>
                </div>
                <div class="w-28 text-sm font-medium text-text-primary truncate">${Utils.escapeHTML(c[0])}</div>
                <div class="w-24 text-sm font-bold text-text-primary text-right pr-4 font-mono">${Utils.formatMoney(c[1]).replace(',00','')}</div>
                <div class="flex-1 flex items-center gap-3">
                    <div class="w-full bg-bg rounded-full h-[8px] flex-1 overflow-hidden border border-border/50">
                        <div class="h-[8px] rounded-full transition-all duration-1000" style="width: ${Utils.escapeHTML(pctBar)}%; background-color: ${catObj.cor}"></div>
                    </div>
                </div>
            </div>`;
        }).join('');

        const emptyState = `
            <div class="text-center py-10 px-4 bg-bg rounded-[16px] border border-dashed border-border">
                <i class="fa-solid fa-chart-pie text-text-secondary opacity-50 text-4xl mb-3 block"></i>
                <p class="text-sm font-medium text-text-secondary">Sem despesas registradas no período.</p>
            </div>
        `;

        return `
        <div class="bg-surface p-6 rounded-[16px] border border-border shadow-sm hover:shadow-md transition-shadow">
            <div class="flex justify-between items-center mb-6">
                <h3 class="font-bold text-text-primary text-base font-primary">Maiores Despesas</h3>
                <button data-action="navigate" data-payload="Categorias" class="text-xs font-bold text-text-secondary hover:text-text-primary transition-colors bg-bg px-3 py-1.5 rounded-lg border border-border">Detalhes</button>
            </div>
            <div class="space-y-1">
                ${listHtml || emptyState}
            </div>
        </div>`;
    },

    dashboardRecentTransactions: (transacoes, mentoria = null) => {
        const grouped = {};
        transacoes.forEach(t => {
            let dataObj = new Date();
            if (t.data) {
                const parsed = new Date(t.data + 'T12:00:00');
                if (!isNaN(parsed.getTime())) dataObj = parsed;
            }
            
            let dataFormatada;
            try {
                dataFormatada = dataObj.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase();
            } catch(e) {
                dataFormatada = 'DATA INVÁLIDA';
            }

            if(!grouped[dataFormatada]) grouped[dataFormatada] = [];
            grouped[dataFormatada].push(t);
        });

        let listHtml = '';

        for (const [data, items] of Object.entries(grouped)) {
            listHtml += `<div class="mt-4 first:mt-0" data-key="group_${data}"><h4 class="text-[10px] font-bold text-text-secondary tracking-wider mb-2 uppercase border-b border-border pb-1">${Utils.escapeHTML(data)}</h4>`;
            
            items.forEach(t => {
                const isRec = t.tipo === 'receita';
                const signal = isRec ? '+' : '-';
                const valColor = isRec ? 'text-success' : 'text-text-primary'; 
                
                const catObj = CoreComponents._getCategoryConfig(t.categoria);

                listHtml += `
                <div data-key="${t.id}" class="flex items-center justify-between py-3 border-b border-border last:border-0 hover:bg-bg px-2 -mx-2 rounded-[12px] transition-colors cursor-pointer group">
                    <div class="flex items-center gap-4">
                        <div class="w-10 h-10 rounded-full flex items-center justify-center text-white border border-border shadow-sm group-hover:scale-105 transition-transform" style="background-color: ${catObj.cor}">
                            <i class="fa-solid ${catObj.icone} text-xs"></i>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-text-primary leading-tight font-primary">${Utils.escapeHTML(t.desc)}</p>
                            <span class="text-[10px] text-text-secondary mt-0.5 block">${Utils.escapeHTML(t.categoria)}</span>
                        </div>
                    </div>
                    <div class="text-right flex flex-col items-end">
                        <span class="block text-sm font-bold ${valColor} font-mono tracking-tight">${signal} ${Utils.formatMoney(t.valor)}</span>
                        <button data-action="openEditModal" data-id="${t.id}" class="text-[10px] text-brand-medium hover:text-brand-deep opacity-0 group-hover:opacity-100 transition-opacity mt-1 block font-medium">Editar</button>
                    </div>
                </div>`;
            });
            listHtml += `</div>`;
        }

        const emptyState = `
            <div class="text-center py-10 px-4 bg-bg rounded-[16px] border border-dashed border-border">
                <i class="fa-solid fa-receipt text-text-secondary opacity-50 text-4xl mb-3 block"></i>
                <p class="text-sm font-medium text-text-secondary">Nenhuma transação no período.</p>
            </div>
        `;

        return `
        <div class="bg-surface p-6 rounded-[16px] border border-border shadow-sm hover:shadow-md transition-shadow">
            <div class="flex justify-between items-center mb-4">
                <h3 class="font-bold text-text-primary text-base font-primary">Transações Recentes</h3>
                <button data-action="navigate" data-payload="Transacoes" class="text-xs font-bold text-text-secondary hover:text-text-primary transition-colors bg-bg px-3 py-1.5 rounded-lg border border-border">Ver Extrato</button>
            </div>
            <div>
                ${listHtml || emptyState}
            </div>
        </div>`;
    }
};