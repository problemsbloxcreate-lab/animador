/* ===================== inicio.js — liga os botões das barras (ícones e ações) ===================== */
'use strict';
(() => {
  const poe = (id, icone, txt, fn) => { const b = $('#' + id); if (!b) return; b.innerHTML = ic(icone, 15) + (txt ? `<span>${txt}</span>` : ''); if (fn) b.onclick = fn; };
  poe('b-undo', 'undo', '', () => App.undo()); poe('b-redo', 'redo', '', () => App.redo());
  poe('b-regua', 'ruler', '', () => App.trocaRegua()); $('#b-regua').classList.toggle('on', App.regua());
  poe('b-onion', 'onion', '', () => { App.onion = !App.onion; $('#b-onion').classList.toggle('on', App.onion); App.pinta(); });
  $('#b-ia')?.remove(); /* SEM IA (05/11/2026) */ { const b = $('#b-atelie'); if (b) { b.innerHTML = '<span class="ic-atelie ic-ep" data-estudio-icone="at" aria-label="Ateliê"></span>'; b.classList.add('so-icone'); b.title = 'Ateliê de personagens (abrir no Animador ou numa aba nova)'; b.onclick = () => App.abrirAtelie(); } } // ícone do Ateliê (paleta laranja), pergunta simples × completo
  // MAIS (05/11/2026): a IA e o Ateliê saíram da barra e ficam neste menu
  // a casca de cebola foi para o menu ⋯ (a tecla O continua); o "Design padrão" continua na barra quando algo mudou
  poe('b-mais', 'dots', '', () => { const r = $('#b-mais').getBoundingClientRect();
    UI.ctx(r.right - 260, r.bottom + 4, [
      { label: 'Animar com a IA…', icon: 'sparkles', ai: true, action: () => IA.abrir(Lado.foco()) },
      { label: 'Ateliê de personagens…', iconHtml: '<span class="ic-atelie ic-ep ctx-ic-at" data-estudio-icone="at" aria-hidden="true"></span>', action: () => App.abrirAtelie() }, '-',
      !App.P?.rive && { label: 'Casca de cebola', key: 'O', checked: !!App.onion, action: () => $('#b-onion').click() }, // só no LEGACY
      '-',
      { label: 'Pronto: pôr no Publicações', iconHtml: '<span class="ic-ep ctx-ic-at" data-estudio-icone="x-publicacoes" aria-hidden="true"></span>', action: () => Exportar.pronto() }, App.P?.publicacoes?.id && { label: 'Tirar do Publicações', icon: 'trash', danger: true, action: () => Exportar.tirarPub() },
      { label: 'Baixar .animador', icon: 'file', action: () => Toon.baixar(App.P) },
      { label: 'Citar este quadro em mensagens…', icon: 'chat', action: () => Citacao.animacao(App.P, App.q, App.sel) }]);
    try { window.EstudioIcones?.pinta?.($('#ctx-root')); } catch { } });
  { const b = $('#b-pub'); if (b) { b.onclick = () => Exportar.pronto(); b.oncontextmenu = e => { e.preventDefault(); Exportar.menuPub(e.clientX, e.clientY); }; } } // PRONTO → Publicações (ícone Pu, 10/11/2026)
  poe('b-exportar', 'download', 'Exportar', () => Exportar.abrir()); { const b = $('#b-exportar'); if (b) b.title = 'Exportar o vídeo (MP4)'; } // 2.0: com as ferramentas na barra do palco, o topo tem espaço para o texto (botão principal)
  poe('h-pers', 'plus', '', () => App.addPersonagem()); poe('h-cen', 'paisagem', '', () => { const r = $('#h-cen').getBoundingClientRect(); App.menuCenario(r.left, r.bottom + 4); }); { const b = $('#h-cen'); if (b) { b.classList.remove('ia'); b.title = 'Pôr um cenário na cena (menu rápido: prontos ou da nuvem)'; } } /* o ícone Cn (da ADM) é só do botão que abre a janela Cenários (na Mídia); este abre um menu */ poe('h-img', 'image', '', () => App.addImagem()); poe('h-forma', 'shapes', '', () => { const r = $('#h-forma').getBoundingClientRect(); App.menuForma(r.left, r.bottom + 4); }); poe('h-txt', 'text', '', () => App.addTexto()); poe('h-pasta', 'folder', '', () => App.addPasta());
  /* ORGANIZAR EM PASTAS (26/11/2026): botão criado aqui, ao lado da pasta nova (sem mexer no index.html, que fica até 10 min em cache) */
  { const bp = $('#h-pasta'); if (bp && !$('#h-org')) { const b = document.createElement('button'); b.className = 'ibtn'; b.id = 'h-org'; b.title = 'Organizar em pastas: Cenário, Personagens, Inserts, Letreiros, Efeitos (nada muda no vídeo; Ctrl+Z desfaz)'; bp.after(b); } poe('h-org', 'layers', '', () => App.organizarPastas()); }
  poe('t-ini', 'start', '', () => App.setQ(0)); poe('t-ant', 'prev', '', () => App.setQ(App.q - 1, { som: true })); poe('b-tocar', 'play', '', () => App.tocar()); TelaCheia.liga(); // TELA CHEIA da prévia (js/app.js), botão ao lado do play
  poe('t-prox', 'next', '', () => App.setQ(App.q + 1, { som: true })); poe('t-fim', 'end', '', () => App.setQ(Modelo.ultimoQuadro(App.P)));
  /* VELOCIDADE DO PLAY (11/12/2026): seletor criado aqui, ao lado do "último quadro" (o index.html fica em cache) */
  { const bf = $('#t-fim'); if (bf && !$('#t-vel')) { const s = document.createElement('select'); s.id = 't-vel'; s.setAttribute('aria-label', 'Velocidade do play'); s.style.cssText = 'width:72px;flex:none;padding:2px 6px;font-size:12px;margin-left:4px';
    s.innerHTML = '<option value="0.5">0,5x</option><option value="1">1x</option><option value="1.5">1,5x</option><option value="2">2x</option><option value="pers">Personalizado…</option>'; bf.after(s); } App.ligaVel(); }
  poe('t-loop', 'loop', '', () => { Folha.loop = !Folha.loop; $('#t-loop').classList.toggle('on', Folha.loop); });
  poe('t-leve', 'bolt', 'Prévia leve', () => PreviaLeve.troca()); PreviaLeve.pintaBotao(); // PRÉVIA LEVE (js/acabamento.js)
  poe('t-chave', 'diamond', 'Chave', () => App.chaveAqui()); poe('t-tira', 'minus', 'Tirar', () => App.tiraChave());
  poe('at-backup', 'download', '', () => AtelieArq.baixar(Atelie.def));   poe('at-voltar', 'left', 'Voltar'); poe('at-undo', 'undo', ''); poe('at-redo', 'redo', '');
  $$('[data-ferr]').forEach(b => { b.innerHTML = ic({ mover: 'cursor', mao: 'move', camera: 'camera' }[b.dataset.ferr], 15); b.onclick = () => App.setFerr(b.dataset.ferr); });
  $$('[data-vista]').forEach(b => b.onclick = () => App.setVista(b.dataset.vista)); try { Redes.pintaBotoes(); } catch { }
  $$('#lado-abas [data-aba]').forEach(b => b.onclick = () => Lado.aba(b.dataset.aba));
  $('#ed-inicio').onclick = () => App.fechar();
  // RENOMEAR ALI MESMO (pedido do dono, 05/11/2026): clicar no nome edita no lugar (Enter ou clicar fora = pronto · Esc = desfaz), sem janela
  { const el = $('#proj-nome'); el.onclick = () => { if (!App.P || el.isContentEditable) return; const antes = App.P.nome; el.contentEditable = 'plaintext-only'; el.spellcheck = false; el.classList.add('editando'); el.focus();
      const sel = getSelection(), r = document.createRange(); r.selectNodeContents(el); sel.removeAllRanges(); sel.addRange(r);
      const fim = ok => { el.onkeydown = el.onblur = null; el.contentEditable = 'false'; el.classList.remove('editando'); const n = el.textContent.replace(/\s+/g, ' ').trim().slice(0, 120);
        if (ok && n && n !== antes) { App.P.nome = n; el.textContent = n; App.titulo(); App.commit('Nome'); } else el.textContent = antes; };
      el.onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); fim(true); } else if (ev.key === 'Escape') { ev.preventDefault(); fim(false); } };
      el.onblur = () => fim(true); }; }
  $('#z-menos').onclick = () => { const v = App.vista, r = App.palco.cv.getBoundingClientRect(), z = v.z / 1.25; v.x = r.width / 2 - (r.width / 2 - v.x) * z / v.z; v.y = r.height / 2 - (r.height / 2 - v.y) * z / v.z; v.z = z; App.pinta(); App.zoomTxt(); };
  $('#z-mais').onclick = () => { const v = App.vista, r = App.palco.cv.getBoundingClientRect(), z = v.z * 1.25; v.x = r.width / 2 - (r.width / 2 - v.x) * z / v.z; v.y = r.height / 2 - (r.height / 2 - v.y) * z / v.z; v.z = z; App.pinta(); App.zoomTxt(); };
  $('#zoom-txt').onclick = () => App.enquadrar();
  $('#tl-fps').onchange = e => { App.P.fps = clamp(+e.target.value || 24, 1, 60); App.commit('fps'); };
  $('#tl-dur').onchange = e => { App.P.duracao = clamp(Math.round(+e.target.value || 1), 1, 20000); if (App.q > App.P.duracao - 1) App.q = App.P.duracao - 1; App.commit('Duração'); };
  addEventListener('beforeunload', () => { if (App.P) App.salvarJa(); });
  // botão direito: nunca o menu do navegador. Onde a tela não tem menu próprio, aparece um menu do ANIMADOR
  document.addEventListener('contextmenu', e => {
    if (e.defaultPrevented) return; e.preventDefault(); // já abriu um menu do Animador (camada, timeline, peça…)
    const campo = e.target.closest('input:not([type=range]):not([type=checkbox]):not([type=color]),textarea');
    if (campo) { // campos de texto: recortar/copiar/colar do próprio Animador
      const tem = campo.selectionStart !== campo.selectionEnd, txt = () => campo.value.slice(campo.selectionStart, campo.selectionEnd);
      const poe = async t => { campo.focus(); campo.setRangeText(t, campo.selectionStart, campo.selectionEnd, 'end'); campo.dispatchEvent(new Event('input', { bubbles: true })); };
      return UI.ctx(e.clientX, e.clientY, [
        { label: 'Recortar', icon: 'cut', key: 'Ctrl+X', disabled: !tem || campo.readOnly, action: async () => { await navigator.clipboard.writeText(txt()).catch(() => { }); poe(''); } },
        { label: 'Copiar', icon: 'copy', key: 'Ctrl+C', disabled: !tem, action: () => navigator.clipboard.writeText(txt()).catch(() => { }) },
        { label: 'Colar', icon: 'paste', key: 'Ctrl+V', disabled: campo.readOnly, action: async () => { const t = await navigator.clipboard.readText().catch(() => null); if (t != null) poe(t); else UI.toast('Use Ctrl+V para colar aqui'); } },
        '-', { label: 'Selecionar tudo', icon: 'check', key: 'Ctrl+A', action: () => { campo.focus(); campo.select(); } },
      ]);
    }
    const tela = ['home', 'editor', 'atelie'].find(id => !$('#' + id)?.classList.contains('hidden'));
    const itens = tela === 'editor' && App.P ? [
      { head: 'ANIMADOR' },
      { label: 'Desfazer', icon: 'undo', key: 'Ctrl+Z', action: () => App.undo() }, { label: 'Refazer', icon: 'redo', key: 'Ctrl+Y', action: () => App.redo() }, '-',
      { label: 'Pôr um personagem…', icon: 'plus', action: () => App.addPersonagem() }, { label: 'Pôr uma forma…', icon: 'shapes', action: () => App.menuForma(e.clientX, e.clientY) }, { label: 'Pôr um texto', icon: 'text', action: () => App.addTexto() }, '-',
      { label: 'Animar com a IA…', icon: 'sparkles', ai: true, action: () => IA.abrir(Lado.foco()) }, { label: 'Ateliê de personagens…', icon: 'palette', action: () => App.abrirAtelie() },
      { label: 'Exportar…', icon: 'download', action: () => Exportar.abrir() }, { label: 'Pronto: pôr no Publicações', iconHtml: '<span class="ic-ep ctx-ic-at" data-estudio-icone="x-publicacoes" aria-hidden="true"></span>', action: () => Exportar.pronto() }, App.P?.publicacoes?.id && { label: 'Tirar do Publicações', icon: 'trash', danger: true, action: () => Exportar.tirarPub() }, { label: 'Baixar .animador', icon: 'file', action: () => Toon.baixar(App.P) }, { label: 'Citar este quadro em mensagens…', icon: 'chat', action: () => Citacao.animacao(App.P, App.q, App.sel) }, '-',
      { label: 'Voltar ao início', icon: 'left', action: () => App.fechar() },
    ] : tela === 'atelie' ? [
      { head: 'ATELIÊ' },
      { label: 'Desfazer', icon: 'undo', key: 'Ctrl+Z', action: () => Atelie.desfazJa(false) }, { label: 'Refazer', icon: 'redo', key: 'Ctrl+Shift+Z', action: () => Atelie.desfazJa(true) }, '-',
      { label: 'Parte nova', icon: 'plus', action: () => Atelie.novaParte() }, { label: 'Pôr imagens…', icon: 'image', action: () => Atelie.addImagens() }, { label: 'Enquadrar', icon: 'crop', action: () => Atelie.enquadrar() }, '-',
      { label: 'Editar a imagem (estilo Photoshop)', icon: 'brush', action: () => Atelie.abrirEditor() }, { label: 'Converter o personagem para SVG (vetor)…', icon: 'nodes', action: () => VetorUI.tudo() }, { label: 'Código do personagem (botões no Animador)…', icon: 'code', action: () => Controles.editar() }, { label: 'IA do Ateliê…', icon: 'sparkles', ai: true, action: () => Atelie.ia() }, '-',
      { label: 'Citar o personagem inteiro em mensagens…', icon: 'chat', action: () => Citacao.atelie({}) }, { label: 'Baixar backup (.atelieanimador)', icon: 'download', action: () => AtelieArq.baixar(Atelie.def) }, { label: 'Abrir backup (.atelieanimador)…', icon: 'folder', action: () => AtelieArq.escolher() }, { label: 'Citar em mensagens…', icon: 'chat', action: () => Citacao.atelie() }, '-',
      { label: 'Salvar na nuvem', icon: 'upload', key: 'Ctrl+S', action: () => Atelie.salvar() }, { label: 'Voltar', icon: 'left', action: () => Atelie.sair() },
    ] : [
      { head: 'ANIMADOR' },
      { label: 'Animação nova (YouTube)', icon: 'plus', action: () => Home.nova(FORMATOS[0]) }, { label: 'Animação nova (Shorts)', icon: 'plus', action: () => Home.nova(FORMATOS[1]) },
      { label: 'Abrir .animador…', icon: 'folder', action: async () => { const [f] = await pickFiles('.animador,.toon', false); if (f) Home.importar(f); } }, { label: 'Abrir .atelieanimador…', icon: 'layers', action: () => AtelieArq.escolher() }, '-',
      { label: 'Personagem novo', icon: 'layers', action: () => Atelie.abrirAba(null) },
    ];
    UI.ctx(e.clientX, e.clientY, itens); try { window.EstudioIcones?.pinta?.($("#ctx-root")); } catch { }
  });
})();
