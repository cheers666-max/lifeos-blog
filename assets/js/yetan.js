// 夜谈体交互：先猜、可调/算出、先画、夜末三问。
// 只在用到这些短代码的文章里加载（见 layouts/_partials/extend_footer.html）。
// 每个组件不支持脚本时都有静态退路，这里只做增强。
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const minus = s => s.replace(/-/g, '−');
  const fill = (t, m) => t.replace(/\{(\w+)\}/g, (_, k) => (k in m ? m[k] : ''));

  /* ── 先猜 ── */
  for (const box of $$('.yt-guess')) {
    const opts = box.querySelector('.yt-guess-opts');
    const go = box.querySelector('.yt-guess-go');
    const err = box.querySelector('.yt-guess-err');
    const ans = box.querySelector('.yt-guess-ans');
    const answer = +box.dataset.answer;
    const unit = box.dataset.unit || '';
    let pick = null;
    opts.hidden = false; go.hidden = false; box.classList.add('is-live');
    opts.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      pick = +b.dataset.v; err.textContent = '';
      for (const x of opts.children) x.classList.toggle('on', x === b);
    });
    go.addEventListener('click', () => {
      if (pick === null) { err.textContent = '先选一个数，再揭晓'; return; }
      const max = Math.max(pick, answer);
      box.querySelector('.yt-guess-meters').innerHTML =
        `<div class="yt-meter is-you"><span>你猜的</span><i><b style="width:${(pick / max * 100).toFixed(1)}%"></b></i><em>${pick}${unit}</em></div>` +
        `<div class="yt-meter"><span>算出来的</span><i><b style="width:${(answer / max * 100).toFixed(1)}%"></b></i><em>${answer}${unit}</em></div>`;
      const tol = +box.dataset.tol || 0.05;
      const key = Math.abs(pick - answer) <= answer * tol ? 'hit' : pick < answer ? 'low' : 'high';
      const say = box.querySelector('.yt-guess-say');
      say.textContent = fill(box.dataset[key], { guess: pick, answer, unit, diff: Math.round(Math.abs(answer - pick) * 100) / 100 });
      ans.open = true; ans.classList.add('show');
      for (const b of opts.children) b.disabled = true;
      go.hidden = true;
    });
  }

  /* ── 可调 / 算出 ── */
  const cdf = z => { const x = z / Math.SQRT2, t = 1 / (1 + 0.3275911 * Math.abs(x)),
    y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return 0.5 * (1 + (x >= 0 ? y : -y)); };
  const pdf = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const helpers = { cdf, pdf };
  const state = {};
  const vars = $$('.yt-var'), knobs = $$('.yt-knob'), outs = $$('.yt-out');
  if (vars.length || knobs.length || outs.length) {
    let lines = [];
    try { lines = JSON.parse(document.getElementById('yt-calc')?.textContent || '[]'); } catch (e) { lines = []; }
    const decimals = el => (String(el.dataset.step).split('.')[1] || '').length;
    for (const v of vars) state[v.dataset.name] = +v.dataset.value;
    for (const k of knobs) state[k.dataset.name] = +k.dataset.value;
    const names = () => Object.keys(state);
    const evalIn = (expr, env) => {
      const keys = [...Object.keys(env), ...Object.keys(helpers)];
      return Function(...keys, `"use strict";return (${expr});`)(...keys.map(k => (k in env ? env[k] : helpers[k])));
    };
    const render = () => {
      const env = {}; for (const n of names()) env[n] = state[n];
      for (const line of lines) {
        const i = line.indexOf('='); if (i < 0) continue;
        try { env[line.slice(0, i).trim()] = evalIn(line.slice(i + 1), env); } catch (e) { /* 公式写错时保留默认值 */ }
      }
      for (const o of outs) {
        let v; try { v = evalIn(o.dataset.v, env); } catch (e) { continue; }
        if (!Number.isFinite(v)) continue;
        const d = +o.dataset.d || 0;
        let s = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: o.dataset.sep === 'true' });
        if (v < 0 && Number(s.replace(/,/g, '')) !== 0) s = '−' + s; else if (o.dataset.sign === 'true' && v > 0) s = '+' + s;
        o.textContent = s;
        if (o.dataset.tone === 'true') { o.classList.toggle('is-neg', v < 0); o.classList.toggle('is-pos', v > 0); }
      }
      for (const v of vars) { v.textContent = state[v.dataset.name].toFixed(decimals(v)); v.setAttribute('aria-valuenow', v.textContent); }
    };
    for (const v of vars) {
      const min = +v.dataset.min, max = +v.dataset.max, step = +v.dataset.step || 1, n = v.dataset.name;
      const set = x => { state[n] = Math.min(max, Math.max(min, Math.round(x / step) * step)); render(); };
      v.classList.add('is-live'); v.tabIndex = 0; v.setAttribute('role', 'slider');
      v.setAttribute('aria-valuemin', min); v.setAttribute('aria-valuemax', max);
      v.title = '左右拖动，或用方向键调整';
      let x0 = null, s0 = 0;
      v.addEventListener('pointerdown', e => { x0 = e.clientX; s0 = state[n]; v.setPointerCapture(e.pointerId); v.classList.add('is-drag'); });
      v.addEventListener('pointermove', e => { if (x0 !== null) set(s0 + Math.round((e.clientX - x0) / 6) * step); });
      const stop = () => { x0 = null; v.classList.remove('is-drag'); };
      v.addEventListener('pointerup', stop); v.addEventListener('pointercancel', stop);
      v.addEventListener('keydown', e => {
        const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
        if (d) { e.preventDefault(); set(state[n] + d * step); }
      });
    }
    for (const k of knobs) {
      const pairs = k.dataset.options.split(',').map(p => p.split(':'));
      const input = k.querySelector('input'), out = k.querySelector('.yt-knob-out');
      input.max = pairs.length - 1;
      input.value = Math.max(0, pairs.findIndex(p => p[1] === k.dataset.value));
      input.hidden = false; k.classList.add('is-live');
      input.addEventListener('input', () => { const p = pairs[+input.value]; state[k.dataset.name] = +p[1]; out.textContent = p[0]; render(); });
    }
    render();
  }

  /* ── 先画 ── */
  const FN = { regain: x => 1 / (1 - x) - 1 };
  for (const box of $$('.yt-draw')) {
    const f = FN[box.dataset.fn]; if (!f) continue;
    const figEl = box.querySelector('.yt-draw-fig'), svg = figEl.querySelector('svg');
    const ans = box.querySelector('.yt-draw-ans'), err = box.querySelector('.yt-draw-err');
    const XMAX = +box.dataset.xmax || 1, YMAX = +box.dataset.ymax || 1, MARK = +box.dataset.mark, pre = box.dataset.xprefix || '';
    const N = 17; let pts = Array(N).fill(null), shown = false, drawing = false;
    figEl.hidden = false; box.querySelector('.yt-draw-btns').hidden = false; box.classList.add('is-live');
    const pct = v => Math.round(v * 100) + '%';
    const geo = () => { const W = svg.clientWidth, H = svg.clientHeight, l = W < 420 ? 36 : 48, r = 14, t = 14, b = 30;
      return { W, H, l, r, t, b, px: x => l + x / XMAX * (W - l - r), py: y => t + (1 - Math.min(y, YMAX) / YMAX) * (H - t - b) }; };
    const at = x => pts[Math.round(x / XMAX * (N - 1))];
    const draw = () => {
      const g = geo(); if (!g.W) return; let s = '';
      for (let i = 0; i <= 4; i++) { const y = YMAX * i / 4;
        s += `<line class="grid" x1="${g.l}" x2="${g.W - g.r}" y1="${g.py(y)}" y2="${g.py(y)}"/><text class="tick" x="${g.l - 6}" y="${g.py(y) + 4}" text-anchor="end">${pct(y)}</text>`; }
      const step = g.W < 420 ? 2 : 1;
      for (let i = 0; i <= 4; i += step) { const x = XMAX * i / 4;
        s += `<text class="tick" x="${g.px(x)}" y="${g.H - 9}" text-anchor="${i === 0 ? 'start' : i === 4 ? 'end' : 'middle'}">${pre}${pct(x)}</text>`; }
      const mine = pts.map((y, i) => (y === null ? null : `${g.px(i / (N - 1) * XMAX)},${g.py(y)}`)).filter(Boolean);
      if (mine.length > 1) s += `<polyline class="mine${shown ? ' is-dim' : ''}" points="${mine.join(' ')}"/>`;
      if (shown) {
        const p = []; for (let i = 0; i <= 100; i++) { const x = XMAX * i / 100; p.push(`${g.px(x)},${g.py(f(x))}`); }
        s += `<polyline class="truth" points="${p.join(' ')}"/>`;
        if (MARK) {
          const yt = f(MARK), ym = at(MARK);
          s += `<circle class="dot-truth" cx="${g.px(MARK)}" cy="${g.py(yt)}" r="6"/><text class="lab-truth" x="${g.px(MARK) + 10}" y="${g.py(yt) - 10}">真实 ${pct(yt)}</text>`;
          if (ym !== null) s += `<circle class="dot-mine" cx="${g.px(MARK)}" cy="${g.py(ym)}" r="6"/><text class="lab-mine" x="${g.px(MARK) + 10}" y="${g.py(ym) + 18}">你画的 ${pct(ym)}</text>`;
        }
      }
      svg.innerHTML = s;
    };
    const ro = new ResizeObserver(draw); ro.observe(figEl);
    const mark = e => {
      const g = geo(), r = svg.getBoundingClientRect();
      const x = (e.clientX - r.left - g.l) / (g.W - g.l - g.r) * XMAX, y = (1 - (e.clientY - r.top - g.t) / (g.H - g.t - g.b)) * YMAX;
      const i = Math.round(x / XMAX * (N - 1)); if (i < 0 || i >= N) return;
      pts[i] = Math.max(0, Math.min(YMAX, y)); err.textContent = ''; draw();
    };
    figEl.addEventListener('pointerdown', e => { if (shown) return; drawing = true; figEl.setPointerCapture(e.pointerId); mark(e); });
    figEl.addEventListener('pointermove', e => { if (drawing) mark(e); });
    const stop = () => { drawing = false; };
    figEl.addEventListener('pointerup', stop); figEl.addEventListener('pointercancel', stop);
    box.querySelector('.yt-draw-go').addEventListener('click', () => {
      if (pts.filter(v => v !== null).length < N * 0.6) { err.textContent = '再画长一点，至少画过图的一大半'; return; }
      let last = null; pts = pts.map(v => (v === null ? last : (last = v)));
      const first = pts.find(v => v !== null); pts = pts.map(v => (v === null ? first : v));
      shown = true; draw();
      if (MARK) {
        const ym = at(MARK), yt = f(MARK);
        box.querySelector('.yt-draw-verdict').textContent = Math.abs(ym - yt) <= yt * 0.15
          ? `在${pre}${pct(MARK)}的地方，你画的是 ${pct(ym)}，真实是 ${pct(yt)}，画得很准。`
          : `在${pre}${pct(MARK)}的地方，你画的是 ${pct(ym)}，真实是 ${pct(yt)}，${ym < yt ? '你低估了' : '你高估了'}。`;
      }
      ans.classList.add('show');
    });
    box.querySelector('.yt-draw-reset').addEventListener('click', () => {
      pts = Array(N).fill(null); shown = false; err.textContent = '';
      box.querySelector('.yt-draw-verdict').textContent = ''; ans.classList.remove('show'); draw();
    });
  }

  /* ── 夜末三问 ── */
  for (const quiz of $$('.yt-quiz')) {
    const list = quiz.querySelector('.yt-quiz-list'), score = quiz.querySelector('.yt-quiz-score');
    const cards = $$('.yt-card', list);
    const KEY = 'yetan-quiz:' + quiz.dataset.key;
    let res = {}; try { res = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { res = {}; }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(res)); } catch (e) { /* 隐私模式下不记 */ } };
    const tell = () => {
      const v = Object.values(res);
      score.textContent = v.length ? `答了 ${v.length} 题，记得 ${v.filter(x => x === 'ok').length} 题。没想起来的，下次打开会排在前面。` : '';
    };
    cards.forEach((c, i) => {
      c.dataset.i = i;
      const row = document.createElement('div'); row.className = 'yt-card-row';
      row.innerHTML = '<button type="button" data-r="ok">答对了</button><button type="button" data-r="no">没想起来</button>';
      c.querySelector('.yt-card-a').append(row);
      row.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        res[i] = b.dataset.r; save(); tell();
        for (const x of row.children) x.classList.toggle('on', x === b);
      });
      if (res[i]) row.querySelector(`[data-r="${res[i]}"]`)?.classList.add('on');
    });
    for (const c of cards.filter(c => res[c.dataset.i] === 'no')) list.prepend(c);
    tell();
  }
})();
