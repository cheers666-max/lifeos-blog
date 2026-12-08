// 夜谈体交互：先猜、可调/算出、先画、图、夜末三问。
// 只在用到这些短代码的文章里加载（见 layouts/_partials/extend_post_content.html）。
// 每个组件不支持脚本时都有静态退路，这里只做增强。
// 约定：状态只放在 state 里，改状态走 set()，画图只根据状态整张重画。
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fill = (t, m) => t.replace(/\{(\w+)\}/g, (_, k) => (k in m ? m[k] : ''));
  const num = (v, d = 0, sep = true) => {
    const s = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: sep });
    return (v < 0 && Number(s.replace(/,/g, '')) !== 0 ? '−' : '') + s;
  };
  const signed = (v, d = 0) => (v > 0 && Number(num(v, d).replace(/,/g, '')) !== 0 ? '+' : '') + num(v, d);
  const pct = v => Math.round(v * 100) + '%';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tween = (ms, step, done) => {
    if (reduce) { step(1); done && done(); return; }
    const t0 = performance.now();
    const f = t => { const k = Math.min(1, (t - t0) / ms); step(1 - Math.pow(1 - k, 3)); if (k < 1) requestAnimationFrame(f); else done && done(); };
    requestAnimationFrame(f);
  };
  const onSize = (el, draw) => new ResizeObserver(() => draw()).observe(el);
  const local = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 隐私模式下不记 */ } },
  };

  /* ── 全页共用状态：可调、算出、图都读写这里 ── */
  const state = {};
  const subs = [];
  const set = (name, v) => { state[name] = v; for (const f of subs) f(); };
  const watch = f => subs.push(f);

  /* ── 先猜：options 是按钮，min/max 是数轴 ── */
  for (const box of $$('.yt-guess')) {
    const go = box.querySelector('.yt-guess-go'), err = box.querySelector('.yt-guess-err'), ans = box.querySelector('.yt-guess-ans');
    const answer = +box.dataset.answer, unit = box.dataset.unit || '';
    const isLine = box.dataset.min !== undefined;
    const sure = box.querySelector('.yt-guess-sure');
    let pick = null, shown = false, conf = null;
    go.hidden = false; box.classList.add('is-live');
    if (sure) {
      sure.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        conf = +b.dataset.c;
        for (const x of sure.querySelectorAll('button')) x.classList.toggle('on', x === b);
      });
    }
    // 选了数再问把握，不先加门槛
    const picked = () => { err.textContent = ''; if (sure) sure.hidden = false; };
    const verdict = () => {
      const tol = +box.dataset.tol || 0.05;
      const key = Math.abs(pick - answer) <= answer * tol ? 'hit' : pick < answer ? 'low' : 'high';
      let t = fill(box.dataset[key], { guess: pick, answer, unit, diff: Math.round(Math.abs(answer - pick) * 100) / 100 });
      // 很确定却猜错：这种错最值得停一下（高置信错误更容易被纠正并记住）
      if (conf === 2 && key !== 'hit') t += '你刚才选了「很确定」。这种很有把握的猜错，正是最值得停下来想一想的地方：你的直觉是从哪来的？';
      else if (conf === 0 && key === 'hit') t += '虽然是瞎猜的，但方向对了。';
      box.querySelector('.yt-guess-say').textContent = t;
      if (sure) for (const b of sure.querySelectorAll('button')) b.disabled = true;
      ans.open = true; ans.classList.add('show'); go.hidden = true; shown = true;
    };

    if (!isLine) {
      const opts = box.querySelector('.yt-guess-opts'); opts.hidden = false;
      opts.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || shown) return;
        pick = +b.dataset.v; picked();
        for (const x of opts.children) x.classList.toggle('on', x === b);
      });
      go.addEventListener('click', () => {
        if (pick === null) { err.textContent = '先选一个数，再揭晓'; return; }
        const max = Math.max(pick, answer);
        box.querySelector('.yt-guess-meters').innerHTML =
          `<div class="yt-meter is-you"><span>你猜的</span><i><b style="width:${(pick / max * 100).toFixed(1)}%"></b></i><em>${pick}${unit}</em></div>` +
          `<div class="yt-meter"><span>算出来的</span><i><b style="width:${(answer / max * 100).toFixed(1)}%"></b></i><em>${answer}${unit}</em></div>`;
        for (const b of opts.children) b.disabled = true;
        verdict();
      });
      continue;
    }

    // 数轴：读者在线上放下猜测，揭晓时答案从猜测处滑过去，中间涂出差距
    const lo = +box.dataset.min, hi = +box.dataset.max, step = +box.dataset.step || 1;
    const marks = (box.dataset.mark || '').split(',').filter(Boolean).map(m => { const [v, ...t] = m.split(':'); return { v: +v, t: t.join(':') }; });
    const fig = box.querySelector('.yt-guess-line'), svg = fig.querySelector('svg');
    fig.hidden = false;
    let anim = null;
    const geo = () => { const W = svg.clientWidth, H = svg.clientHeight, pad = 22;
      return { W, H, y: H * 0.5, x: v => pad + (v - lo) / (hi - lo) * (W - 2 * pad), v: x => lo + (x - pad) / (W - 2 * pad) * (hi - lo) }; };
    const nice = (() => { const span = hi - lo; for (const s of [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000]) if (span / s <= 6) return s; return span / 5; })();
    const draw = () => {
      const g = geo(); if (!g.W) return;
      let s = `<line class="axis" x1="${g.x(lo)}" x2="${g.x(hi)}" y1="${g.y}" y2="${g.y}"/>`;
      for (let v = Math.ceil(lo / nice) * nice; v <= hi; v += nice)
        s += `<line class="axis" x1="${g.x(v)}" x2="${g.x(v)}" y1="${g.y - 5}" y2="${g.y + 5}"/><text class="tick" x="${g.x(v)}" y="${g.y + 24}" text-anchor="middle">${v}</text>`;
      if (shown) {
        const a = anim ?? answer, x1 = g.x(Math.min(pick, a)), x2 = g.x(Math.max(pick, a));
        s += `<rect class="gap" x="${x1}" y="${g.y - 9}" width="${x2 - x1}" height="18"/>`;
        if (anim === null) for (const m of marks)
          s += `<line class="mark" x1="${g.x(m.v)}" x2="${g.x(m.v)}" y1="${g.y - 13}" y2="${g.y + 13}"/><text class="tick" x="${g.x(m.v)}" y="${g.y + 44}" text-anchor="middle">${m.t}</text>`;
        s += `<circle class="dot-truth" cx="${g.x(a)}" cy="${g.y}" r="9"/><text class="lab-truth" x="${g.x(a)}" y="${g.y - 20}" text-anchor="middle">算出来 ${Math.round(a)}${unit}</text>`;
      }
      if (pick !== null) s += `<circle class="dot-you" cx="${g.x(pick)}" cy="${g.y}" r="9"/><text class="lab-you" x="${g.x(pick)}" y="${g.y - (shown ? 44 : 20)}" text-anchor="middle">你猜 ${pick}${unit}</text>`;
      else s += `<text class="tick" x="${g.W / 2}" y="${g.y - 22}" text-anchor="middle">点一下或拖动，放下你的猜测</text>`;
      svg.innerHTML = s;
      svg.setAttribute('aria-valuenow', pick ?? '');
    };
    onSize(fig, draw);
    const put = v => { if (shown) return; pick = Math.min(hi, Math.max(lo, Math.round(v / step) * step)); picked(); draw(); };
    const fromEvent = e => { const r = svg.getBoundingClientRect(); put(geo().v(e.clientX - r.left)); };
    let down = false;
    fig.addEventListener('pointerdown', e => { if (shown) return; down = true; fig.setPointerCapture(e.pointerId); fromEvent(e); });
    fig.addEventListener('pointermove', e => { if (down) fromEvent(e); });
    fig.addEventListener('pointerup', () => { down = false; });
    fig.addEventListener('pointercancel', () => { down = false; });
    svg.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return;
      e.preventDefault(); put((pick ?? (lo + hi) / 2) + d * step);
    });
    go.addEventListener('click', () => {
      if (pick === null) { err.textContent = '先在数轴上放下你的猜测'; return; }
      if (shown) return;
      verdict();
      tween(700, k => { anim = pick + (answer - pick) * k; draw(); }, () => { anim = null; draw(); });
    });
  }

  /* ── 可调 / 算出 ── */
  const cdf = z => { const x = z / Math.SQRT2, t = 1 / (1 + 0.3275911 * Math.abs(x)),
    y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return 0.5 * (1 + (x >= 0 ? y : -y)); };
  const pdf = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const helpers = { cdf, pdf };
  const vars = $$('.yt-var'), knobs = $$('.yt-knob'), outs = $$('.yt-out'), panos = $$('.yt-pano');
  const fmt = (v, d = 0, sep = false, sign = false) => {
    let s = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: sep });
    if (v < 0 && Number(s.replace(/,/g, '')) !== 0) s = '−' + s; else if (sign && v > 0 && Number(s.replace(/,/g, '')) !== 0) s = '+' + s;
    return s;
  };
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
  watch(() => {
    if (!outs.length && !vars.length) return;
    const env = compute();
    for (const o of outs) {
      const v = valueOf(o.dataset.v, env); if (v === null) continue;
      o.textContent = fmt(v, +o.dataset.d || 0, o.dataset.sep === 'true', o.dataset.sign === 'true');
      if (o.dataset.tone === 'true') { o.classList.toggle('is-neg', v < 0); o.classList.toggle('is-pos', v > 0); }
    }
    for (const v of vars) {
      const t = (+state[v.dataset.name]).toFixed(decimals(v));
      v.firstChild.textContent = t;
      v.setAttribute('aria-valuenow', t);
      v.setAttribute('aria-valuetext', `${v.getAttribute('aria-label') || ''} ${t}`.trim());
    }
  });
  for (const v of vars) {
    const min = +v.dataset.min, max = +v.dataset.max, step = +v.dataset.step || 1, n = v.dataset.name;
    const put = x => set(n, Math.min(max, Math.max(min, Math.round(x / step) * step)));
    setters[n] = put;
    v.innerHTML = '<span class="yt-num"></span><span class="yt-hit" aria-hidden="true"></span>';
    v.classList.add('is-live'); v.tabIndex = 0; v.setAttribute('role', 'slider');
    v.setAttribute('aria-valuemin', min); v.setAttribute('aria-valuemax', max);
    v.title = '左右拖动，或用方向键调整';
    let x0 = null, s0 = 0;
    v.addEventListener('pointerdown', e => { x0 = e.clientX; s0 = state[n]; v.setPointerCapture(e.pointerId); v.classList.add('is-drag'); });
    v.addEventListener('pointermove', e => { if (x0 !== null) put(s0 + Math.round((e.clientX - x0) / 6) * step); });
    const stop = () => { x0 = null; v.classList.remove('is-drag'); };
    v.addEventListener('pointerup', stop); v.addEventListener('pointercancel', stop);
    const big = Math.max(step, (max - min) / 10);
    v.addEventListener('keydown', e => {
      const to = { ArrowRight: state[n] + step, ArrowUp: state[n] + step, ArrowLeft: state[n] - step, ArrowDown: state[n] - step,
        PageUp: state[n] + big, PageDown: state[n] - big, Home: min, End: max }[e.key];
      if (to !== undefined) { e.preventDefault(); put(to); }
    });
  }
  for (const k of knobs) {
    const pairs = k.dataset.options.split(',').map(p => p.split(':'));
    const input = k.querySelector('input'), out = k.querySelector('.yt-knob-out'), n = k.dataset.name;
    input.max = pairs.length - 1;
    input.hidden = false; k.classList.add('is-live');
    setters[n] = x => set(n, x);
    input.addEventListener('input', () => setters[n](+pairs[+input.value][1]));
    // 档位滑块跟着共用状态走：全景图点柱子、别处同名档位改了，这里也同步
    watch(() => {
      const i = pairs.findIndex(p => +p[1] === state[n]); if (i < 0) return;
      input.value = i; out.textContent = pairs[i][0]; input.setAttribute('aria-valuetext', pairs[i][0]);
    });
  }
  if (panos.length) {
    const pano = panoFactory({ state, compute, valueOf, fmt, setters });
    watch(() => { for (const p of panos) pano.draw(p); });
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

  /* ── 先画：揭晓时真实曲线一笔画出，涂出差距，之后可在图上逐点读数 ── */
  const FN = { regain: x => 1 / (1 - x) - 1 };
  for (const box of $$('.yt-draw')) {
    let f = FN[box.dataset.fn];
    if (!f) { try { f = Function('x', `"use strict";return (${box.dataset.fn});`); f(0.5); } catch (e) { continue; } }
    const figEl = box.querySelector('.yt-draw-fig'), svg = figEl.querySelector('svg');
    const ans = box.querySelector('.yt-draw-ans'), err = box.querySelector('.yt-draw-err');
    const XMAX = +box.dataset.xmax || 1, YMAX = +box.dataset.ymax || 1, MARK = +box.dataset.mark, pre = box.dataset.xprefix || '';
    const N = 17; let pts = Array(N).fill(null), shown = false, drawing = false, prog = 1, hx = null;
    figEl.hidden = false; box.querySelector('.yt-draw-btns').hidden = false; box.classList.add('is-live');
    const geo = () => { const W = svg.clientWidth, H = svg.clientHeight, l = W < 420 ? 42 : 48, r = 14, t = 14, b = 30;
      return { W, H, l, r, t, b, px: x => l + x / XMAX * (W - l - r), py: y => t + (1 - Math.min(y, YMAX) / YMAX) * (H - t - b),
        ix: px => (px - l) / (W - l - r) * XMAX, iy: py => (1 - (py - t) / (H - t - b)) * YMAX }; };
    const at = x => pts[Math.round(Math.max(0, Math.min(XMAX, x)) / XMAX * (N - 1))];
    const label = (x, y, cls, text, right) => `<text class="${cls}" x="${x + (right ? -10 : 10)}" y="${y}" text-anchor="${right ? 'end' : 'start'}">${text}</text>`;
    const draw = () => {
      const g = geo(); if (!g.W) return; let s = '';
      for (let i = 0; i <= 4; i++) { const y = YMAX * i / 4;
        s += `<line class="grid" x1="${g.l}" x2="${g.W - g.r}" y1="${g.py(y)}" y2="${g.py(y)}"/><text class="tick" x="${g.l - 6}" y="${g.py(y) + 4}" text-anchor="end">${pct(y)}</text>`; }
      for (let i = 0; i <= 4; i += g.W < 420 ? 2 : 1) { const x = XMAX * i / 4;
        s += `<text class="tick" x="${g.px(x)}" y="${g.H - 9}" text-anchor="${i === 0 ? 'start' : i === 4 ? 'end' : 'middle'}">${pre}${pct(x)}</text>`; }
      const mine = pts.map((y, i) => (y === null ? null : [g.px(i / (N - 1) * XMAX), g.py(y)])).filter(Boolean);
      if (shown) {
        const n = Math.round(100 * prog), tp = [];
        for (let i = 0; i <= n; i++) { const x = XMAX * i / 100; tp.push([g.px(x), g.py(f(x))]); }
        const area = mine.filter(p => p[0] <= g.px(XMAX * prog) + 0.5).concat(tp.slice().reverse());
        if (area.length > 2) s += `<polygon class="gap" points="${area.map(p => p.join(',')).join(' ')}"/>`;
        s += `<polyline class="truth" points="${tp.map(p => p.join(',')).join(' ')}"/>`;
      }
      if (mine.length > 1) s += `<polyline class="mine${shown ? ' is-dim' : ''}" points="${mine.map(p => p.join(',')).join(' ')}"/>`;
      if (!shown && !mine.length) s += `<text class="tick" x="${(g.l + g.W) / 2}" y="${g.py(YMAX / 2)}" text-anchor="middle">按住，从左往右画</text>`;
      if (shown && prog === 1) {
        const x = hx ?? (MARK || null);
        if (x !== null) {
          const px = g.px(x), yt = f(x), ym = at(x), right = px > g.W * 0.6;
          if (hx !== null) s += `<line class="grid" x1="${px}" x2="${px}" y1="${g.t}" y2="${g.H - g.b}"/>`;
          s += `<circle class="dot-truth" cx="${px}" cy="${g.py(yt)}" r="6"/><circle class="dot-mine" cx="${px}" cy="${g.py(ym)}" r="6"/>`;
          s += label(px, g.t + 14, 'lab-truth', `${pre}${pct(x)}：真实 ${pct(yt)}`, right) + label(px, g.t + 32, 'lab-mine', `你画的 ${pct(ym)}`, right);
        }
      }
      svg.innerHTML = s;
    };
    onSize(figEl, draw);
    const mark = e => {
      const g = geo(), r = svg.getBoundingClientRect(), x = g.ix(e.clientX - r.left), y = g.iy(e.clientY - r.top);
      const i = Math.round(x / XMAX * (N - 1)); if (i < 0 || i >= N) return;
      pts[i] = Math.max(0, Math.min(YMAX, y)); err.textContent = ''; draw();
    };
    figEl.addEventListener('pointerdown', e => { if (shown) return; drawing = true; figEl.setPointerCapture(e.pointerId); mark(e); });
    figEl.addEventListener('pointermove', e => {
      if (drawing) { mark(e); return; }
      if (shown && prog === 1) { const r = svg.getBoundingClientRect(); hx = Math.max(0, Math.min(XMAX, geo().ix(e.clientX - r.left))); draw(); }
    });
    figEl.addEventListener('pointerleave', () => { if (hx !== null) { hx = null; draw(); } });
    const stop = () => { drawing = false; };
    figEl.addEventListener('pointerup', stop); figEl.addEventListener('pointercancel', stop);
    // 不想画的读者可以直接看：只画真实曲线，不做对比
    box.querySelector('.yt-draw-skip')?.addEventListener('click', () => {
      pts = Array(N).fill(null); shown = true; err.textContent = ''; draw();
      box.querySelector('.yt-draw-verdict').textContent = ''; ans.classList.add('show');
    });
    box.querySelector('.yt-draw-go').addEventListener('click', () => {
      if (shown) return;
      if (pts.filter(v => v !== null).length < N * 0.6) { err.textContent = '再画长一点，至少画过图的一大半；不想画可以点「不画了，直接看」'; return; }
      let last = null; pts = pts.map(v => (v === null ? last : (last = v)));
      const first = pts.find(v => v !== null); pts = pts.map(v => (v === null ? first : v));
      shown = true; figEl.classList.add('is-shown');
      tween(1100, k => { prog = k; draw(); }, () => { prog = 1; draw(); });
      if (MARK) {
        const ym = at(MARK), yt = f(MARK);
        box.querySelector('.yt-draw-verdict').textContent = Math.abs(ym - yt) <= yt * 0.15
          ? `在${pre}${pct(MARK)}的地方，你画的是 ${pct(ym)}，真实是 ${pct(yt)}，画得很准。`
          : `在${pre}${pct(MARK)}的地方，你画的是 ${pct(ym)}，真实是 ${pct(yt)}，${ym < yt ? '你低估了' : '你高估了'}。涂色的部分就是差距，在图上左右移动可以逐点对照。`;
      }
      ans.classList.add('show');
    });
    box.querySelector('.yt-draw-reset').addEventListener('click', () => {
      pts = Array(N).fill(null); shown = false; prog = 1; hx = null; err.textContent = ''; figEl.classList.remove('is-shown');
      box.querySelector('.yt-draw-verdict').textContent = ''; ans.classList.remove('show'); draw();
    });
  }

  /* ── 图：通用交互图，kind 对应下面 VIZ 里登记的一种 ── */
  const slider = (name, label, min, max, step) => {
    const d = (String(step).split('.')[1] || '').length;
    const row = document.createElement('label'); row.className = 'yt-viz-knob';
    row.innerHTML = `<span>${label}</span><input type="range" min="${min}" max="${max}" step="${step}"><b></b>`;
    const input = row.querySelector('input'), out = row.querySelector('b');
    const sync = () => { input.value = state[name]; out.textContent = (+state[name]).toFixed(d); };
    input.addEventListener('input', () => set(name, +input.value));
    watch(sync);
    return row;
  };
  const readout = items => {
    const el = document.createElement('div'); el.className = 'yt-viz-readout';
    el.innerHTML = items.map(t => `<div>${t}<b></b></div>`).join('');
    return [el, $$('b', el)];
  };
  const VIZ = {
    // 前景理论价值函数：拖 λ、α，看「亏 100」镜像到右边落在哪
    'value-fn'(box, p) {
      const L = p.lam || 'lam', A = p.al || 'al', loss = +p.loss || 100;
      if (!(L in state)) state[L] = 2.25;
      if (!(A in state)) state[A] = 0.88;
      const [ro, [oG, oR]] = readout([`亏 ${loss} 块的痛，要赚`, '亏 1 块要赚']);
      const fig = document.createElement('div'); fig.className = 'yt-viz-fig is-tall';
      fig.innerHTML = '<svg role="img" aria-label="前景理论的感受曲线"></svg>';
      box.append(ro, fig, slider(L, '损失权重 λ', 1, 4, 0.05), slider(A, '递减系数 α', 0.6, 1, 0.01));
      const svg = fig.querySelector('svg');
      const draw = () => {
        const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
        const lam = state[L], al = state[A], v = x => (x >= 0 ? Math.pow(x, al) : -lam * Math.pow(-x, al));
        const vA = v(-loss), G = Math.pow(-vA, 1 / al);
        const xmin = -loss * 1.6, xmax = Math.max(loss * 4.2, G * 1.18);
        const ymax = Math.max(-v(xmin), v(xmax)) * 1.08;
        const l = W < 480 ? 10 : 20, r = 12, t = 12, b = 12;
        const X = x => l + (x - xmin) / (xmax - xmin) * (W - l - r), Y = y => t + (1 - (y + ymax) / (2 * ymax)) * (H - t - b);
        let s = `<line class="axis" x1="${l}" x2="${W - r}" y1="${Y(0)}" y2="${Y(0)}"/><line class="axis" x1="${X(0)}" x2="${X(0)}" y1="${t}" y2="${H - b}"/>`;
        s += `<text class="tick" x="${W - r}" y="${Y(0) - 6}" text-anchor="end">赚 →</text><text class="tick" x="${l}" y="${Y(0) - 6}">← 亏</text>`;
        const e0 = Math.max(xmin, -ymax), e1 = Math.min(xmax, ymax);
        s += `<line class="even" x1="${X(e0)}" y1="${Y(e0)}" x2="${X(e1)}" y2="${Y(e1)}"/>`;
        let d = ''; for (let i = 0; i <= 160; i++) { const x = xmin + (xmax - xmin) * i / 160; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ',' + Y(v(x)).toFixed(1); }
        s += `<path class="curve" d="${d}"/>`;
        s += `<polyline class="loss" points="${X(-loss)},${Y(0)} ${X(-loss)},${Y(vA)} ${X(0)},${Y(vA)}"/>`;
        s += `<polyline class="gain" points="${X(0)},${Y(-vA)} ${X(G)},${Y(-vA)} ${X(G)},${Y(0)}"/>`;
        s += `<circle class="dot-loss" cx="${X(-loss)}" cy="${Y(vA)}" r="6"/><text class="lab-you" x="${X(-loss) + 10}" y="${Y(vA) + 18}">亏 ${loss}：痛 ${num(vA, 1)}</text>`;
        s += `<circle class="dot-truth" cx="${X(G)}" cy="${Y(-vA)}" r="6"/><text class="lab-truth" x="${X(G) - 8}" y="${Y(-vA) - 12}" text-anchor="end">同样的感受：赚 ${Math.round(G)}</text>`;
        s += `<text class="lab-truth" x="${X(G)}" y="${Y(0) + 18}" text-anchor="middle">${Math.round(G)}</text><text class="tick" x="${X(-loss)}" y="${Y(0) + 16}" text-anchor="middle">−${loss}</text>`;
        svg.innerHTML = s;
        oG.textContent = Math.round(G) + ' 块'; oR.textContent = (G / loss).toFixed(1) + ' 块';
      };
      onSize(fig, draw); watch(draw);
    },

    // 一年模拟：同一条走势按不同频率去看，红绿点是每次看到的涨跌，下面是累计感受
    'year-sim'(box, p) {
      const L = p.lam || 'lam'; if (!(L in state)) state[L] = 2.25;
      const MU = +p.mu || 0.08, SG = +p.sigma || 0.16, base = +p.base || 10000;
      const DAYS = 252, mu = MU / DAYS, sg = SG / Math.sqrt(DAYS);
      const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      const walk = seed => { const r = rng(seed), P = [base];
        for (let i = 1; i <= DAYS; i++) { const u = Math.max(1e-12, r()), w = r(); P.push(P[i - 1] * (1 + mu + sg * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w))); }
        return P; };
      // 固定种子：取第一条全年收益落在 7%~12% 的走势，每个读者第一次看到的都是同一条，正文才对得上
      let seed = 1; for (let s = 1; s < 500; s++) { const P = walk(s), ret = P[DAYS] / base - 1; if (ret > 0.07 && ret < 0.12) { seed = s; break; } }
      let P = walk(seed), step = 1, day = DAYS, playing = false;
      const F = [['每天', 1], ['每周', 5], ['每月', 21], ['每季', 63], ['每年', 252]];
      const seg = document.createElement('div'); seg.className = 'yt-viz-seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', '多久看一次');
      seg.innerHTML = F.map(([n, s], i) => `<button type="button" data-s="${s}" class="${i ? '' : 'on'}" aria-pressed="${!i}">${n}</button>`).join('');
      const [ro, [oN, oL, oP, oF]] = readout(['看了', '其中看到亏', '账户实际', '累计感受']);
      const f1 = document.createElement('div'); f1.className = 'yt-viz-fig'; f1.innerHTML = '<svg role="img" aria-label="一年的账户走势和每次查看"></svg>';
      const f2 = document.createElement('div'); f2.className = 'yt-viz-fig is-short'; f2.innerHTML = '<svg role="img" aria-label="一路累计的感受"></svg>';
      const btns = document.createElement('div'); btns.className = 'yt-viz-btns';
      btns.innerHTML = '<button type="button" class="is-go">播放这一年</button><button type="button">换一条走势</button>';
      const note = document.createElement('p'); note.className = 'yt-viz-note';
      box.append(seg, ro, f1, f2, btns, note);
      const s1 = f1.querySelector('svg'), s2 = f2.querySelector('svg');
      const checks = () => { const out = []; let prev = 0, f = 0;
        for (let t = step; t <= DAYS; t += step) { const d = P[t] - P[prev]; f += d >= 0 ? d : state[L] * d; out.push({ t, d, f }); prev = t; }
        return out; };
      const draw = () => {
        const W = s1.clientWidth, H1 = s1.clientHeight, H2 = s2.clientHeight; if (!W) return;
        const C = checks(), seen = C.filter(c => c.t <= day), lo = Math.min(...P), hi = Math.max(...P);
        const l = W < 480 ? 40 : 52, r = 10, t = 10, b = 20;
        const X = i => l + i / DAYS * (W - l - r), Y = v => t + (1 - (v - lo) / (hi - lo)) * (H1 - t - b);
        let s = `<line class="grid" x1="${l}" x2="${W - r}" y1="${Y(base)}" y2="${Y(base)}"/><text class="tick" x="${l - 6}" y="${Y(base) + 4}" text-anchor="end">本金</text>`;
        let d = ''; for (let i = 0; i <= day; i++) d += (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(P[i]).toFixed(1);
        s += `<path class="price" d="${d}"/>`;
        const rad = step === 1 ? 2.2 : step <= 5 ? 3.2 : 5;
        for (const c of seen) s += `<circle class="${c.d >= 0 ? 'dot-up' : 'dot-down'}" cx="${X(c.t)}" cy="${Y(P[c.t])}" r="${rad}"/>`;
        s += `<text class="tick" x="${l}" y="${H1 - 3}">1 月</text><text class="tick" x="${W - r}" y="${H1 - 3}" text-anchor="end">12 月</text>`;
        s1.innerHTML = s;
        const fs = C.map(c => c.f), fmin = Math.min(0, ...fs), fmax = Math.max(0, ...fs), span = (fmax - fmin) || 1;
        const Y2 = v => 8 + (1 - (v - fmin) / span) * (H2 - 16);
        let q = `M${X(0)},${Y2(0)}`, cur = 0; for (const c of seen) { q += `L${X(c.t)},${Y2(cur)}L${X(c.t)},${Y2(c.f)}`; cur = c.f; }
        const endF = seen.length ? seen[seen.length - 1].f : 0;
        s2.innerHTML = `<line class="axis" x1="${l}" x2="${W - r}" y1="${Y2(0)}" y2="${Y2(0)}"/><text class="tick" x="${l - 6}" y="${Y2(0) + 4}" text-anchor="end">感受 0</text>` +
          `<path class="${endF < 0 ? 'feel-down' : 'feel-up'}" d="${q}"/>`;
        const pr = P[day] - base;
        oN.textContent = seen.length + ' 次'; oL.textContent = seen.filter(c => c.d < 0).length + ' 次';
        oP.textContent = signed(Math.round(pr)); oP.className = pr < 0 ? 'is-neg' : 'is-pos';
        oF.textContent = signed(Math.round(endF)); oF.className = endF < 0 ? 'is-neg' : 'is-pos';
        note.textContent = `一条模拟走势：年化 ${pct(MU)}、波动 ${pct(SG)}、本金 ${num(base)}，不是预测。感受按 λ = ${state[L].toFixed(2)} 计，跟上面拖的数字联动。`;
      };
      onSize(f1, draw); watch(draw);
      seg.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        step = +b.dataset.s; day = DAYS;
        for (const x of seg.children) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }
        draw();
      });
      const [play, again] = btns.children;
      play.addEventListener('click', () => { if (playing) return; playing = true; tween(3200, k => { day = Math.round(DAYS * k); draw(); }, () => { playing = false; day = DAYS; draw(); }); });
      again.addEventListener('click', () => { if (playing) return; seed = Math.floor(Math.random() * 1e6); P = walk(seed); day = DAYS; draw(); });
    },
  };
  for (const box of $$('.yt-viz')) {
    const make = VIZ[box.dataset.kind]; if (!make) continue;
    let p = {}; try { p = JSON.parse(box.dataset.p || '{}'); } catch (e) { p = {}; }
    const live = box.querySelector('.yt-viz-live');
    make(live, p);
    live.hidden = false; box.classList.add('is-live');
  }

  /* ── 夜末三问：自评后按 1、3、7、14 天排下次复习（Leitner 盒子），只存在读者自己的浏览器里 ── */
  const GAP = [1, 3, 7, 14];
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = ymd(new Date());
  const later = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
  const say = s => { if (s <= today) return '今天'; const [, m, d] = s.split('-'); return `${+m} 月 ${+d} 日`; };
  for (const quiz of $$('.yt-quiz')) {
    const list = quiz.querySelector('.yt-quiz-list'), score = quiz.querySelector('.yt-quiz-score');
    const cards = $$('.yt-card', list);
    const KEY = 'yetan-quiz:' + quiz.dataset.key;
    const res = local.get(KEY) || {};
    // 旧版只存了 'ok' / 'no'
    for (const k of Object.keys(res)) if (typeof res[k] === 'string') res[k] = { box: 0, from: -1, last: res[k], at: '', due: res[k] === 'ok' ? later(1) : today };
    score.innerHTML = '<svg viewBox="0 0 44 44" aria-hidden="true"><circle class="ring-bg" cx="22" cy="22" r="18"/><circle class="ring" cx="22" cy="22" r="18" transform="rotate(-90 22 22)"/></svg><span></span>';
    const ring = score.querySelector('.ring'), text = score.querySelector('span');
    const tell = () => {
      const v = Object.values(res), ok = v.filter(x => x.last === 'ok').length;
      ring.setAttribute('stroke-dasharray', `${(ok / cards.length * 113.1).toFixed(1)} 200`);
      ring.style.opacity = ok ? 1 : 0;
      if (!v.length) { text.textContent = '还没答。自评之后，每题会排好下次复习的日子。'; return; }
      const next = v.map(x => x.due).sort()[0];
      text.textContent = `${cards.length} 题里记得 ${ok} 题。最近一次复习：${say(next)}。到时候回来，没想起来的排在最前面。`;
    };
    cards.forEach((c, i) => {
      c.dataset.i = i;
      const due = document.createElement('span'); due.className = 'yt-card-due';
      c.querySelector('summary').append(due);
      const row = document.createElement('div'); row.className = 'yt-card-row';
      row.innerHTML = '<button type="button" data-r="ok">答对了</button><button type="button" data-r="no">没想起来</button>';
      c.querySelector('.yt-card-a').append(row);
      const paint = () => {
        const r = res[i];
        for (const x of row.children) x.classList.toggle('on', !!r && r.at === today && x.dataset.r === r.last);
        due.textContent = !r ? '' : r.due <= today ? '今天该复习' : `下次复习 ${say(r.due)}`;
        due.classList.toggle('is-due', !!r && r.due <= today);
      };
      row.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        // 同一天改主意，按当天第一次自评前的盒子重算，不会越点越往后推
        const prev = res[i], from = prev ? (prev.at === today ? prev.from : prev.box) : -1;
        // 记得：至少隔 3 天，之后 7、14 天；没想起来：明天再来
        const box = b.dataset.r === 'ok' ? Math.min(GAP.length - 1, Math.max(1, from + 1)) : 0;
        res[i] = { box, from, last: b.dataset.r, at: today, due: later(GAP[box]) };
        local.set(KEY, res); paint(); tell();
      });
      paint();
    });
    // 到期且没想起来的最前，其次到期的，再是没答过的，最后是还没到期的
    const rank = c => { const r = res[c.dataset.i]; return !r ? 1 : r.due <= today ? (r.last === 'no' ? -1 : 0) : 2; };
    cards.slice().sort((a, b) => rank(a) - rank(b) || a.dataset.i - b.dataset.i).forEach(c => list.append(c));
    tell();
  }

  for (const f of subs) f();
})();
