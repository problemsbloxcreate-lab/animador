/* ===================== auth.js — entrada pelo login do Google do menu do Estúdio Problems =====================
   O login é feito no MENU; aqui só se usa a sessão de lá e o servidor confirma a conta antes de abrir. */
'use strict';
// o Animador mora no endereço único do Estúdio Problems; quem abrir a cópia do GitHub Pages vai para lá
if (location.hostname === 'problemsbloxcreate-lab.github.io') location.replace('https://estudio.problemsraiz.workers.dev/animador/' + location.pathname.replace(/^\/animador\/?/, '') + location.search + location.hash);
document.documentElement.classList.add('turma-locked');
(() => {
  const st = document.createElement('style');
  st.textContent = `html.turma-locked{background:#111216}html.turma-locked body>*:not(#turma-login){display:none!important}
#turma-login{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:radial-gradient(1100px 700px at 50% 35%,#1d2030,#111216 70%);font:14px/1.5 'Segoe UI',system-ui,-apple-system,sans-serif;color:#e9ebef;padding:16px;-webkit-user-select:none;user-select:none;transition:opacity .35s ease}
#turma-login.ep-saindo{opacity:0;pointer-events:none}
#turma-login .ep-c{width:min(380px,100%);text-align:center;display:grid;justify-items:center;gap:4px;animation:epEntra .16s ease-out both}
#turma-login .ep-lg{width:68px;height:68px;border-radius:20px;display:grid;place-items:center;background:linear-gradient(135deg,#3d8bff,#19d3f0);box-shadow:0 14px 40px rgba(61,139,255,.35);margin-bottom:12px;animation:epPulso 1.6s ease-in-out infinite}
#turma-login .ep-nm{font:800 26px/1.05 'Segoe UI',system-ui,sans-serif;letter-spacing:1.5px}
#turma-login .ep-sb{color:#9aa0ab;font-size:12.5px;letter-spacing:.4px}
#turma-login .ep-br{width:180px;height:4px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden;margin:18px 0 8px;position:relative}
#turma-login .ep-br>i{position:absolute;top:0;bottom:0;left:0;width:0;border-radius:4px;background:linear-gradient(90deg,#3d8bff,#19d3f0);transition:width .2s linear}
#turma-login .ep-br::after{content:'';position:absolute;top:0;bottom:0;left:0;width:30%;border-radius:4px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);animation:epBarra 1.3s ease-in-out infinite}
#turma-login .ep-pc{display:flex;gap:8px;justify-content:center;align-items:baseline;font-size:11.5px;color:#8d929c;min-height:17px;max-width:340px;margin:-4px 0 4px}#turma-login .ep-pc b{color:#cfd3da;font-weight:700;font-variant-numeric:tabular-nums;min-width:34px;text-align:right}#turma-login .ep-pc span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:280px;text-align:left}#turma-login.ep-erro .ep-pc{display:none}
#turma-login.ep-erro .ep-br{display:none}#turma-login.ep-erro .ep-lg{animation:none;background:linear-gradient(135deg,#ff6b6b,#ff9a62)}
#turma-login .ep-m{color:#b9bdc6;font-size:13px;min-height:20px;max-width:340px}#turma-login .ep-m .e,#turma-login .ep-m.err{color:#ff8a9a}
#turma-login [hidden]{display:none!important}#turma-login a.ep-bt{display:inline-flex;margin-top:12px;padding:9px 18px;border-radius:10px;background:#3d8bff;color:#fff;text-decoration:none;font-weight:600}#turma-login a.ep-bt:hover{filter:brightness(1.08)}
#turma-login .ep-lg.ep-prog{background:none;box-shadow:0 14px 40px rgba(0,0,0,.45)}#turma-login .ep-lg .ep-img{width:68px;height:68px;display:block}#turma-login.ep-erro .ep-lg .ep-img{opacity:.35}
@keyframes epBarra{0%{transform:translateX(-100%)}100%{transform:translateX(260%)}}@keyframes epPulso{50%{transform:scale(1.05)}}@keyframes epEntra{from{opacity:0}}
@media (prefers-reduced-motion:reduce){#turma-login .ep-lg,#turma-login .ep-br::after,#turma-login .ep-c{animation:none}#turma-login{transition:none}}
#turma-login .tl-out{margin-top:10px;background:none;border:0;color:#7fb0ff;font-size:12px;cursor:pointer;text-decoration:underline}
/* estilo da inicialização do macOS (decisão do dono, 02/11/2026): fundo preto, só o ícone, barra fina e embaixo a % com o que está carregando (igual ao estudio-login.js) */
#turma-login{background:#000}#turma-login .ep-c{gap:0}
#turma-login .ep-lg,#turma-login .ep-lg.ep-prog,#turma-login.ep-erro .ep-lg{width:84px;height:84px;border-radius:0;background:none;box-shadow:none;animation:none;margin:0}#turma-login .ep-lg .ep-img{width:84px;height:84px}
#turma-login .ep-nm,#turma-login .ep-sb{display:none}
#turma-login .ep-br{width:200px;height:5px;border-radius:3px;background:rgba(255,255,255,.16);margin:46px 0 12px}#turma-login .ep-br::after{display:none}#turma-login .ep-br>i{background:#e8e9ec;border-radius:3px;transition:width .35s ease}
#turma-login .ep-pc{font-size:11.5px;color:#7d8089;margin:0}#turma-login .ep-pc b{color:#c3c6cc}
#turma-login:not(.ep-erro) .ep-m{display:none}
/* o ícone do PROGRAMA respira de leve (não fica 100% parado); o do Estúdio fica parado */
#turma-login .ep-lg.ep-prog .ep-img{animation:epRespira 2.6s ease-in-out infinite}@keyframes epRespira{50%{transform:scale(1.045)}}@media (prefers-reduced-motion:reduce){#turma-login .ep-lg.ep-prog .ep-img{animation:none}}
#turma-login a.ep-bt{padding:10px 20px;border-radius:999px;background:rgba(255,255,255,.1);color:#f1f2f4;border:1px solid rgba(255,255,255,.16);font-weight:500;font-size:13.5px;margin-top:18px}#turma-login a.ep-bt:hover{filter:none;background:rgba(255,255,255,.16)}#turma-login .tl-out{color:#9aa0ab;text-decoration:none}#turma-login .ep-m{margin-top:18px}
/* (a mesma tela de carregamento do resto do Estúdio, 12/11/2026) */
/* ===== CARREGAMENTO C (escolha da dona, 12/11/2026): fundo liso; o ícone com um ANEL de progresso em volta e um BRILHO
   suave na cor do programa atrás; embaixo o nome e uma linha "54% · o que está acontecendo". Sem foto, sem barra, sem lista de passos. ===== */
#turma-login{background:#000!important;--pt-tx:#f5f5f7!important;--pt-tx2:rgba(235,235,245,.66)!important}
html[data-tema="claro"] #turma-login{background:#000!important;--pt-tx:#f5f5f7!important;--pt-tx2:rgba(235,235,245,.66)!important} /* fundo PRETO nos dois temas (pedido da dona, 17/11/2026) */
#turma-login::before{content:""!important;position:absolute;inset:0;z-index:0;pointer-events:none;filter:none!important;animation:epBrilho 1.8s ease-in-out infinite alternate!important;background:radial-gradient(260px 260px at 50% calc(50% - 64px),color-mix(in srgb,var(--ep-cor,#5cc4ff) 30%,transparent),transparent 72%)!important}
html[data-tema="claro"] #turma-login::before{background:radial-gradient(260px 260px at 50% calc(50% - 64px),color-mix(in srgb,var(--ep-cor,#5cc4ff) 22%,transparent),transparent 72%)!important}
#turma-login::after{display:none!important}
#turma-login .ep-c{display:grid!important;grid-template-columns:auto auto;justify-content:center;align-items:center;column-gap:6px;row-gap:0!important;transform:translateY(-4vh)!important;width:auto!important;text-align:center}
#turma-login .ep-lg,#turma-login .ep-lg.ep-prog,#turma-login.ep-erro .ep-lg{grid-column:1/-1;justify-self:center;position:relative;width:60px!important;height:60px!important;margin:30px!important;border-radius:15px!important;overflow:visible!important;box-shadow:none!important;background:none!important;animation:none!important;transform:none!important}
/* só a LOGO pulsa; o anel fica parado; o brilho atrás pisca leve (pedido da dona, 12/11/2026) */
@keyframes epRespira2{50%{transform:scale(1.06)}}@keyframes epBrilho{from{opacity:.6}to{opacity:1}}
/* o anel: fica 16 px para fora do ícone; a parte cheia segue a porcentagem (--ep-p, posto pelo contador) */
#turma-login .ep-lg::before{content:"";position:absolute;inset:-30px;border-radius:50%;background:conic-gradient(var(--pt-tx) calc(var(--ep-p,0) * 1%),color-mix(in srgb,var(--pt-tx) 13%,transparent) 0);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 4px),#000 calc(100% - 4px));mask:radial-gradient(farthest-side,transparent calc(100% - 4px),#000 calc(100% - 4px));transition:background .3s}
#turma-login .ep-lg::after{display:none!important}
#turma-login .ep-lg :is(.ep-img,.ep-cam),#turma-login .ep-lg.ep-prog .ep-img{width:60px!important;height:60px!important;border-radius:14px!important;display:block;box-shadow:0 8px 22px rgba(0,0,0,.3);animation:epRespira2 2.6s ease-in-out infinite!important}
@media (prefers-reduced-motion:reduce){#turma-login::before,#turma-login .ep-lg :is(.ep-img,.ep-cam){animation:none!important}}
#turma-login .ep-lg:not(.ep-prog){background:none!important}
#turma-login .ep-lg.ep-prog .ep-cam{display:none!important} /* com o ícone do programa, a claquete do Estúdio some (antes aparecia embaixo, por cima do título) */
#turma-login .ep-nm{grid-column:1/-1;display:block!important;margin:26px 0 4px!important;font:600 20px/1.25 "Inter","Segoe UI Variable Text","Segoe UI",system-ui,sans-serif!important;letter-spacing:-.01em!important;color:var(--pt-tx)!important;text-shadow:none!important}
#turma-login .ep-sb,#turma-login .ep-br,#turma-login [data-ep-arq]{display:none!important}
#turma-login .ep-pc{margin:0!important;justify-self:end}
#turma-login .ep-pc b{font:600 13.5px "Inter","Segoe UI Variable Text","Segoe UI",system-ui,sans-serif!important;color:var(--pt-tx)!important;font-variant-numeric:tabular-nums;text-shadow:none!important}
#turma-login .ep-pc b::after{content:" ·";color:var(--pt-tx2)}
#turma-login .ep-pc b{display:inline-block!important;min-width:3.4em!important;text-align:right!important;font-variant-numeric:tabular-nums!important;white-space:nowrap} /* % com largura fixa: 9%, 97% e 100% não empurram a frase (pedido da dona, 12/11/2026) */
#turma-login .ep-c{column-gap:5px!important} /* número e frase juntos, sem vão grande */
/* ===== CARREGAMENTO 3.0 · Margarida (pedido da dona, 07/12/2026): o mesmo de todo o Estúdio. BARRA de progresso no lugar do anel, no TEMA da pessoa
   (claro no claro, escuro no escuro), ícone, nome, barra 240x4 e "% · passo". A % vem do motor comum (EstudioProgresso) e continua a da tela anterior. ===== */
html body #turma-login{background:#151517!important;--pt-tx:#f5f5f7!important;--pt-tx2:rgba(235,235,245,.64)!important;--pt-ac:#5cc4ff;--pt-tr:rgba(255,255,255,.14)}
html[data-tema="claro"] body #turma-login,html[data-tema="claro"] #turma-login{background:#f5f5f7!important;--pt-tx:#1d1d1f!important;--pt-tx2:rgba(60,60,67,.72)!important;--pt-ac:#0a74c9;--pt-tr:rgba(0,0,0,.1)}
html[data-tema="claro"] #turma-login::before{background:radial-gradient(260px 260px at 50% calc(50% - 64px),color-mix(in srgb,var(--ep-cor,#5cc4ff) 16%,transparent),transparent 72%)!important}
html body #turma-login .ep-c .ep-lg,html body #turma-login .ep-c .ep-lg.ep-prog{margin:0!important}html body #turma-login .ep-lg::before{display:none!important}
html body #turma-login .ep-nm{margin:20px 0 0!important;color:var(--pt-tx)!important}
html body #turma-login .ep-br{display:block!important;grid-column:1/-1;justify-self:center;width:240px!important;height:4px!important;margin:16px 0 10px!important;padding:0!important;border:0!important;border-radius:2px!important;background:var(--pt-tr)!important;overflow:hidden!important}
html body #turma-login .ep-br>i{display:block!important;height:100%!important;width:0;min-width:2%;background:var(--pt-ac)!important;border-radius:2px!important;transition:width .3s ease!important;animation:none!important}
html body #turma-login.ep-erro .ep-br>i{background:#ff453a!important}
html body #turma-login :is(.ep-nm,.ep-m,.ep-pc){text-shadow:none!important}

#turma-login .ep-m,#turma-login:not(.ep-erro) .ep-m{display:block!important;justify-self:start;margin:0!important;font:400 13.5px "Inter","Segoe UI Variable Text","Segoe UI",system-ui,sans-serif!important;color:var(--pt-tx2)!important;text-shadow:none!important;max-width:60vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#turma-login.ep-erro .ep-pc{display:none!important}#turma-login.ep-erro .ep-m{grid-column:1/-1;justify-self:center;white-space:normal;color:var(--pt-tx)!important}
#turma-login.ep-erro .ep-lg::before{background:color-mix(in srgb,#ff453a 70%,transparent)}
#turma-login a.ep-bt{grid-column:1/-1;justify-self:center;border-radius:999px!important}
@media (prefers-reduced-motion:reduce){#turma-login .ep-lg{animation:none}}
`;
  document.head.appendChild(st);
})();

const TurmaAuth = {
  SDK: 'https://www.gstatic.com/firebasejs/10.14.1/',
  fb: null, email: null, passed: false, _gate: null,
  async loadSdk() {
    if (window.firebase?.auth) return;
    for (const f of ['firebase-app-compat.js', 'firebase-auth-compat.js']) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = this.SDK + f; s.onload = ok; s.onerror = () => no(new Error('Não consegui carregar o login do Google. Verifique a internet e recarregue.')); document.head.appendChild(s); });
  },
  async init() {
    await this.loadSdk();
    const cfg = (typeof TURMA_CONFIG !== 'undefined' && TURMA_CONFIG.firebase) || null;
    if (!cfg || !cfg.apiKey) throw new Error('Falta a configuração do Firebase em js/config.js.');
    try { await window.EstudioPasse?.pronto; } catch { } // veio do outro endereço com o login junto (estudio-conta.js)
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    this.fb = firebase.auth();
    await this.fb.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
    try { await this.fb.getRedirectResult(); } catch { }
    return new Promise(r => { const u = this.fb.onAuthStateChanged(x => { u(); r(x); }); });
  },
  async token(force) { const u = this.fb?.currentUser; return u ? u.getIdToken(!!force) : null; },
  // o servidor confirma se a conta pode entrar
  async check() {
    const srv = typeof TURMA_CONFIG !== 'undefined' && TURMA_CONFIG.iaServidor;
    if (!srv) throw new Error('Falta o endereço do servidor do Estúdio Problems em js/config.js.');
    let r; try { r = await fetch(srv + '/quem', { headers: { authorization: 'Bearer ' + await this.token(true) }, cache: 'no-store' }); } catch { throw new Error('Não consegui falar com o servidor do Estúdio Problems. Verifique a internet e tente de novo.'); }
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.email) return j.email;
    const e = new Error(j.error?.message || 'Esta conta não tem acesso ao Estúdio Problems.'); e.denied = r.status === 401 || r.status === 403; throw e;
  },
  // o login é no MENU: manda para lá e, depois de entrar, o menu traz a pessoa de volta para cá (?volta=)
  menuUrl(volta) {
    const base = (typeof TURMA_CONFIG !== 'undefined' && TURMA_CONFIG.menuUrl) || '../';
    const u = new URL(base, location.href); if (volta !== false) u.searchParams.set('volta', location.href); return u.href;
  },
  irParaMenu(volta) { location.href = this.menuUrl(volta); },
  async signOut() { try { await fetch('/sair', { method: 'POST', credentials: 'same-origin' }); } catch { } try { await this.fb?.signOut(); } catch { } this.irParaMenu(false); }, // /sair: apaga a sessão do porteiro (se houver)
  ui() {
    let el = document.getElementById('turma-login');
    if (!el) {
      el = document.createElement('div'); el.id = 'turma-login';
      // aba do Ateliê (?atelie=): a tela de carregamento mostra ANIMADOR | ATELIÊ com o ícone do Ateliê
      const at = new URLSearchParams(location.search).has('atelie'); el.style.setProperty('--ep-cor', at ? '#ffb04a' : '#3fd6f2'); // brilho do carregamento na cor do programa
      // logo = o ícone do ANIMADOR (o mesmo da aba e do cabeçalho); na aba do Ateliê, o ícone do ATELIÊ (paleta laranja, icones/atelie.svg)
      const icone = '<img class="ep-img" alt="" src="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 28 28%27%3E%3Cdefs%3E%3ClinearGradient id=%27g%27 x1=%270%27 y1=%270%27 x2=%271%27 y2=%271%27%3E%3Cstop offset=%270%27 stop-color=%27%238a8a8a%27/%3E%3Cstop offset=%271%27 stop-color=%27%23d8d8d8%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=%2728%27 height=%2728%27 rx=%278%27 fill=%27url(%23g)%27/%3E%3Cg transform=%27translate(5.5 5.5) scale(.7083)%27 fill=%27none%27 stroke=%27%231b1b1b%27 stroke-width=%272.2%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Ccircle cx=%2712%27 cy=%275%27 r=%272.2%27/%3E%3Cpath d=%27M12 7.2v6.4M12 9.3l-4.2 2.4-1.5 3.3M12 9.3l4.2-1.8 2.3-2.5M12 13.6l-2.9 3.6-.6 4.3M12 13.6l3.3 3 1.5 4%27/%3E%3C/g%3E%3C/svg%3E">';
      const EI = window.EstudioIcones; // ícones novos (An / At; ADM › Ícones)
      if (at) { document.title = 'ATELIÊ · Estúdio Problems'; if (EI) EI.usar('at'); else { const li = document.querySelector('link[rel="icon"]'); if (li) li.href = 'icones/atelie.svg'; } } // Ateliê: título e ícone dele já no carregamento
      el.innerHTML = `<div class="ep-c"><div class="ep-lg ep-prog">${EI ? '<img class="ep-img" alt="" data-estudio-icone-img="' + (at ? 'at' : 'an') + '" src="' + EI.url(at ? 'at' : 'an') + '">' : at ? '<img class="ep-img" alt="" src="icones/atelie.svg">' : icone}</div><div class="ep-nm">${at ? 'Abrindo o Ateliê' : 'Abrindo o Animador'}</div><div class="ep-sb">Estúdio Problems</div><div class="ep-br"><i data-ep-barra></i></div><div class="ep-pc"><b data-ep-pct>0%</b><span data-ep-arq></span></div>
        <div class="ep-m" data-msg></div><a class="ep-bt" data-menu hidden>Ir para o menu</a></div>`;
      (document.body || document.documentElement).appendChild(el);
    }
    return el;
  },
  msg(t, err, spin) { const el = this.ui(), m = el.querySelector('[data-msg]'); el.classList.toggle('ep-erro', !!err); m.className = 'ep-m' + (err ? ' err' : ''); m.innerHTML = t; },
  status(t) { this.msg(t, false, true); },
  // sessão do Google (feita no menu) — usado pela IA e pela mídia da equipe; se caiu, volta para o menu
  async loginOnly() {
    try { if (!this.fb) await this.init(); } catch { }
    if (this.fb?.currentUser) { this.email = this.fb.currentUser.email || null; return this.email; }
    UI.toast('Sua sessão do Google acabou. Entre de novo pelo menu do Estúdio Problems.', { kind: 'err' });
    setTimeout(() => this.irParaMenu(), 1600); return null;
  },
  get logged() { return !!this.fb?.currentUser; },
  // nome e foto da "Minha conta" do menu (porteiro: /conta); se não tiver nada mudado lá, os do Google
  perfil() {
    return this._perfil || (this._perfil = (async () => {
      const u = this.fb?.currentUser, base = { email: this.email, nome: u?.displayName || String(this.email || '').split('@')[0], foto: u?.photoURL || null };
      try { const r = await fetch('/conta', { credentials: 'same-origin', cache: 'no-store' }); if (r.ok && r.headers.get('x-porteiro')) return { ...base, ...(await r.json()) }; } catch { }
      return base;
    })());
  },
  // tela de entrada: só resolve quando há sessão do Google E a conta está liberada pelo servidor
  _esc(t) { return String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  gate() {
    if (this.passed) return Promise.resolve(this.email);
    if (this._gate) return this._gate;
    return (this._gate = new Promise(async resolve => {
      const el = this.ui(), toMenu = el.querySelector('[data-menu]');
      toMenu.href = this.menuUrl();
      const fail = (t, voltar) => { this.msg(this._esc(t), true); toMenu.hidden = false; if (voltar === false) toMenu.href = this.menuUrl(false); };
      try {
        this.status('Carregando…');
        const u = await this.init();
        if (!u) { this.status('Abrindo o menu para entrar com o Google…'); return this.irParaMenu(); }
        this.status('Conferindo seu acesso…');
        this.email = await this.check(); this.passed = true;
        // o Animador aparece por baixo e a tela de carregamento some com fade (igual em todos os programas)
        // espera o Animador desenhar a tela inicial por baixo (2 quadros) e só então começa o fade, para ele não ser engolido
        document.documentElement.classList.remove('turma-locked'); resolve(this.email);
        // a tela só sai quando as imagens e arquivos que a tela inicial pediu terminaram de baixar (no máximo 12 s)
        this.status('Abrindo…'); try { await window.EstudioProgresso?.esperarTudo(12000); } catch { }
        requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.add('ep-saindo'); setTimeout(() => el.remove(), 380); }));
      } catch (e) {
        if (e.denied) { try { await this.fb?.signOut(); } catch { } return fail(e.message + ' Entre com outra conta pelo menu.', false); }
        fail(e.message || String(e));
      }
    }));
  },
};
// a tela de carregamento aparece já, antes dos outros scripts do Animador carregarem
try { TurmaAuth.status('Carregando…'); } catch { }
