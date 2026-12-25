/*
 * "Measure growth": estimate time and space complexity by running the code on bigger and bigger inputs.
 *
 * It takes one test case, builds inputs of growing size from it (longer lists / strings, bigger grids,
 * or a bigger number), and asks the tracer (Visualizer.trace in count-only mode) how many steps ran,
 * how deep the call stack got and how much extra data the variables held. Then it checks which curve
 * fits best: 1, log n, n, n log n, n², n³ or 2ⁿ. It is an estimate from real runs, not a proof.
 *
 * Used from index.html: Growth.mount(container, opts)
 */
(function () {
  'use strict';

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TIME_BUDGET_MS = 25000;

  // ---------------------------------------------------------------------------
  // Building bigger inputs from one example
  // ---------------------------------------------------------------------------
  let seed = 12345;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const rint = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const isNumArr = (a) => Array.isArray(a) && a.every((x) => typeof x === 'number');
  const isStrArr = (a) => Array.isArray(a) && a.length > 0 && a.every((x) => typeof x === 'string');
  const isGrid = (a) => Array.isArray(a) && a.length > 0 && a.every((r) => isNumArr(r) || isStrArr(r));
  const sortedAsc = (a) => a.every((x, i) => i === 0 || a[i - 1] <= x);

  // How "big" an argument is, to find the one that drives the work
  function sizeOf(a) {
    if (typeof a === 'string') return a.length;
    if (isGrid(a)) return a.length * a[0].length;
    if (Array.isArray(a)) return a.length;
    return 0;
  }

  // a sorted array that was rotated once, e.g. [4,5,6,7,0,1,2]
  const rotation = (a) => { let drops = 0, at = -1; for (let i = 1; i < a.length; i++) if (a[i] < a[i - 1]) { drops++; at = i; } return drops === 1 && a[a.length - 1] <= a[0] ? at : -1; };
  function numArray(base, n, variant) {
    if (!base.length) base = [0, 1, 2, 3];
    const lo = Math.min(...base), hi = Math.max(...base);
    const binary = base.every((x) => x === 0 || x === 1);
    const distinct = new Set(base).size === base.length;
    const rot = rotation(base);
    const f = n / base.length;
    // stretch the value range with the size, keeping the share of negative and positive values
    const rlo = lo < 0 ? Math.floor(lo * f) : lo, rhi = hi > 0 ? Math.ceil(hi * f) : hi;
    const rand = () => (rhi > rlo ? rint(rlo, rhi) : rint(0, n));
    if (variant === 'mirror') { const half = Array.from({ length: Math.ceil(n / 2) }, rand); return half.concat(half.slice(0, Math.floor(n / 2)).reverse()); }
    if (variant === 'repeat') { const out = []; for (let i = 0; i < n; i++) out.push(base[i % base.length]); return sortedAsc(base) ? out.sort((x, y) => x - y) : out; }
    if ((sortedAsc(base) || rot > 0) && base.length > 1) {
      // keep it sorted (and distinct if the example was), then rotate it the same way as the example
      const out = [lo]; for (let i = 1; i < n; i++) out.push(out[i - 1] + (distinct ? rint(1, 2) : rint(0, 2)));
      if (rot > 0) { const k = Math.round((rot / base.length) * n); return out.slice(k).concat(out.slice(0, k)); }
      return out;
    }
    if (binary) return Array.from({ length: n }, () => rint(0, 1));
    return Array.from({ length: n }, rand);
  }
  function strOf(base, n, variant) {
    if (!base.length) base = 'ab';
    if (variant === 'repeat') { let s = ''; while (s.length < n) s += base; return s.slice(0, n); }
    const chars = [...new Set(base)];
    // only brackets (e.g. valid parentheses): deeply nested input, "(([{…}]))"
    if (variant === 'mirror' && chars.every((c) => '()[]{}'.includes(c))) { const op = chars.filter((c) => '([{'.includes(c)); const pair = { '(': ')', '[': ']', '{': '}' }; let o = ''; for (let i = 0; i < Math.floor(n / 2); i++) o += (op.length ? op : ['('])[rint(0, Math.max(0, op.length - 1))]; return o + [...o].reverse().map((c) => pair[c]).join(''); }
    if (variant === 'mirror') { let h = ''; for (let i = 0; i < Math.ceil(n / 2); i++) h += chars[rint(0, chars.length - 1)]; return h + [...h.slice(0, Math.floor(n / 2))].reverse().join(''); }
    let s = ''; for (let i = 0; i < n; i++) s += chars[rint(0, chars.length - 1)]; return s;
  }
  function strArray(base, n, variant) {
    if (variant === 'repeat') return Array.from({ length: n }, (_, i) => base[i % base.length]);
    const pool = base.join('');
    return Array.from({ length: n }, (_, i) => strOf(pool, base[i % base.length].length || 1, 'random'));
  }
  function grid(base, cells, variant) {
    const side = Math.max(1, Math.round(Math.sqrt(cells)));
    const flat = base.flat();
    return Array.from({ length: side }, (_, r) => Array.from({ length: side }, (_, c) =>
      variant === 'repeat' ? flat[(r * side + c) % flat.length] : flat[rint(0, flat.length - 1)]));
  }

  // Returns a function (n, variant) -> args, or null when we cannot scale this input
  function planScaling(args) {
    let idx = -1, best = 0;
    args.forEach((a, i) => { const s = sizeOf(a); if (s > best) { best = s; idx = i; } });
    if (idx >= 0) {
      const a = args[idx];
      const maker = (x) => (typeof x === 'string' ? (n, v) => strOf(x, n, v) : isGrid(x) ? (n, v) => grid(x, n, v) : isStrArr(x) ? (n, v) => strArray(x, n, v) : isNumArr(x) && x.length ? (n, v) => numArray(x, n, v) : null);
      if (!maker(a)) return null;
      const kindOf = (x) => (isGrid(x) ? 'grid' : typeof x === 'string' ? 'string' : 'list');
      // every list/string of the same kind grows with it (in proportion), e.g. both strings of an anagram check
      const grows = args.map((x, i) => (i === idx || (sizeOf(x) > 0 && kindOf(x) === kindOf(a) && maker(x)) ? maker(x) : null));
      // a whole number equal to a list's length (or length - 1) is probably that length: keep it in step
      const tied = args.map((x, i) => {
        if (!Number.isInteger(x) || grows[i]) return null;
        for (let j = 0; j < args.length; j++) if (grows[j] && sizeOf(args[j]) > 1 && !isGrid(args[j])) { const L = sizeOf(args[j]); if (x === L) return { j, d: 0 }; if (x === L - 1) return { j, d: -1 }; }
        return null;
      });
      return {
        kind: kindOf(a), index: idx, grew: grows.map((g, i) => (g || tied[i] ? i + 1 : 0)).filter(Boolean),
        make: (n, v) => {
          const out = args.map((x, i) => (grows[i] ? grows[i](Math.max(1, Math.round((n * sizeOf(x)) / best)), v) : x));
          tied.forEach((t, i) => { if (t) out[i] = sizeOf(out[t.j]) + t.d; });
          return out;
        },
      };
    }
    // no list or string: grow the first whole number instead (e.g. fib(n), countDigit(num))
    const ni = args.findIndex((x) => Number.isInteger(x) && x >= 0);
    if (ni < 0) return null;
    return { kind: 'number', index: ni, grew: [ni + 1], make: (n) => args.map((x, i) => (i === ni ? n : x)) };
  }

  function sizesFor(kind) {
    if (kind === 'number') return [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14, 16, 20, 24, 32, 64, 128, 256, 1024, 4096, 16384, 65536, 262144, 1048576, 2 ** 24, 2 ** 32, 2 ** 40, 2 ** 48];
    if (kind === 'grid') return [4, 9, 16, 36, 64, 144, 256, 576, 1024, 2304, 4096];
    return [4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096];
  }

  // ---------------------------------------------------------------------------
  // Curve fitting
  // ---------------------------------------------------------------------------
  const lg = (n) => Math.log2(Math.max(n, 2));
  const CLASSES = [
    { id: '1', label: 'O(1)', f: () => 1 },
    { id: 'log', label: 'O(log n)', f: (n) => lg(n) },
    { id: 'n', label: 'O(n)', f: (n) => n },
    { id: 'nlogn', label: 'O(n log n)', f: (n) => n * lg(n) },
    { id: 'n2', label: 'O(n²)', f: (n) => n * n },
    { id: 'n3', label: 'O(n³)', f: (n) => n * n * n },
    { id: 'exp', label: 'O(2ⁿ)', f: (n) => Math.pow(2, n) },
  ];
  // For each candidate f, value/f(n) should be roughly constant. Pick the one that is flattest
  // (lowest spread of log(value / f(n))), looking at the larger sizes where the shape shows.
  function fit(points) {
    const pts = points.filter((p) => p.v > 0);
    if (pts.length < 3) return null;
    const use = pts.slice(-Math.max(4, Math.ceil(pts.length * 0.6)));
    const allSame = use.every((p) => Math.abs(p.v - use[0].v) <= Math.max(2, use[0].v * 0.05));
    if (allSame) return { cls: CLASSES[0], spread: 0, scale: use[0].v };
    let best = null;
    for (const c of CLASSES) {
      if (c.id === 'exp' && use[use.length - 1].n > 64) continue;
      const r = use.map((p) => Math.log(p.v / c.f(p.n)));
      const mean = r.reduce((a, b) => a + b, 0) / r.length;
      // spread plus a penalty for a trend left over (the curve grows too fast or too slow)
      const xs = use.map((p) => Math.log(p.n)), mx = xs.reduce((a, b) => a + b, 0) / xs.length;
      let num = 0, den = 0; xs.forEach((x, i) => { num += (x - mx) * (r[i] - mean); den += (x - mx) ** 2; });
      const trend = den ? Math.abs(num / den) : 0;
      const spread = Math.sqrt(r.reduce((a, b) => a + (b - mean) ** 2, 0) / r.length) + trend;
      if (!best || spread < best.spread) best = { cls: c, spread, scale: Math.exp(mean) };
    }
    return best;
  }
  // "O(n)", "O(n log n)", "O(log x)" … from the file's Complexity line -> class id (only simple forms)
  function statedClass(text) {
    if (!text) return null;
    const t = text.replace(/\s+/g, '').replace(/·/g, '*').replace(/²/g, '^2').replace(/³/g, '^3');
    if (!/^O\([^()]*(\([^()]*\))?[^()]*\)$/.test(t)) return null;
    let inner = t.slice(2, -1);
    if (inner === 'd') return 'log'; // d = digits of the number = log n
    inner = inner.replace(/log\(?([a-zA-Z])\)?/g, 'logn').replace(/\b[a-zA-Z]\b/g, 'n').replace(/^max\(n,n\)$/, 'n').replace(/^n\+n$/, 'n');
    const map = { '1': '1', 'logn': 'log', 'n': 'n', 'nlogn': 'nlogn', 'n^2': 'n2', 'n^3': 'n3', '2^n': 'exp' };
    return map[inner] || null;
  }

  // ---------------------------------------------------------------------------
  // Chart (plain SVG)
  // ---------------------------------------------------------------------------
  function chart(points, f, label, color) {
    const W = 300, H = 150, P = 30;
    const pts = points.filter((p) => p.v >= 0);
    if (pts.length < 2) return '';
    const xmax = Math.max(...pts.map((p) => p.n)), ymax = Math.max(...pts.map((p) => p.v), 1);
    const X = (n) => P + (n / xmax) * (W - P - 8), Y = (v) => H - P + 8 - (v / ymax) * (H - P - 4);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + X(p.n).toFixed(1) + ',' + Y(p.v).toFixed(1)).join(' ');
    let curve = '';
    if (f) { const steps = 40; curve = Array.from({ length: steps + 1 }, (_, i) => { const n = Math.max(pts[0].n, (xmax * i) / steps); const v = Math.min(f.scale * f.cls.f(n), ymax * 1.4); return (i ? 'L' : 'M') + X(n).toFixed(1) + ',' + Y(v).toFixed(1); }).join(' '); }
    return `<svg class="gr-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
      <line x1="${P}" y1="${H - P + 8}" x2="${W - 4}" y2="${H - P + 8}" class="ax"/><line x1="${P}" y1="6" x2="${P}" y2="${H - P + 8}" class="ax"/>
      <text x="${W - 6}" y="${H - 6}" text-anchor="end" class="tx">n = ${xmax}</text><text x="${P - 4}" y="12" text-anchor="end" class="tx">${ymax >= 1000 ? Math.round(ymax / 1000) + 'k' : ymax}</text>
      <text x="${P + 2}" y="${H - 6}" class="tx">${esc(label)}</text>
      ${curve ? `<path d="${curve}" class="fitc" />` : ''}
      <path d="${line}" class="meas" style="stroke:${color}"/>
      ${pts.map((p) => `<circle cx="${X(p.n).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="2.6" style="fill:${color}"><title>n = ${p.n}: ${p.v}</title></circle>`).join('')}
    </svg>`;
  }

  // ---------------------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------------------
  function mount(container, opts) {
    container.innerHTML = `<div class="gr">
      <div class="gr-bar"><button class="btn small gr-go">📈 Measure growth</button><label class="gr-case">grow <select class="gr-sel"></select></label>
        <span class="gr-hint">Runs the code on bigger and bigger inputs and checks how the work grows. An estimate from real runs, to compare with the line above.</span></div>
      <div class="gr-out"></div></div>`;
    const out = container.querySelector('.gr-out'), btn = container.querySelector('.gr-go');
    let busy = false;
    const sel = container.querySelector('.gr-sel');
    const fillCases = () => { const c = opts.cases(); const prev = sel.value; sel.innerHTML = c.map((x, i) => `<option value="${i}">${esc(x)}</option>`).join('') || '<option value="">(no test cases)</option>'; if ([...sel.options].some((o) => o.value === prev)) sel.value = prev; };
    sel.onfocus = fillCases; fillCases();
    btn.onclick = async () => {
      if (busy) return;
      fillCases();
      const ctx = opts.get(+sel.value || 0);
      if (ctx.design) { out.innerHTML = '<div class="gr-note">This is a design problem (a class with several methods), so there is no single input to grow. Check each method by reading the code instead.</div>'; return; }
      if (!ctx.fn && !ctx.setup) { out.innerHTML = '<div class="gr-note">No function found to call.</div>'; return; }
      const args = ctx.args;
      if (!args) { out.innerHTML = '<div class="gr-note">Add a test case first (Test cases tab): the measurement grows that input.</div>'; return; }
      const plan = planScaling(args);
      if (!plan) { out.innerHTML = '<div class="gr-note">Could not find a list, string, grid or whole number in the first test case to make bigger.</div>'; return; }
      busy = true; btn.disabled = true;
      const variants = plan.kind === 'number' ? ['one'] : plan.kind === 'grid' ? ['random', 'repeat'] : ['random', 'repeat', 'mirror'];
      const time = [], space = [];
      const t0 = performance.now();
      let stopped = '';
      seed = 12345;
      for (const n of sizesFor(plan.kind)) {
        btn.textContent = `Measuring… n = ${n}`;
        let worst = null, mem = 0;
        for (const v of variants) {
          const input = { fn: ctx.fn, args: plan.make(n, v), linked: ctx.linked, setup: ctx.setup, voidMethods: [], countOnly: true };
          const r = await Visualizer.trace(ctx.code, ctx.isPy, input);
          if (r.error && !r.truncated) { if (/RangeError|Maximum call stack|RecursionError/i.test(r.error)) stopped = 'the call stack got too deep at n = ' + n; else if (!worst) stopped = 'an error at n = ' + n + ': ' + r.error; continue; }
          if (r.truncated) { stopped = 'more than ' + (ctx.isPy ? '400,000' : '4,000,000') + ' steps at n = ' + n; continue; }
          if (!worst || r.count > worst.count) worst = r;
          mem = Math.max(mem, r.maxDepth || 0, r.peak || 0);
        }
        if (!worst) break;
        time.push({ n, v: worst.count });
        space.push({ n, v: mem });
        if (stopped || performance.now() - t0 > TIME_BUDGET_MS || worst.count > 1500000) { if (!stopped) stopped = 'the time budget'; break; }
      }
      busy = false; btn.disabled = false; btn.textContent = '📈 Measure again';
      const ft = fit(time), fs = fit(space);
      const st = statedClass(ctx.cx && ctx.cx.time), ss = statedClass(ctx.cx && ctx.cx.space);
      const verdict = (f, stated, statedText) => {
        if (!f) return '<span class="gr-sub">not enough points to tell</span>';
        let h = `<b class="gr-cls">${f.cls.label}</b>`;
        if (stated) h += stated === f.cls.id ? ' <span class="pass">✓ matches the line above</span>' : ` <span class="gr-diff">≠ the line above says ${esc(statedText)} (try another test case, or check the input)</span>`;
        return h;
      };
      const what = { list: 'n = length of the list', string: 'n = length of the string', grid: 'n = number of cells in the grid', number: 'n = the number passed in' }[plan.kind];
      out.innerHTML = `<div class="gr-res">
        <div class="gr-card"><div class="gr-t">⏱ Time looks like ${verdict(ft, st, ctx.cx && ctx.cx.time)}</div>${chart(time, ft, 'steps', '#7c8cff')}</div>
        <div class="gr-card"><div class="gr-t">💾 Extra space looks like ${verdict(fs, ss, ctx.cx && ctx.cx.space)}</div>${chart(space, fs, 'call depth / extra data', '#f59e0b')}</div>
      </div>
      <table class="gr-table"><thead><tr><th>n</th>${time.map((p) => `<th>${p.n}</th>`).join('')}</tr></thead><tbody>
        <tr><td>steps</td>${time.map((p) => `<td>${p.v.toLocaleString()}</td>`).join('')}</tr>
        <tr><td>space</td>${space.map((p) => `<td>${p.v.toLocaleString()}</td>`).join('')}</tr></tbody></table>
      <div class="gr-note">Grew argument${plan.grew.length > 1 ? 's' : ''} #${plan.grew.join(', #')} from test case ${ctx.caseNo} (${what})${stopped ? `, stopped at ${esc(stopped)}` : ''}. For each size, time uses the slowest and space the most memory-hungry of ${variants.length > 2 ? 'a random input, the example repeated, and a mirrored (palindrome) input' : variants.length > 1 ? 'a random input and the example repeated' : 'one run'}.
        Steps = lines that ran. Space = the deeper of the call stack and the size of new lists, strings, maps and sets the variables held (the input itself is not counted).
        This is an estimate: best and worst cases can differ (e.g. sorted input), small sizes blur the curves, and generated inputs may not meet every rule of the problem.</div>`;
    };
  }

  window.Growth = { mount, fit, statedClass, planScaling };
})();
