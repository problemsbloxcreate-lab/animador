/* ===================== som.js — voz e sons: tocar junto, onda na timeline, boca pela voz e legendas pela transcrição ===================== */
'use strict';
const Som = {
  ctx: null, buf: new Map(), fontes: [], _picos: new Map(),
  ac() { return this.ctx || (this.ctx = new AudioContext()); },
  // abre o áudio UMA vez (dois pedidos juntos esperam o mesmo); se o arquivo ainda não chegou, devolve null e tenta de novo no próximo pedido
  _dec: new Map(),
  decod(arq) {
    if (this.buf.has(arq)) return Promise.resolve(this.buf.get(arq)); if (this._dec.has(arq)) return this._dec.get(arq);
    const p = (async () => { const b = await Arq.pegaBlob(arq).catch(() => null); if (!b) return null;
      const ab = await this.ac().decodeAudioData(await b.arrayBuffer()).catch(() => null); if (ab) this.buf.set(arq, ab); return ab; })().finally(() => this._dec.delete(arq));
    this._dec.set(arq, p); return p;
  },
  async prepara(P) { await Promise.all((P.audios || []).map(a => this.decod(a.arq))); if (App.P === P) Folha.pinta(); },
  // SOM QUE CARREGA DE VERDADE (pedido da dona, 06/11/2026): antes, se o arquivo chegava da nuvem depois de abrir, ninguém abria o som
  // e o play tocava mudo até voltar ao início. Agora: os sons que faltam (faltam), o play espera eles (App.tocar), e o que chega depois
  // (Arq.guardar → chegou) entra na hora, no ponto certo, mesmo tocando (junta).
  faltam(P) { return [...new Set((P?.audios || []).filter(a => this.ouve(P, a) && !this.buf.has(a.arq)).map(a => a.arq))]; },
  chegou(id) { const P = typeof App !== 'undefined' && App.P; if (!P?.audios?.some(a => a.arq === id) || this.buf.has(id)) return; this.decod(id).then(b => { if (!b || App.P !== P) return; Folha.pinta(); if (App.tocando) this.junta(id); }); },
  dur(arq) { return this.buf.get(arq)?.duration || 0; },
  // força de cada quadro (0..1), para a onda e para a boca
  picos(arq, fps) {
    const k = arq + '@' + fps; if (this._picos.has(k)) return this._picos.get(k);
    const b = this.buf.get(arq); if (!b) return null;
    const d = b.getChannelData(0), por = b.sampleRate / fps, n = Math.ceil(b.length / por), out = new Float32Array(n); let mx = 1e-6;
    for (let i = 0; i < n; i++) { let s = 0; const a = Math.floor(i * por), z = Math.min(d.length, Math.floor((i + 1) * por)); for (let j = a; j < z; j += 4) s += d[j] * d[j]; out[i] = Math.sqrt(s / Math.max(1, (z - a) / 4)); mx = Math.max(mx, out[i]); }
    for (let i = 0; i < n; i++) out[i] /= mx; this._picos.set(k, out); return out;
  },
  // picos FINOS (200 por segundo, maior |amostra| de cada pedacinho): para a onda bonita da timeline e do editor de corte
  finos(arq) {
    if (this._finos?.has(arq)) return this._finos.get(arq); const b = this.buf.get(arq); if (!b) return null;
    const R = 200, por = b.sampleRate / R, n = Math.ceil(b.length / por), mx = new Float32Array(n), chs = [...Array(Math.min(2, b.numberOfChannels))].map((_, i) => b.getChannelData(i)); let top = 1e-6;
    for (let i = 0; i < n; i++) { let m = 0; const a = Math.floor(i * por), z = Math.min(b.length, Math.floor((i + 1) * por)); for (const d of chs) for (let j = a; j < z; j++) { const v = d[j] < 0 ? -d[j] : d[j]; if (v > m) m = v; } mx[i] = m; if (m > top) top = m; }
    const o = { R, mx, top }; (this._finos ||= new Map()).set(arq, o); return o;
  },
  // maior pico entre os segundos t0 e t1 do ARQUIVO (0..1 pelo pico do arquivo)
  picoEntre(arq, t0, t1) { const f = this.finos(arq); if (!f) return 0; let m = 0; const a = Math.max(0, Math.floor(t0 * f.R)), z = Math.min(f.mx.length - 1, Math.max(a, Math.ceil(t1 * f.R))); for (let i = a; i <= z; i++) if (f.mx[i] > m) m = f.mx[i]; return m / f.top; },
  /* ---------- gravar a voz aqui mesmo (microfone): entra como áudio a partir do quadro atual ---------- */
  async gravar() {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return UI.toast('Este navegador não grava áudio. Use o Chrome ou o Edge.', { kind: 'err' });
    const P = App.P, q0 = App.q; App.pausa(); let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch { return UI.toast('Não deu para usar o microfone. Libere o microfone para este site (cadeado ao lado do endereço).', { kind: 'err', time: 7000 }); }
    const tipo = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(t => MediaRecorder.isTypeSupported(t)) || '';
    const ac = this.ac(); try { await ac.resume(); } catch { } const src = ac.createMediaStreamSource(stream), an = ac.createAnalyser(); an.fftSize = 512; src.connect(an); const buf = new Uint8Array(an.fftSize);
    const body = h(`<div class="grav"><div class="grav-st"><i class="grav-pt"></i><b data-t>Pronto para gravar</b><span class="sp"></span><code data-tempo>0:00</code></div>
      <div class="grav-nivel"><i data-n></i></div>
      <label class="chk"><input type="checkbox" data-tocar checked> Tocar a animação junto (começa no quadro ${q0 + 1}, para falar no tempo certo)</label>
      <div style="color:var(--tx3);font-size:12px;margin-top:6px">A gravação entra na aba Voz a partir do quadro ${q0 + 1}. Depois dá para transcrever para legendas e usar a boca pela voz.</div></div>`);
    let rec = null, pedacos = [], t0 = 0, raf = 0, fim = null;
    const anda = () => { an.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v - 128)); $('[data-n]', body).style.width = Math.min(100, m / 128 * 160) + '%';
      if (rec) { const s = (performance.now() - t0) / 1000; $('[data-tempo]', body).textContent = `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; } raf = requestAnimationFrame(anda); };
    anda();
    const para = () => { cancelAnimationFrame(raf); stream.getTracks().forEach(t => t.stop()); try { src.disconnect(); } catch { } App.pausa(); };
    const r = await UI.modal({ title: 'Gravar áudio', icon: 'mic', width: 480, body, buttons: [
      { label: 'Cancelar', value: null },
      { label: 'Gravar', kind: 'primary', onClick: api => {
        const bt = api.foot.querySelector('.btn.primary');
        if (!rec) { // começa
          pedacos = []; rec = new MediaRecorder(stream, tipo ? { mimeType: tipo } : {}); rec.ondataavailable = e => { if (e.data.size) pedacos.push(e.data); };
          fim = new Promise(ok => rec.onstop = ok); rec.start(250); t0 = performance.now(); body.classList.add('gravando'); $('[data-t]', body).textContent = 'Gravando…'; bt.textContent = 'Parar e pôr na animação';
          if ($('[data-tocar]', body).checked) { App.setQ(q0); App.tocar(); }
          return false;
        }
        rec.stop(); return 'ok';
      } }] });
    if (rec && rec.state !== 'inactive') rec.stop();
    if (rec) await fim; para();
    if (r !== 'ok' || !pedacos.length) return;
    const blob = new Blob(pedacos, { type: rec.mimeType || tipo || 'audio/webm' }), id = await Arq.guardar(blob), b = await this.decod(id);
    if (!b) return UI.toast('Não consegui abrir a gravação.', { kind: 'err' });
    const nome = 'Gravação ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    P.audios.push({ id: uid('au'), nome, arq: id, de: q0, vol: 1 });
    const ultimo = q0 + Math.ceil(b.duration * P.fps); if (ultimo > P.duracao) P.duracao = ultimo;
    App.commit('Gravar áudio'); Lado.aba('som'); UI.toast(`<b>${esc(nome)}</b> entrou no quadro ${q0 + 1} (${b.duration.toFixed(1).replace('.', ',')} s).`, { kind: 'ok' });
  },
  async importar() {
    const fs = await pickFiles('audio/*,video/mp4,video/webm', true); if (!fs.length) return;
    for (const f of fs) { const id = await Arq.guardar(f); const b = await this.decod(id); if (!b) { UI.toast(`Não consegui abrir o áudio "${esc(f.name)}"`, { kind: 'err' }); continue; }
      App.P.audios.push({ id: uid('au'), nome: f.name.replace(/\.[^.]+$/, '').slice(0, 50), arq: id, de: App.q, vol: 1 });
      const fim = App.q + Math.ceil(b.duration * App.P.fps); if (fim > App.P.duracao) App.P.duracao = fim; }
    App.commit('Pôr áudio'); Lado.aba('som');
  },
  // volume do áudio no quadro q (volume geral × volume do trecho, se tiver)
  ganho(a, q) { let v = 1; for (const t of a.volTrechos || []) if (q >= t.de && q <= t.ate) v = t.vol; return (a.vol ?? 1) * v; },
  // agenda as trocas de volume dos trechos (q0 = quadro que toca no tempo t0 do contexto)
  agenda(g, a, q0, t0, fps) {
    g.gain.setValueAtTime(this.ganho(a, q0), Math.max(0, t0));
    const bs = [...new Set((a.volTrechos || []).flatMap(t => [t.de, t.ate + 1]))].filter(b => b > q0).sort((x, y) => x - y);
    for (const b of bs) { const t = t0 + (b - q0) / fps; g.gain.setValueAtTime(this.ganho(a, b - 1), Math.max(t0, t - .02)); g.gain.linearRampToValueAtTime(this.ganho(a, b), t); }
  },
  /* ---------- VOLUME GERAL (pedido da dona, 10/11/2026): P.mix.geral (0–2; sem o campo = 100%, os projetos antigos soam igual) vale
     para a prévia E para o vídeo exportado (Som.mistura). O MUDO (alto-falante na barra da timeline) é só para ouvir enquanto edita,
     neste computador (localStorage animador-mudo-geral): nunca deixa o vídeo exportado mudo. Toda saída ao vivo passa por Som.saida(). ---------- */
  geral(P = App.P) { const v = +(P?.mix?.geral ?? 1); return Number.isFinite(v) ? clamp(v, 0, 2) : 1; },
  get mudoGeral() { try { return localStorage.getItem('animador-mudo-geral') === '1'; } catch { return false; } },
  set mudoGeral(v) { try { v ? localStorage.setItem('animador-mudo-geral', '1') : localStorage.removeItem('animador-mudo-geral'); } catch { } },
  poeGeral(v) { const P = App.P; if (!P) return; v = clamp(Math.round(v * 100) / 100, 0, 2); const mx = { ...(P.mix || {}) }; if (v === 1) delete mx.geral; else mx.geral = v; P.mix = mx; this.aplicaGeral(); },
  saida(ac = this.ac()) {
    if (!this._mestre || this._mestre.context !== ac) { this._mestre = ac.createGain(); this._mestre.connect(ac.destination); this._gv = null; }
    this.aplicaGeral(); return this._mestre;
  },
  // ajusta o ganho de quem está tocando (sem estalo) e pinta o controle da barra da timeline
  aplicaGeral() {
    const tc = typeof TelaCheia !== 'undefined' && TelaCheia.ativo, m = this._mestre, v = tc ? this.geral() * TelaCheia.ganho() : (this.mudoGeral ? 0 : this.geral()); // TELA CHEIA (js/app.js): volume/mudo do player no lugar do mudo da edição
    if (m && v !== this._gv) { const t = m.context.currentTime; if (this._gv == null) m.gain.value = v; else { m.gain.cancelScheduledValues(t); m.gain.setTargetAtTime(v, t, .015); } this._gv = v; }
    const r = document.getElementById('tl-volg'); if (!r || !App.P) return; const g = this.geral(), pc = Math.round(g * 100), mu = this.mudoGeral, bt = document.getElementById('t-mudo'), b = document.getElementById('tl-volv');
    if (document.activeElement !== r) r.value = pc; if (b && document.activeElement !== b) b.value = pc;
    const db = g <= 0 ? 'sem som' : (20 * Math.log10(g) >= 0 ? '+' : '') + (20 * Math.log10(g)).toFixed(1).replace('.', ',') + ' dB';
    r.title = `Volume geral: ${pc}% (${db}) · vale para ouvir e para o vídeo exportado · dois cliques volta a 100%`;
    if (bt) { const k = mu ? 'mute' : 'vol'; if (bt.dataset.ic !== k) { bt.innerHTML = ic(k, 15); bt.dataset.ic = k; } bt.classList.toggle('on', mu); bt.title = mu ? 'Mudo só aqui enquanto edita (o vídeo exportado sai com som) · clique para ouvir de novo' : 'Silenciar só aqui enquanto edita (não muda o vídeo exportado)'; }
    document.getElementById('tl-vol')?.classList.toggle('mudo', mu);
  },
  ligaGeral() {
    const r = document.getElementById('tl-volg'), bt = document.getElementById('t-mudo'); if (!r || r._ok) return; r._ok = true;
    r.oninput = () => this.poeGeral(+r.value / 100); r.onchange = () => App.commit('Volume geral');
    r.ondblclick = () => { this.poeGeral(1); App.commit('Volume geral'); };
    if (bt) bt.onclick = () => { this.mudoGeral = !this.mudoGeral; this.aplicaGeral(); };
    // o NÚMERO também muda (pedido da dona, 10/11/2026): digitar e Enter/sair do campo; Esc desfaz
    const n = document.getElementById('tl-volv'); if (n) {
      n.onchange = () => { const v = parseFloat(String(n.value).replace(',', '.')); if (!Number.isFinite(v)) return this.aplicaGeral(); this.poeGeral(clamp(v, 0, 200) / 100); n.value = Math.round(this.geral() * 100); App.commit('Volume geral'); };
      n.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') n.blur(); else if (e.key === 'Escape') { n.value = Math.round(this.geral() * 100); n.blur(); } };
      n.onfocus = () => n.select(); n.onblur = () => this.aplicaGeral();
    }
  },
  /* ---------- MIXAGEM (como a dos Shorts): cada áudio tem tipo (voz, música, efeito), corte (ini = segundos cortados do começo,
     dur = quanto dura na timeline), fade de entrada/saída (fi/fo em s), repetir (loop, música), mudo/solo; e a MÚSICA abaixa sozinha
     enquanto alguém fala (P.mix = { duck: true, nivel: .45 }). toca (prévia), mistura (exportar) e a onda usam as mesmas contas. ---------- */
  TIPOS: { voz: 'Voz', musica: 'Música', efeito: 'Efeito sonoro' },
  tipo(a) { return a.tipo || (/m[uú]sica|music|trilha|bgm|beat/i.test(a.nome || '') ? 'musica' : 'voz'); },
  ini(a) { return Math.max(0, +a.ini || 0); },
  // quanto o áudio dura na timeline (segundos)
  compr(a, b = this.buf.get(a.arq)) { const nat = Math.max(0, (b?.duration || 0) - this.ini(a)); return a.dur != null ? Math.max(.05, a.loop ? +a.dur : Math.min(+a.dur, nat)) : nat; },
  fimQ(P, a) { return (a.de || 0) + Math.max(1, Math.round(this.compr(a) * P.fps)) - 1; },
  ouve(P, a) { const solo = (P.audios || []).some(x => x.solo); return !a.mudo && (!solo || a.solo); },
  // fade (0..1) no segundo x da timeline
  fade(a, x, tl0, fim) { const fi = +a.fi || 0, fo = +a.fo || 0; return Math.min(fi ? clamp((x - tl0) / fi, 0, 1) : 1, fo ? clamp((fim - x) / fo, 0, 1) : 1); },
  // trechos (segundos da timeline) em que alguém fala: a música abaixa neles
  falas(P) {
    const out = []; for (const a of P.audios || []) { if (this.tipo(a) !== 'voz' || !this.ouve(P, a)) continue; const pk = this.picos(a.arq, P.fps); if (!pk) continue;
      const i0 = Math.round(this.ini(a) * P.fps), n = Math.round(this.compr(a) * P.fps), tl = (a.de || 0) / P.fps; let s = null;
      for (let i = 0; i <= n; i++) { const v = i < n ? pk[i0 + i] || 0 : 0, t = tl + i / P.fps; if (v > .12 && s == null) s = t; else if (v <= .12 && s != null) { out.push([s - .05, t + .05]); s = null; } } }
    out.sort((x, y) => x[0] - y[0]); const m = []; for (const r of out) { const u = m[m.length - 1]; if (u && r[0] - u[1] < .35) u[1] = Math.max(u[1], r[1]); else m.push([...r]); } return m;
  },
  // liga UM áudio no contexto ac a partir do segundo "desde" da timeline (t0 = hora do contexto em que "desde" toca)
  // r = velocidade do play (só a prévia; 11/12/2026): 1 segundo da timeline dura 1/r segundo de verdade. O Exportar chama sem r (= 1x)
  fonte(ac, dest, P, a, b, desde, t0, falas, r = 1) {
    const fps = P.fps, ini = this.ini(a), tl0 = (a.de || 0) / fps, len = this.compr(a, b), fim = tl0 + len; if (!b || desde >= fim || len <= 0) return null;
    const ja = Math.max(desde, tl0), when = t0 + (ja - desde) / r, T = x => Math.max(when, t0 + (x - desde) / r), dentro = ja - tl0;
    let off = ini + dentro; if (a.loop) { const L = Math.max(.05, b.duration - ini); off = ini + (dentro % L); } else if (off >= b.duration) return null;
    const src = ac.createBufferSource(), g = ac.createGain(), gf = ac.createGain(), gd = ac.createGain(); src.buffer = b; if (r !== 1) src.playbackRate.value = r;
    if (a.loop) { src.loop = true; src.loopStart = ini; src.loopEnd = b.duration; }
    src.connect(gf).connect(gd).connect(g).connect(dest);
    this.agenda(g, a, Math.round(ja * fps), when, fps * r);
    // fades
    gf.gain.setValueAtTime(this.fade(a, ja, tl0, fim), when);
    if (+a.fi && ja < tl0 + +a.fi) gf.gain.linearRampToValueAtTime(this.fade(a, Math.min(fim, tl0 + +a.fi), tl0, fim), T(Math.min(fim, tl0 + +a.fi)));
    if (+a.fo) { const s0 = Math.max(fim - +a.fo, ja); gf.gain.setValueAtTime(this.fade(a, s0, tl0, fim), T(s0)); gf.gain.linearRampToValueAtTime(0, T(fim)); }
    // a música abaixa enquanto alguém fala
    const mx = P.mix || {}, niv = clamp(mx.nivel ?? .45, 0, 1);
    if (this.tipo(a) === 'musica' && mx.duck !== false && falas?.length) {
      let v0 = 1; for (const [s1, e1] of falas) if (ja >= s1 && ja < e1) v0 = niv; gd.gain.setValueAtTime(v0, when);
      for (const [s1, e1] of falas) { if (e1 <= ja || s1 >= fim) continue; if (s1 > ja) { gd.gain.setValueAtTime(1, T(s1)); gd.gain.linearRampToValueAtTime(niv, T(s1) + .12); } gd.gain.setValueAtTime(niv, T(e1)); gd.gain.linearRampToValueAtTime(1, T(e1) + .25); }
    }
    src.start(when, off); src.stop(when + (fim - ja) / r); return src;
  },
  toca(q) {
    this.para(); const P = App.P, ac = this.ac(); if (ac.state !== 'running') ac.resume().catch(() => { }); const t0 = ac.currentTime + .03, desde = q / P.fps, falas = this.falas(P), r = App.vel || 1;
    this._toc = { P, t0, desde, falas, r };
    for (const a of P.audios || []) { if (!this.ouve(P, a)) continue; const b = this.buf.get(a.arq);
      if (b) { const s = this.fonte(ac, this.saida(ac), P, a, b, desde, t0, falas, r); if (s) this.fontes.push(s); } else this.decod(a.arq).then(x => { if (x) this.junta(a.arq); }); }
  },
  // um som que terminou de abrir com o play já andando: entra no ponto em que a animação está
  junta(arq) {
    const T = this._toc, b = this.buf.get(arq); if (!T || !b || !App.tocando || T.P !== App.P) return; const ac = this.ac(), t = Math.max(ac.currentTime + .05, T.t0), desde = T.desde + (t - T.t0) * T.r;
    for (const a of T.P.audios || []) if (a.arq === arq && this.ouve(T.P, a)) { const s = this.fonte(ac, this.saida(ac), T.P, a, b, desde, t, T.falas, T.r); if (s) this.fontes.push(s); }
  },
  // o segundo da timeline que está SAINDO NA CAIXA DE SOM agora (null = o som ainda não ligou). A imagem anda por este relógio:
  // antes ela andava pelo relógio da tela e o som (que demora um pouco para ligar) ficava atrasado
  agora() { const T = this._toc, ac = this.ctx; if (!T || !ac || ac.state !== 'running') return null; const lat = ac.outputLatency || ac.baseLatency || 0, d = ac.currentTime - lat - T.t0; return T.desde + Math.max(0, d) * (T.r || 1); },
  para() { for (const s of this.fontes) { try { s.stop(); } catch { } } this.fontes = []; this._toc = null; },
  // ao passar os quadros, toca o pedacinho daquele quadro (bom para acertar a boca)
  raspa(q) {
    const P = App.P, ac = this.ac(); ac.resume();
    for (const a of P.audios || []) { const b = this.buf.get(a.arq); if (!b || !this.ouve(P, a)) continue; const dq = q - (a.de || 0); if (dq < 0 || q > this.fimQ(P, a)) continue;
      let off = this.ini(a) + dq / P.fps; if (a.loop) off = this.ini(a) + (dq / P.fps) % Math.max(.05, b.duration - this.ini(a)); if (off >= b.duration) continue;
      const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = b; g.gain.value = this.ganho(a, q) * .9; src.connect(g).connect(this.saida(ac)); src.start(ac.currentTime, off, 1.2 / P.fps); }
  },
  /* ---------- MASTER DA EXPORTAÇÃO (pedido da dona, 12/11/2026): só no vídeo/WAV exportado, nunca na prévia ao vivo.
     1) NIVELAR (opcional, ligado por padrão): mede o volume integrado (BS.1770: filtro K + blocos de 400 ms com porta −70/−10) no trecho
        exportado e leva para −14 LUFS (de −24 a +12 dB de ganho).
     2) LIMITADOR de pico em −1 dBTP (sempre): teto de amostra −1,5 dBFS (folga para o pico entre amostras e para o AAC), olhar à frente de
        1,5 ms (o ganho já está baixo quando o pico chega: ataque rápido sem estalo) e soltura suave de 120 ms (não "bombeia").
     Mexe no AudioBuffer recebido e devolve { lufsAntes, lufs, ganhoDb }. ---------- */
  async lufs(buf, ini = 0, fim = buf.length) {
    const sr = buf.sampleRate, n = Math.max(1, fim - ini), nc = Math.min(2, buf.numberOfChannels), off = new OfflineAudioContext(nc, n, sr), src = off.createBufferSource();
    const b = off.createBuffer(nc, n, sr); for (let c = 0; c < nc; c++) b.getChannelData(c).set(buf.getChannelData(c).subarray(ini, ini + n)); src.buffer = b;
    const hs = off.createBiquadFilter(); hs.type = 'highshelf'; hs.frequency.value = 1681; hs.gain.value = 4; // filtro K (estágio 1)
    const hp = off.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 38; hp.Q.value = .5; // filtro K (estágio 2)
    src.connect(hs); hs.connect(hp); hp.connect(off.destination); src.start(); const k = await off.startRendering();
    const ch = [...Array(nc)].map((_, c) => k.getChannelData(c)), bl = Math.round(sr * .4), pa = Math.round(sr * .1), ms = [];
    for (let o = 0; o + bl <= n; o += pa) { let s = 0; for (const d of ch) for (let i = o; i < o + bl; i++) s += d[i] * d[i]; ms.push(s / bl); }
    if (!ms.length) return -Infinity; const L = m => -0.691 + 10 * Math.log10(m || 1e-12);
    let pass = ms.filter(m => L(m) > -70); if (!pass.length) return -Infinity;
    const rel = L(pass.reduce((a, m) => a + m, 0) / pass.length) - 10; pass = pass.filter(m => L(m) > rel);
    return pass.length ? L(pass.reduce((a, m) => a + m, 0) / pass.length) : -Infinity;
  },
  async masteriza(buf, { nivelar = true, alvo = -14, ini = 0, fim = buf.length } = {}) {
    const sr = buf.sampleRate, nc = buf.numberOfChannels, ch = [...Array(nc)].map((_, c) => buf.getChannelData(c)), N = buf.length;
    const lufsAntes = await this.lufs(buf, ini, fim); let ganhoDb = 0;
    if (nivelar && Number.isFinite(lufsAntes)) { ganhoDb = clamp(alvo - lufsAntes, -24, 12); const k = Math.pow(10, ganhoDb / 20); if (Math.abs(ganhoDb) > .05) for (const d of ch) for (let i = 0; i < N; i++) d[i] *= k; }
    const teto = Math.pow(10, -1.5 / 20), La = Math.max(1, Math.round(sr * .0015)), rel = 1 - Math.exp(-1 / (sr * .12));
    const g = new Float32Array(N); for (let i = 0; i < N; i++) { let p = 0; for (const d of ch) { const v = Math.abs(d[i]); if (v > p) p = v; } g[i] = p > teto ? teto / p : 1; }
    // mínimo do ganho na janela [i, i+La] (fila monótona, de trás para a frente), depois média de La amostras: a rampa termina no pico, sem atrasar o som
    const h = new Float32Array(N), q = new Int32Array(N); let qa = 0, qz = 0;
    for (let i = N - 1; i >= 0; i--) { while (qz > qa && g[q[qz - 1]] >= g[i]) qz--; q[qz++] = i; while (q[qa] > i + La) qa++; h[i] = g[q[qa]]; }
    let soma = 0, out = 1; for (let i = 0; i < N; i++) { soma += h[i]; if (i >= La) soma -= h[i - La]; const s = soma / Math.min(i + 1, La); out = s < out ? s : out + (s - out) * rel; if (out < 1) for (const d of ch) d[i] *= out; }
    return { lufsAntes, lufs: Number.isFinite(lufsAntes) ? lufsAntes + ganhoDb : lufsAntes, ganhoDb };
  },
  // mistura tudo (para exportar)
  async mistura(P, sr = 48000) {
    const dur = P.duracao / P.fps, off = new OfflineAudioContext(2, Math.max(1, Math.ceil(dur * sr)), sr);
    for (const a of P.audios || []) await this.decod(a.arq); const falas = this.falas(P);
    const mestre = off.createGain(); mestre.gain.value = this.geral(P); mestre.connect(off.destination); // VOLUME GERAL (o mudo da edição não entra)
    for (const a of P.audios || []) { if (!this.ouve(P, a)) continue; this.fonte(off, mestre, P, a, this.buf.get(a.arq), 0, 0, falas); }
    return off.startRendering();
  },
  // valor da onda no quadro q da timeline (força × volume × fade), para desenhar
  ondaEm(P, a, q) {
    const pk = this.picos(a.arq, P.fps), b = this.buf.get(a.arq); if (!pk || !b) return 0; const dq = q - (a.de || 0); if (dq < 0) return 0;
    let i = Math.round(this.ini(a) * P.fps) + dq; if (a.loop) { const i0 = Math.round(this.ini(a) * P.fps), L = Math.max(1, pk.length - i0); i = i0 + (dq % L); }
    const tl0 = (a.de || 0) / P.fps; return (pk[i] || 0) * this.ganho(a, q) * this.fade(a, q / P.fps, tl0, tl0 + this.compr(a));
  },

  /* ---------- LIMPAR E NIVELAR A VOZ (a cadeia dos Shorts): corta o grave/ronco, tira o zumbido de 60 Hz, tira o "abafado", dá presença,
     comprime, nivela a fala em −18 dBFS e segura os picos em −1 dBFS. Vira um áudio NOVO (o original fica em a.arqOrig para voltar). ---------- */
  async limpar(a) {
    const b = await this.decod(a.arq); if (!b) return UI.toast('O áudio ainda está carregando.', { kind: 'warn' });
    const t = UI.toast('<span class="spin-dot"></span> Limpando e nivelando a voz…', { time: 120000 });
    try {
      const sr = b.sampleRate, ch = Math.min(2, b.numberOfChannels), off = new OfflineAudioContext(ch, b.length, sr), src = off.createBufferSource(); src.buffer = b;
      const f = (tipo, freq, o = {}) => { const x = off.createBiquadFilter(); x.type = tipo; x.frequency.value = freq; if (o.q != null) x.Q.value = o.q; if (o.g != null) x.gain.value = o.g; return x; };
      const cadeia = [f('highpass', 90, { q: .7 }), f('notch', 60, { q: 8 }), f('peaking', 280, { q: 1, g: -2 }), f('peaking', 3200, { q: 1, g: 3 }), f('highshelf', 9000, { g: 1.5 })];
      const cp = off.createDynamicsCompressor(); cp.threshold.value = -26; cp.ratio.value = 3.5; cp.attack.value = .006; cp.release.value = .18; cp.knee.value = 6; cadeia.push(cp);
      let no = src; for (const x of cadeia) { no.connect(x); no = x; } no.connect(off.destination); src.start();
      const r = await off.startRendering(), dados = [...Array(r.numberOfChannels)].map((_, i) => r.getChannelData(i)), N = r.length, jan = Math.round(sr * .02);
      // portão: janelas bem baixas (respiração/ruído) ficam mais baixas; e a média só das partes com fala
      let soma = 0, cont = 0; const env = new Float32Array(Math.ceil(N / jan));
      for (let w = 0; w < env.length; w++) { let s = 0; for (let k = w * jan; k < Math.min(N, (w + 1) * jan); k++) s += dados[0][k] * dados[0][k]; env[w] = Math.sqrt(s / jan); }
      const lim = Math.max(...env) * .08; for (let w = 0; w < env.length; w++) if (env[w] > lim) { soma += env[w] * env[w]; cont++; }
      const rms = Math.sqrt(soma / Math.max(1, cont)), ganho = rms > 1e-6 ? Math.pow(10, -18 / 20) / rms : 1, teto = Math.pow(10, -1 / 20);
      for (const d of dados) { let gg = 1; for (let k = 0; k < N; k++) { const alvo = env[Math.floor(k / jan)] < lim * .5 ? .25 : 1; gg += (alvo - gg) * .002; const v = d[k] * ganho * gg; d[k] = teto * Math.tanh(v / teto); } }
      const id = await Arq.guardar(this.wav(r)); if (!a.arqOrig) a.arqOrig = a.arq; a.arq = id; this._picos.clear(); this._finos?.clear(); await this.decod(id);
      t.remove(); App.commit('Limpar a voz'); UI.toast(`Voz "${esc(a.nome)}" limpa e nivelada.`, { kind: 'ok' });
    } catch (e) { t.remove(); UI.toast('Não deu para limpar: ' + esc(e.message || e), { kind: 'err' }); }
  },
  voltarOriginal(a) { if (!a.arqOrig) return; a.arq = a.arqOrig; delete a.arqOrig; this._picos.clear(); this._finos?.clear(); this.decod(a.arq).then(() => Folha.pinta()); App.commit('Voz original'); },
  // AudioBuffer → WAV 16 bits
  wav(buf) {
    const ch = buf.numberOfChannels, n = buf.length, sr = buf.sampleRate, ab = new ArrayBuffer(44 + n * ch * 2), v = new DataView(ab), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true); v.setUint32(24, sr, true); v.setUint32(28, sr * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * ch * 2, true);
    const cs = [...Array(ch)].map((_, i) => buf.getChannelData(i)); let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { v.setInt16(o, Math.max(-1, Math.min(1, cs[c][i])) * 32767, true); o += 2; }
    return new Blob([ab], { type: 'audio/wav' });
  },

  /* ---------- boca pela voz: escolhe a pose da boca em cada quadro pela força da voz ---------- */
  // BOCA PELA VOZ sem janela (aba Ideias › Gerar o vídeo): sessão "Boca" (ou parecida) do personagem, da boca fechada até a mais
  // aberta pela ordem dos presets (os de nome "fechada/neutra/padrão" primeiro, "aberta/grito" por último). Devolve se mexeu.
  bocaAuto(P, n, a, sen = .18) {
    const def = Modelo.naVista(P.personagens[n.ref], Modelo.estadoPersonagem(n, a.de || 0).vista), s = def?.sessoes?.find(x => /boca|mouth|fala/i.test(x.nome)); if (!s || s.presets.length < 2) return false;
    const peso = p => /fech|neutr|padr|closed|calad|séri|seri/i.test(p.nome) ? 0 : /grit|bem abert|muito|scream/i.test(p.nome) ? 3 : /abert|open|\ba\b|aa|fala/i.test(p.nome) ? 2 : 1;
    const ordem = s.presets.slice().sort((x, y) => peso(x) - peso(y)).map(p => p.id), pk = this.picos(a.arq, P.fps); if (!pk) return false;
    let ultimo = null, desde = -9; const i0 = Math.round(this.ini(a) * P.fps), nQ = Math.min(pk.length - i0, Math.round(this.compr(a) * P.fps));
    for (let i = i0; i < i0 + nQ; i++) { const q = (a.de || 0) + i - i0; if (q < 0 || q >= P.duracao || !Modelo.aparece(P, n, q)) continue;
      const v = pk[i] < sen ? 0 : Math.min(ordem.length - 1, 1 + Math.floor((pk[i] - sen) / (1 - sen) * (ordem.length - 1))), id = ordem[v]; if (id === ultimo || q - desde < 2) continue;
      const k = Modelo.chave(n, q); k.sessoes = { ...(k.sessoes || {}), [s.id]: id }; ultimo = id; desde = q; }
    const fim = (a.de || 0) + nQ; if (fim < P.duracao && Modelo.aparece(P, n, fim)) { const k = Modelo.chave(n, fim); k.sessoes = { ...(k.sessoes || {}), [s.id]: ordem[0] }; }
    return ultimo != null;
  },
  async bocaPelaVoz(n) {
    const P = App.P, def = Modelo.naVista(P.personagens[n.ref], Modelo.estadoPersonagem(n, App.q).vista); if (!P.audios.length) return UI.toast('Ponha um áudio de voz primeiro (aba Voz).', { kind: 'warn' });
    const sess = def.sessoes.find(s => /boca/i.test(s.nome)) || def.sessoes[0]; if (!sess) return UI.toast('Esse personagem não tem sessões. Crie a sessão "Boca" no Ateliê.', { kind: 'warn' });
    const body = h(`<div><label class="field">Sessão da boca<select data-s>${def.sessoes.map(s => `<option value="${s.id}" ${s === sess ? 'selected' : ''}>${esc(s.nome)}</option>`).join('')}</select></label>
      <label class="field">Voz<select data-a>${P.audios.map(a => `<option value="${a.id}">${esc(a.nome)}</option>`).join('')}</select></label>
      <div class="field">Da boca fechada até a mais aberta (arraste para mudar a ordem; desmarque o que não serve)<div data-l style="display:grid;gap:4px"></div></div>
      <label class="field">Sensibilidade <input type="range" min=".05" max=".6" step=".01" value=".18" data-sen></label>
      <label class="chk"><input type="checkbox" data-pula checked> Segurar cada boca pelo menos 2 quadros (mais natural)</label></div>`);
    const lista = () => { const s = def.sessoes.find(x => x.id === $('[data-s]', body).value); $('[data-l]', body).innerHTML = s.presets.map(p => `<label class="chk" draggable="true" data-id="${p.id}" style="padding:4px 8px;border:1px solid var(--bd);border-radius:6px;background:var(--bg1)"><input type="checkbox" checked> ${esc(p.nome)}</label>`).join('') || '<small>Essa sessão não tem presets.</small>';
      let arr = null; $$('[data-l] label', body).forEach(l => { l.ondragstart = () => arr = l; l.ondragover = e => { e.preventDefault(); }; l.ondrop = e => { e.preventDefault(); if (arr && arr !== l) l.before(arr); }; }); };
    $('[data-s]', body).onchange = lista; lista();
    const ok = await UI.modal({ title: `Boca pela voz · ${n.nome}`, icon: 'mic', body, buttons: [{ label: 'Cancelar', value: false }, { label: 'Animar a boca', kind: 'primary', value: true }] }); if (!ok) return;
    const s = def.sessoes.find(x => x.id === $('[data-s]', body).value), ordem = $$('[data-l] label', body).filter(l => $('input', l).checked).map(l => l.dataset.id);
    if (ordem.length < 2) return UI.toast('Escolha pelo menos 2 bocas (fechada e aberta).', { kind: 'warn' });
    const a = P.audios.find(x => x.id === $('[data-a]', body).value), pk = this.picos(a.arq, P.fps), sen = +$('[data-sen]', body).value, pula = $('[data-pula]', body).checked;
    if (!pk) return UI.toast('O áudio ainda está carregando, tente de novo.', { kind: 'warn' });
    let ultimo = null, desde = -9; const i0 = Math.round(this.ini(a) * P.fps), nQ = Math.min(pk.length - i0, Math.round(this.compr(a) * P.fps));
    for (let i = i0; i < i0 + nQ; i++) {
      const q = (a.de || 0) + i - i0; if (q < 0 || q >= P.duracao) continue; if (!Modelo.aparece(P, n, q)) continue;
      const v = pk[i] < sen ? 0 : Math.min(ordem.length - 1, 1 + Math.floor((pk[i] - sen) / (1 - sen) * (ordem.length - 1)));
      const id = ordem[v]; if (id === ultimo || (pula && q - desde < 2)) continue;
      const k = Modelo.chave(n, q); k.sessoes = { ...(k.sessoes || {}), [s.id]: id }; ultimo = id; desde = q;
    }
    const fim = (a.de || 0) + nQ; if (fim < P.duracao) { const k = Modelo.chave(n, fim); k.sessoes = { ...(k.sessoes || {}), [s.id]: ordem[0] }; }
    App.commit('Boca pela voz'); UI.toast(`Boca animada pela voz "${esc(a.nome)}".`, { kind: 'ok' });
  },

  /* ---------- legendas pela transcrição (servidor do Estúdio Problems, com o login do Google) ---------- */
  async transcrever() {
    const P = App.P; if (!P.audios.length) return;
    const a = P.audios.length === 1 ? P.audios[0] : await UI.modal({ title: 'Transcrever qual áudio?', icon: 'text', body: `<label class="field">Áudio<select>${P.audios.map(x => `<option value="${x.id}">${esc(x.nome)}</option>`).join('')}</select></label>`, buttons: [{ label: 'Cancelar', value: null }, { label: 'Transcrever', kind: 'primary', collect: api => P.audios.find(x => x.id === $('select', api.body).value) }] });
    if (!a) return; const b = await this.decod(a.arq); if (!b) return;
    const t = UI.toast(`<span class="spin-dot"></span> <span data-p>Transcrevendo "${esc(a.nome)}"…</span>`, { time: 900000 });
    try {
      const sr = 16000, off = new OfflineAudioContext(1, Math.ceil(b.duration * sr), sr), src = off.createBufferSource(); src.buffer = b; src.connect(off.destination); src.start(); const mono = (await off.startRendering()).getChannelData(0);
      const pedaco = 60 * sr, segs = [], hd = await Nuvem.hd();
      for (let o = 0; o < mono.length; o += pedaco) {
        const el = t.querySelector('[data-p]'); if (el) el.textContent = `Transcrevendo "${a.nome}"… ${Math.round(o / mono.length * 100)}%`;
        const parte = mono.subarray(o, Math.min(mono.length, o + pedaco));
        const r = await fetch(Nuvem.srv + '/transcrever', { method: 'POST', headers: { 'content-type': 'application/json', ...hd }, body: JSON.stringify({ audio: this.wav64(parte, sr), language: 'pt' }) });
        const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message || 'erro ' + r.status);
        const base = o / sr;
        for (const s of j.segments || []) {
          const ws = (s.words || []).filter(w => String(w.w || '').trim());
          if (ws.length) { let cur = []; const fecha = () => { if (!cur.length) return; segs.push({ s: base + cur[0].s, e: base + cur[cur.length - 1].e, t: cur.map(w => w.w.trim()).join(' '), pal: cur.map(w => [w.w.trim(), base + w.s, base + w.e]) }); cur = []; };
            // quebra como nos Shorts: até ~32 letras por legenda, preferindo depois de pontuação (e nunca deixando uma palavra sozinha)
            for (let i = 0; i < ws.length; i++) { const w = ws[i], tam = cur.map(x => x.w.trim()).join(' ').length, pont = cur.length && /[.!?,;:]$/.test(cur[cur.length - 1].w.trim());
              if (cur.length && (tam + w.w.length > 32 || (pont && tam > 14)) && ws.length - i > 1) fecha(); cur.push(w); } fecha(); }
          else if (String(s.text || '').trim()) segs.push({ s: base + s.start, e: base + s.end, t: String(s.text).trim() });
        }
      }
      const fps = P.fps, de0 = a.de || 0, ini = this.ini(a), len = this.compr(a, b), Q = x => de0 + Math.round((x - ini) * fps);
      const novas = segs.filter(s => s.e > ini && s.s < ini + len).map(s => ({ de: Math.max(0, Q(s.s)), ate: Math.max(0, Q(s.e) - 1), texto: s.t, pal: (s.pal || []).filter(w => w[1] > ini && w[1] < ini + len).map(w => [w[0], Q(w[1]), Math.max(Q(w[1]), Q(w[2]) - 1)]) })).filter(g => g.ate >= g.de && g.de < P.duracao);
      P.legendas = (P.legendas || []).filter(g => g.ate < de0 || g.de > de0 + Math.ceil(len * fps)).concat(novas).sort((x, y) => x.de - y.de);
      t.remove(); App.commit('Legendas pela transcrição'); Lado.aba('som'); UI.toast(`${novas.length} legendas criadas pela fala.`, { kind: 'ok' });
    } catch (e) { t.remove(); UI.toast('Não deu para transcrever: ' + esc(e.message || e), { kind: 'err', time: 7000 }); }
  },
  wav64(f32, sr) {
    const n = f32.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, f32[i])) * 32767, true);
    let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s);
  },
};
