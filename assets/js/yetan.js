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
    const sure = box.querySelector('.yt-guess-sure');
    let pick = null, conf = null;
    opts.hidden = false; go.hidden = false; box.classList.add('is-live');
    if (sure) {
      sure.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        conf = +b.dataset.c;
        for (const x of sure.querySelectorAll('button')) x.classList.toggle('on', x === b);
      });
    }
    opts.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      pick = +b.dataset.v; err.textContent = '';
      if (sure) sure.hidden = false;   // 选了数再问把握，不先加门槛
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
      // 很确定却猜错：这种错最值得停一下（高置信错误更容易被纠正并记住）
      if (conf === 2 && key !== 'hit') say.textContent += '你刚才选了「很确定」。这种很有把握的猜错，正是最值得停下来想一想的地方：你的直觉是从哪来的？';
      else if (conf === 0 && key === 'hit') say.textContent += '虽然是瞎猜的，但方向对了。';
      ans.open = true; ans.classList.add('show');
      for (const b of opts.children) b.disabled = true;
      if (sure) for (const b of sure.querySelectorAll('button')) b.disabled = true;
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
  const vars = $$('.yt-var'), knobs = $$('.yt-knob'), outs = $$('.yt-out'), panos = $$('.yt-pano');
  const fmt = (v, d = 0, sep = false, sign = false) => {
    let s = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: sep });
    if (v < 0 && Number(s.replace(/,/g, '')) !== 0) s = '−' + s; else if (sign && v > 0) s = '+' + s;
    return s;
  };
  if (vars.length || knobs.length || outs.length || panos.length) {
    let lines = [];
    try { lines = JSON.parse(document.getElementById('yt-calc')?.textContent || '[]'); } catch (e) { lines = []; }
    const decimals = el => (String(el.dataset.step).split('.')[1] || '').length;
    for (const v of vars) state[v.dataset.name] = +v.dataset.value;
    for (const k of knobs) state[k.dataset.name] = +k.dataset.value;
    const evalIn = (expr, env) => {
      const keys = [...Object.keys(env), ...Object.keys(helpers)];
      return Function(...keys, `"use strict";return (${expr});`)(...keys.map(k => (k in env ? env[k] : helpers[k])));
    };
    // 按当前参数（可临时改几个）跑一遍 calc，得到全部变量
    const compute = (over = {}) => {
      const env = { ...state, ...over };
      for (const line of lines) {
        const i = line.indexOf('='); if (i < 0) continue;
        try { env[line.slice(0, i).trim()] = evalIn(line.slice(i + 1), env); } catch (e) { /* 公式写错时保留默认值 */ }
      }
      return env;
    };
    const valueOf = (expr, env) => { try { const v = evalIn(expr, env); return Number.isFinite(v) ? v : null; } catch (e) { return null; } };
    const setters = {};   // 名字 → 设值函数（带范围和步长），全景图拖动时也走这里
    let render;
    const pano = panoFactory({ state, compute, valueOf, fmt, setters });
    render = () => {
      const env = compute();
      for (const o of outs) {
        const v = valueOf(o.dataset.v, env); if (v === null) continue;
        o.textContent = fmt(v, +o.dataset.d || 0, o.dataset.sep === 'true', o.dataset.sign === 'true');
        if (o.dataset.tone === 'true') { o.classList.toggle('is-neg', v < 0); o.classList.toggle('is-pos', v > 0); }
      }
      for (const v of vars) {
        const t = state[v.dataset.name].toFixed(decimals(v));
        v.firstChild.textContent = t;
        v.setAttribute('aria-valuenow', t);
        v.setAttribute('aria-valuetext', `${v.getAttribute('aria-label') || ''} ${t}`.trim());
      }
      for (const k of knobs) k.sync();
      for (const p of panos) pano.draw(p);
    };
    for (const v of vars) {
      const min = +v.dataset.min, max = +v.dataset.max, step = +v.dataset.step || 1, n = v.dataset.name;
      const set = x => { state[n] = Math.min(max, Math.max(min, Math.round(x / step) * step)); render(); };
      setters[n] = set;
      v.innerHTML = '<span class="yt-num"></span><span class="yt-hit" aria-hidden="true"></span>';
      v.classList.add('is-live'); v.tabIndex = 0; v.setAttribute('role', 'slider');
      v.setAttribute('aria-valuemin', min); v.setAttribute('aria-valuemax', max);
      v.title = '左右拖动，或用方向键调整';
      let x0 = null, s0 = 0;
      v.addEventListener('pointerdown', e => { x0 = e.clientX; s0 = state[n]; v.setPointerCapture(e.pointerId); v.classList.add('is-drag'); });
      v.addEventListener('pointermove', e => { if (x0 !== null) set(s0 + Math.round((e.clientX - x0) / 6) * step); });
      const stop = () => { x0 = null; v.classList.remove('is-drag'); };
      v.addEventListener('pointerup', stop); v.addEventListener('pointercancel', stop);
      const big = Math.max(step, (max - min) / 10);
      v.addEventListener('keydown', e => {
        const to = { ArrowRight: state[n] + step, ArrowUp: state[n] + step, ArrowLeft: state[n] - step, ArrowDown: state[n] - step,
          PageUp: state[n] + big, PageDown: state[n] - big, Home: min, End: max }[e.key];
        if (to !== undefined) { e.preventDefault(); set(to); }
      });
    }
    for (const k of knobs) {
      const pairs = k.dataset.options.split(',').map(p => p.split(':'));
      const input = k.querySelector('input'), out = k.querySelector('.yt-knob-out'), n = k.dataset.name;
      input.max = pairs.length - 1;
      input.hidden = false; k.classList.add('is-live');
      k.sync = () => {
        const i = pairs.findIndex(p => +p[1] === state[n]); if (i < 0) return;
        input.value = i; out.textContent = pairs[i][0]; input.setAttribute('aria-valuetext', pairs[i][0]);
      };
      setters[n] = x => { state[n] = x; render(); };
      input.addEventListener('input', () => setters[n](+pairs[+input.value][1]));
    }
    render();
  }

  /* ── 全景 ──
     把「算出」的结果对一个参数的所有取值一次画出来，当前取值标成一个点。
     连续参数画曲线（可沿曲线拖），档位参数画成一排柱子（可点）。其他参数取当前值，所以会跟着正文里的数字一起变。 */
  function panoFactory({ state, compute, valueOf, fmt, setters }) {
    const NS = 'http://www.w3.org/2000/svg';
    const ready = new WeakSet();
    const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const setup = p => {
      const fig = p.querySelector('.yt-pano-fig'), svg = fig.querySelector('svg');
      fig.hidden = false; p.classList.add('is-live');
      new ResizeObserver(() => draw(p)).observe(fig);
      const d = p.dataset, X = d.x;
      if (d.options) {
        svg.addEventListener('click', e => { const g = e.target.closest('[data-v]'); if (g) setters[X]?.(+g.dataset.v); });
        svg.addEventListener('keydown', e => {
          const g = e.target.closest('[data-v]');
          if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setters[X]?.(+g.dataset.v); p.querySelector(`[data-v="${g.dataset.v}"]`)?.focus(); }
        });
      } else {
        let on = false;
        const pick = e => {
          const r = svg.getBoundingClientRect(), g = p._geo; if (!g) return;
          const t = (e.clientX - r.left - g.l) / (g.W - g.l - g.r);
          setters[X]?.(+d.from + Math.min(1, Math.max(0, t)) * (d.to - d.from));
        };
        fig.addEventListener('pointerdown', e => { on = true; fig.setPointerCapture(e.pointerId); pick(e); });
        fig.addEventListener('pointermove', e => { if (on) pick(e); });
        fig.addEventListener('pointerup', () => { on = false; });
        fig.addEventListener('pointercancel', () => { on = false; });
      }
      ready.add(p);
    };
    const draw = p => {
      if (!ready.has(p)) setup(p);
      const d = p.dataset, X = d.x, svg = p.querySelector('svg');
      const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
      const yd = +d.d || 0, sep = d.sep === 'true', sign = d.sign === 'true', unit = d.yunit || '';
      const fy = v => fmt(v, yd, sep, sign) + unit;
      const pairs = d.options ? d.options.split(',').map(o => o.split(':')) : null;
      // 先把所有要画的点算出来
      let pts;
      if (pairs) pts = pairs.map(([lab, v]) => ({ lab, x: +v, y: valueOf(d.y, compute({ [X]: +v })) }));
      else {
        const a = +d.from, b = +d.to, N = 80;
        pts = Array.from({ length: N + 1 }, (_, i) => { const x = a + (b - a) * i / N; return { x, y: valueOf(d.y, compute({ [X]: x })) }; });
      }
      pts = pts.filter(q => q.y !== null);
      const cur = valueOf(d.y, compute());
      if (!pts.length || cur === null) return;
      const ys = pts.map(q => q.y).concat(cur);
      let lo = Math.min(0, ...ys), hi = Math.max(0, ...ys);
      // 刻度取整到 1 / 2 / 2.5 / 5 × 10ⁿ
      const raw = (hi - lo) / 4 || 1, mag = 10 ** Math.floor(Math.log10(raw));
      const st = mag * ([1, 2, 2.5, 5, 10].find(m => m * mag >= raw));
      lo = Math.floor(lo / st) * st; hi = hi > 0 ? Math.max(hi * 1.15, (hi - lo) * 0.06) : 0;
      const ticks = []; for (let t = lo; t <= hi + 1e-9; t += st) ticks.push(t);
      const tickW = Math.max(...ticks.map(t => fmt(t, 0, sep).length)) * 7.5 + 12;
      const g = { W, H, l: Math.max(34, tickW), r: 14, t: 32, b: pairs ? 30 : 34 };
      p._geo = g;
      const py = v => g.t + (1 - (v - lo) / (hi - lo)) * (H - g.t - g.b);
      let s = '';
      for (const t of ticks) s += `<line class="grid" x1="${g.l}" x2="${W - g.r}" y1="${py(t)}" y2="${py(t)}"/><text class="tick" x="${g.l - 6}" y="${py(t) + 4}" text-anchor="end">${esc(fmt(t, 0, sep))}</text>`;
      if (lo < 0) s += `<line class="zero" x1="${g.l}" x2="${W - g.r}" y1="${py(0)}" y2="${py(0)}"/>`;
      if (d.ylabel) s += `<text class="axis" x="${g.l}" y="14">${esc(d.ylabel)}</text>`;
      const summary = [];
      if (pairs) {
        const slot = (W - g.l - g.r) / pts.length, bw = Math.min(56, slot * 0.6);
        pts.forEach((q, i) => {
          const cx = g.l + slot * (i + 0.5), y0 = py(0), y1 = py(q.y), on = q.x === state[X];
          const top = Math.min(y0, y1), h = Math.max(1, Math.abs(y1 - y0));
          summary.push(`${q.lab} ${fy(q.y)}`);
          s += `<g class="bar${on ? ' on' : ''}${q.y < 0 ? ' neg' : ''}" data-v="${q.x}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${esc(q.lab)}：${esc(fy(q.y))}">`
            + `<rect class="hit" x="${cx - slot / 2}" y="${g.t}" width="${slot}" height="${H - g.t - g.b}"/>`
            + `<rect class="col" x="${cx - bw / 2}" y="${top}" width="${bw}" height="${h}" rx="3"/>`
            + `<text class="val" x="${cx}" y="${q.y < 0 ? top + h + 15 : top - 6}" text-anchor="middle">${esc(fy(q.y))}</text>`
            + `<text class="tick lab" x="${cx}" y="${H - 9}" text-anchor="middle">${esc(q.lab)}</text></g>`;
        });
      } else {
        const a = +d.from, b = +d.to, xd = +d.xd || 0;
        const px = x => g.l + (x - a) / (b - a) * (W - g.l - g.r);
        const step = W < 420 ? 2 : 1;
        for (let i = 0; i <= 4; i += step) { const x = a + (b - a) * i / 4;
          s += `<text class="tick" x="${px(x)}" y="${H - 16}" text-anchor="${i === 0 ? 'start' : i === 4 ? 'end' : 'middle'}">${x.toFixed(xd)}</text>`; }
        if (d.xlabel) s += `<text class="axis" x="${W - g.r}" y="${H - 1}" text-anchor="end">${esc(d.xlabel)} →</text>`;
        s += `<polyline class="curve" points="${pts.map(q => `${px(q.x)},${py(q.y)}`).join(' ')}"/>`;
        const cx = px(state[X]), cy = py(cur), right = cx > W * 0.62;
        s += `<line class="guide" x1="${cx}" x2="${cx}" y1="${cy}" y2="${H - g.b}"/><circle class="dot" cx="${cx}" cy="${cy}" r="7"/>`
          + `<text class="now" x="${cx + (right ? -12 : 12)}" y="${cy - 10}" text-anchor="${right ? 'end' : 'start'}">${esc(fy(cur))}</text>`;
        summary.push(`${d.xlabel || X} 从 ${a} 到 ${b}，结果从 ${fy(pts[0].y)} 变到 ${fy(pts[pts.length - 1].y)}；当前 ${state[X].toFixed(xd)}，${fy(cur)}`);
      }
      svg.innerHTML = s;
      svg.setAttribute('aria-label', `${d.ylabel || ''}：${summary.join('，')}`);
    };
    return { draw };
  }

  /* ── 先画 ── */
  const FN = { regain: x => 1 / (1 - x) - 1 };
  for (const box of $$('.yt-draw')) {
    let f = FN[box.dataset.fn];
    if (!f) { try { f = Function('x', `"use strict";return (${box.dataset.fn});`); f(0.5); } catch (e) { continue; } }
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
    // 不想画的读者可以直接看：只画真实曲线，不做对比
    box.querySelector('.yt-draw-skip')?.addEventListener('click', () => {
      pts = Array(N).fill(null); shown = true; err.textContent = ''; draw();
      box.querySelector('.yt-draw-verdict').textContent = ''; ans.classList.add('show');
    });
    box.querySelector('.yt-draw-go').addEventListener('click', () => {
      if (pts.filter(v => v !== null).length < N * 0.6) { err.textContent = '再画长一点，至少画过图的一大半；不想画可以点「不画了，直接看」'; return; }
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
