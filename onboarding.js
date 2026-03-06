import { db, Database } from './db.js';
import { Utils } from './utils.js';

export const OnboardingFlow = {
    userData: {
        nome: '',
        setupType: '', 
        mentorStyle: 'equilibrado'
    },

    init: function() {
        const container = document.getElementById('onboarding-fullscreen');
        if (!container) return;
        
        const splash = document.getElementById('splash-screen');
        if (splash) {
            splash.remove(); 
        }

        container.classList.remove('hidden');
        container.style.zIndex = '999999';
        container.style.pointerEvents = 'auto';
        
        this.renderStep1();
    },

    renderStep1: function() {
        const container = document.getElementById('onboarding-fullscreen');
        
        // Fundo limpo (bg-bg) com luzes suaves de fundo, e Card Pequeno e Compacto (max-w-sm)
        container.innerHTML = `
        <div class="fixed inset-0 flex items-center justify-center p-4 bg-bg z-[10000]">
            <div class="absolute inset-0 overflow-hidden pointer-events-none">
                <div class="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-brand-soft/10 blur-3xl"></div>
                <div class="absolute bottom-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-brand-medium/5 blur-3xl"></div>
            </div>

            <div class="w-full max-w-sm bg-surface p-8 rounded-[24px] border border-border shadow-2xl relative overflow-hidden z-[10001] animate-fadeIn">
                <div class="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-brand-medium to-brand-deep"></div>
                
                <div class="flex flex-col items-center text-center mb-6 relative z-10">
                    <img src="assets/anora.png" class="w-16 h-16 rounded-full border-2 border-surface shadow-md mb-4 object-cover">
                    <h2 class="text-xl font-bold text-text-primary font-primary mb-1">Oi, eu sou a Anora.</h2>
                    <p class="text-sm text-text-secondary">Sua inteligência financeira pessoal. Como você gosta de ser chamado?</p>
                </div>

                <div class="space-y-4 relative z-50 pointer-events-auto">
                    <div>
                        <input type="text" id="ob-name" placeholder="Ex: Maria Eduarda" class="w-full bg-bg border border-border rounded-[12px] p-3 text-text-primary text-center font-bold text-base focus:outline-none focus:border-brand-medium focus:ring-2 focus:ring-brand-soft/20 transition-all shadow-sm">
                    </div>
                    
                    <button type="button" id="ob-btn-continue-1" class="w-full bg-brand-deep text-white font-bold py-3 text-sm rounded-[12px] hover:bg-brand-medium transition-colors shadow-medium flex items-center justify-center gap-2 cursor-pointer">
                        Continuar <i class="fa-solid fa-arrow-right"></i>
                    </button>
                </div>
            </div>
        </div>`;

        setTimeout(() => {
            const input = document.getElementById('ob-name');
            const btn = document.getElementById('ob-btn-continue-1');
            
            if (input) input.focus();

            const avancar = () => {
                const name = input ? input.value.trim() : '';
                if (!name) {
                    alert("Por favor, digite seu nome para continuarmos.");
                    return;
                }
                this.userData.nome = name;
                try { Database.updateUser({ nome: name }); } catch(e) { console.error(e); }
                this.renderStep2();
            };

            if (btn) btn.addEventListener('click', avancar);
            if (input) input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') avancar();
            });
        }, 50);
    },

    renderStep2: function() {
        const firstName = this.userData.nome.split(' ')[0];
        const container = document.getElementById('onboarding-fullscreen');
        
        container.innerHTML = `
        <div class="fixed inset-0 flex items-center justify-center p-4 bg-bg z-[10000]">
            <div class="absolute inset-0 overflow-hidden pointer-events-none">
                <div class="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-brand-soft/10 blur-3xl"></div>
                <div class="absolute bottom-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-brand-medium/5 blur-3xl"></div>
            </div>

            <div class="w-full max-w-sm bg-surface p-8 rounded-[24px] border border-border shadow-2xl relative overflow-hidden z-[10001] animate-fadeIn">
                <div class="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-brand-medium to-brand-deep"></div>
                
                <div class="mb-6 relative z-10 pointer-events-auto">
                    <button type="button" id="ob-btn-back-2" class="text-text-secondary hover:text-text-primary mb-4 block cursor-pointer text-sm font-bold"><i class="fa-solid fa-arrow-left mr-1"></i> Voltar</button>
                    <h2 class="text-xl font-bold text-text-primary font-primary mb-1">Muito prazer, ${Utils.escapeHTML(firstName)}.</h2>
                    <p class="text-sm text-text-secondary leading-relaxed">Qual é o nosso ponto de partida?</p>
                </div>

                <div class="space-y-3 relative z-50 pointer-events-auto">
                    <button type="button" id="ob-btn-ofx" class="cursor-pointer w-full bg-brand-soft/10 border border-brand-medium text-brand-deep p-4 rounded-[16px] hover:bg-brand-soft/20 transition-colors flex items-center gap-4 text-left group shadow-sm">
                        <div class="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0 group-hover:scale-110 transition-transform">
                            <i class="fa-solid fa-file-invoice-dollar text-lg text-brand-medium"></i>
                        </div>
                        <div>
                            <span class="block text-sm font-bold mb-0.5">Automático (Recomendado)</span>
                            <span class="block text-[11px] font-medium opacity-80">Importar arquivo OFX do seu banco</span>
                        </div>
                    </button>

                    <div class="relative flex py-2 items-center pointer-events-none">
                        <div class="flex-grow border-t border-border"></div>
                        <span class="flex-shrink-0 mx-3 text-text-secondary text-[10px] font-bold uppercase tracking-wider">OU</span>
                        <div class="flex-grow border-t border-border"></div>
                    </div>

                    <button type="button" id="ob-btn-manual" class="cursor-pointer w-full bg-bg border border-border text-text-primary p-4 rounded-[16px] hover:border-text-primary transition-colors flex items-center gap-4 text-left group shadow-sm">
                        <div class="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center shadow-sm shrink-0 group-hover:scale-110 transition-transform">
                            <i class="fa-solid fa-pen text-sm text-text-secondary"></i>
                        </div>
                        <div>
                            <span class="block text-sm font-bold mb-0.5">Começar do Zero</span>
                            <span class="block text-[11px] text-text-secondary">Cadastrar minha conta manualmente</span>
                        </div>
                    </button>
                </div>
            </div>
            
            <input type="file" id="input-ofx-onboarding" accept=".ofx" class="hidden">
        </div>`;

        setTimeout(() => {
            const btnBack = document.getElementById('ob-btn-back-2');
            const btnOfx = document.getElementById('ob-btn-ofx');
            const btnManual = document.getElementById('ob-btn-manual');
            const ofxInput = document.getElementById('input-ofx-onboarding');

            if (btnBack) btnBack.addEventListener('click', () => this.renderStep1());
            if (btnManual) btnManual.addEventListener('click', () => this.renderManualSetup());
            
            if (btnOfx && ofxInput) {
                btnOfx.addEventListener('click', () => ofxInput.click());
                
                ofxInput.onchange = async (e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    try {
                        const text = await file.text();
                        const ofxData = Utils.parseOFX(text);
                        
                        const novoBancoId = Date.now();
                        const novoBanco = {
                            id: novoBancoId,
                            nome: "Conta Principal (OFX)",
                            cor: "#8B5CF6",
                            saldoInicial: ofxData.balance || 0,
                            dataCriacao: new Date().toISOString().split('T')[0]
                        };
                        Database.add('bancos', novoBanco);

                        ofxData.transactions.forEach(tx => {
                            const tipo = tx.type === 'DEBIT' ? 'despesa' : 'receita';
                            Database.add('transacoes', {
                                id: Date.now() + Math.floor(Math.random() * 10000), 
                                bancoId: novoBancoId,
                                tipo: tipo,
                                valor: Math.abs(tx.amount),
                                data: tx.date,
                                desc: tx.memo || 'Importação OFX',
                                categoria: tipo === 'despesa' ? 'Outros' : 'Outras Receitas',
                                isCartao: false,
                                codigoRef: tx.fitid
                            });
                        });
                        
                        if (Utils && Utils.showToast) {
                            Utils.showToast(`${ofxData.transactions.length} transações importadas com sucesso!`, 'success');
                        } else {
                            alert(`${ofxData.transactions.length} transações importadas com sucesso!`);
                        }
                        
                        this.userData.setupType = 'ofx';
                        this.renderStep3();
                    } catch (err) {
                        console.error(err);
                        alert("Erro ao ler o arquivo OFX. Por favor, escolha a configuração manual.");
                    }
                };
            }
        }, 50);
    },

    renderManualSetup: function() {
        const container = document.getElementById('onboarding-fullscreen');
        container.innerHTML = `
        <div class="fixed inset-0 flex items-center justify-center p-4 bg-bg z-[10000]">
            <div class="absolute inset-0 overflow-hidden pointer-events-none">
                <div class="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-brand-soft/10 blur-3xl"></div>
                <div class="absolute bottom-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-brand-medium/5 blur-3xl"></div>
            </div>

            <div class="w-full max-w-sm bg-surface p-8 rounded-[24px] border border-border shadow-2xl relative overflow-hidden z-[10001] animate-fadeIn">
                <div class="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-brand-medium to-brand-deep"></div>
                
                <div class="mb-6 relative z-10 pointer-events-auto">
                    <button type="button" id="ob-btn-back-manual" class="text-text-secondary hover:text-text-primary mb-4 block cursor-pointer text-sm font-bold"><i class="fa-solid fa-arrow-left mr-1"></i> Voltar</button>
                    <h2 class="text-xl font-bold text-text-primary font-primary mb-1">Conta Principal</h2>
                    <p class="text-sm text-text-secondary">Onde seu dinheiro dorme?</p>
                </div>

                <div class="space-y-4 relative z-50 pointer-events-auto">
                    <div>
                        <label class="block text-[11px] font-bold text-text-secondary uppercase mb-1 ml-1">Nome da Instituição</label>
                        <input type="text" id="ob-bank-name" placeholder="Ex: Nubank, Itaú..." class="w-full bg-bg border border-border rounded-[12px] p-3 text-text-primary font-bold text-sm focus:outline-none focus:border-brand-medium focus:ring-2 focus:ring-brand-soft/20 transition-all shadow-sm">
                    </div>
                    <div>
                        <label class="block text-[11px] font-bold text-text-secondary uppercase mb-1 ml-1">Saldo Atual</label>
                        <div class="relative">
                            <span class="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary font-bold text-sm pointer-events-none">R$</span>
                            <input type="number" step="0.01" id="ob-bank-balance" placeholder="0.00" class="w-full bg-bg border border-border rounded-[12px] py-3 pl-10 pr-3 text-text-primary font-mono text-base font-bold focus:outline-none focus:border-brand-medium focus:ring-2 focus:ring-brand-soft/20 transition-all shadow-sm">
                        </div>
                    </div>
                    <button type="button" id="ob-btn-save-manual" class="w-full bg-brand-deep text-white font-bold py-3 text-sm mt-2 rounded-[12px] hover:bg-brand-medium transition-colors shadow-medium flex items-center justify-center gap-2 cursor-pointer">
                        Criar Conta <i class="fa-solid fa-check"></i>
                    </button>
                </div>
            </div>
        </div>`;
        
        setTimeout(() => {
            const inputBank = document.getElementById('ob-bank-name');
            const inputBalance = document.getElementById('ob-bank-balance');
            const btnBack = document.getElementById('ob-btn-back-manual');
            const btnSave = document.getElementById('ob-btn-save-manual');
            
            if (inputBank) inputBank.focus();

            if (btnBack) btnBack.addEventListener('click', () => this.renderStep2());
            
            const salvarConta = () => {
                const nome = inputBank ? inputBank.value.trim() : '';
                const saldoStr = inputBalance ? inputBalance.value : '0';
                const saldo = parseFloat(saldoStr) || 0;

                if (!nome) {
                    alert("Por favor, digite o nome da sua instituição bancária para continuar.");
                    return;
                }

                const novoBanco = {
                    id: Date.now(),
                    nome: nome,
                    cor: "#8B5CF6",
                    saldoInicial: saldo,
                    dataCriacao: new Date().toISOString().split('T')[0]
                };
                
                Database.add('bancos', novoBanco);
                this.userData.setupType = 'manual';
                this.renderStep3();
            };

            if (btnSave) btnSave.addEventListener('click', salvarConta);
            if (inputBalance) inputBalance.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') salvarConta();
            });
        }, 50);
    },

    renderStep3: function() {
        const container = document.getElementById('onboarding-fullscreen');
        container.innerHTML = `
        <div class="fixed inset-0 flex items-center justify-center p-4 bg-bg z-[10000]">
            <div class="absolute inset-0 overflow-hidden pointer-events-none">
                <div class="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-brand-soft/10 blur-3xl"></div>
                <div class="absolute bottom-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-brand-medium/5 blur-3xl"></div>
            </div>

            <div class="w-full max-w-sm bg-surface p-8 rounded-[24px] border border-border shadow-2xl relative overflow-hidden z-[10001] animate-fadeIn">
                <div class="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-brand-medium to-brand-deep"></div>
                
                <div class="flex flex-col items-center text-center mb-6 relative z-10 pointer-events-auto">
                    <div class="w-12 h-12 rounded-full bg-brand-soft/20 flex items-center justify-center text-brand-medium text-xl mx-auto mb-3">
                        <i class="fa-solid fa-brain"></i>
                    </div>
                    <h2 class="text-xl font-bold text-text-primary font-primary mb-1">Personalidade</h2>
                    <p class="text-sm text-text-secondary leading-relaxed">Como você quer que eu avalie seus gastos?</p>
                </div>

                <div class="space-y-3 relative z-50 pointer-events-auto">
                    <button type="button" id="ob-btn-suave" class="cursor-pointer w-full bg-bg border border-border p-4 rounded-[16px] text-left hover:border-brand-medium transition-all group shadow-sm">
                        <div class="text-sm font-bold text-text-primary group-hover:text-brand-medium mb-0.5 flex items-center gap-2">🍃 Suave</div>
                        <div class="text-xs text-text-secondary leading-tight font-medium">Elogios abundantes e pouca cobrança.</div>
                    </button>
                    
                    <button type="button" id="ob-btn-equilibrado" class="cursor-pointer w-full bg-white border-2 border-brand-medium p-4 rounded-[16px] text-left shadow-md overflow-hidden relative">
                        <div class="absolute top-0 right-0 bg-brand-medium text-white text-[8px] font-bold px-3 py-1 rounded-bl-[12px] uppercase tracking-wider shadow-sm">Recomendado</div>
                        <div class="text-sm font-bold text-brand-deep mb-0.5 flex items-center gap-2 mt-0.5">⚖️ Equilibrado</div>
                        <div class="text-xs text-text-primary font-medium leading-tight">Dicas sinceras e alertas em tempo real.</div>
                    </button>

                    <button type="button" id="ob-btn-rigoroso" class="cursor-pointer w-full bg-bg border border-border p-4 rounded-[16px] text-left hover:border-danger transition-all group shadow-sm">
                        <div class="text-sm font-bold text-text-primary group-hover:text-danger mb-0.5 flex items-center gap-2">🎯 Rigoroso</div>
                        <div class="text-xs text-text-secondary leading-tight font-medium">Foco total em economia brava.</div>
                    </button>
                </div>
            </div>
        </div>`;

        setTimeout(() => {
            const btnSuave = document.getElementById('ob-btn-suave');
            const btnEquilibrado = document.getElementById('ob-btn-equilibrado');
            const btnRigoroso = document.getElementById('ob-btn-rigoroso');

            if (btnSuave) btnSuave.addEventListener('click', () => this.finish('suave'));
            if (btnEquilibrado) btnEquilibrado.addEventListener('click', () => this.finish('equilibrado'));
            if (btnRigoroso) btnRigoroso.addEventListener('click', () => this.finish('rigoroso'));
        }, 50);
    },

    finish: function(style) {
        try {
            this.userData.mentorStyle = style;
            Database.updateUser({ mentorStyle: style });

            const container = document.getElementById('onboarding-fullscreen');
            
            container.innerHTML = `
            <div class="fixed inset-0 flex items-center justify-center p-6 bg-brand-deep text-white z-[10000]">
                <div class="flex flex-col items-center justify-center text-center">
                    <i class="fa-solid fa-circle-notch fa-spin text-4xl text-brand-medium mb-4"></i>
                    <h2 class="text-xl font-bold text-white tracking-wide animate-pulse">Acessando o Sistema...</h2>
                </div>
            </div>`;

            setTimeout(() => {
                container.classList.add('opacity-0', 'transition-opacity', 'duration-500');
                setTimeout(() => {
                    container.remove(); 
                    if (window.App && typeof window.App.bootMainApp === 'function') {
                        window.App.bootMainApp();
                    } else {
                        window.location.reload();
                    }
                }, 500);
            }, 1500);
        } catch (error) {
            console.error("Erro ao finalizar:", error);
            alert("Erro ao finalizar configuração: " + error.message);
        }
    }
};

window.OnboardingFlow = OnboardingFlow;