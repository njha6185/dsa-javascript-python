// Code completion for the question editor, on top of CodeMirror's show-hint add-on.
// While typing a name it suggests keywords, built-ins and names already in the code; after a dot
// (Math., heapq., nums.) it suggests members. The list narrows as you type: names that start with
// what was typed come first, then names that contain the letters in order (mx -> max).
// Ctrl + Space always opens it; suggestions while typing can be turned off (localStorage 'code-hints' = '0').
(function () {
  'use strict';
  const words = (s) => s.split(/\s+/).filter(Boolean);
  // lookup tables without Object.prototype, so names like constructor or toString find nothing
  const dict = (o) => Object.assign(Object.create(null), o);
  const IDENT = /^[A-Za-z_$][\w$]*$/;

  // ---------- JavaScript ----------
  const JS_KEYWORDS = words('break case catch class const continue default delete do else extends false finally for function if in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield async await');
  const JS_GLOBALS = words('Math Number String Array Object Map Set WeakMap WeakSet JSON console Symbol BigInt Boolean Date RegExp Promise Error TypeError RangeError Infinity NaN parseInt parseFloat isNaN isFinite structuredClone Int32Array Uint8Array Float64Array');
  const SKIP = new Set(['prototype', 'length', 'name', 'caller', 'arguments', 'constructor', '__proto__', '__defineGetter__', '__defineSetter__', '__lookupGetter__', '__lookupSetter__']);
  // the members a built-in really has, read from the browser (Math.max, Number.MAX_SAFE_INTEGER, ...)
  // old HTML string helpers and other legacy names nobody should be offered
  const LEGACY = new Set(words('anchor big blink bold fixed fontcolor fontsize italics link small strike sub sup substr trimLeft trimRight toGMTString'));
  // methods first (abs, max, min …), then constants (E, PI …), each alphabetical
  const byKind = (a, b) => (/^[A-Z0-9_]+$/.test(a) - /^[A-Z0-9_]+$/.test(b)) || a.localeCompare(b);
  const ownMembers = (obj) => { try { return Object.getOwnPropertyNames(obj).filter((n) => IDENT.test(n) && !SKIP.has(n) && !LEGACY.has(n)).sort(byKind); } catch (e) { return []; } };
  const JS_STATIC = dict({});
  JS_GLOBALS.forEach((g) => { const v = globalThis[g]; if (v && (typeof v === 'object' || typeof v === 'function')) { const m = ownMembers(v); if (m.length) JS_STATIC[g] = m; } });
  const JS_PROTO = dict({ Array: [...ownMembers(Array.prototype), 'length'], String: [...ownMembers(String.prototype), 'length'], Map: [...ownMembers(Map.prototype), 'size'], Set: [...ownMembers(Set.prototype), 'size'], Number: ownMembers(Number.prototype) });
  // what a name holds, from JSDoc (@param {number[]} nums) or from how it is created (= [], = new Map(), = '')
  function jsTypes(text) {
    const t = dict({});
    for (const m of text.matchAll(/@param\s*\{([^}]+)\}\s*\[?([A-Za-z_$][\w$]*)/g)) {
      const ty = m[1].trim();
      t[m[2]] = /\[\]$|^Array\b/.test(ty) ? 'Array' : /^string$/i.test(ty) ? 'String' : /^number$/i.test(ty) ? 'Number' : /^Map\b/.test(ty) ? 'Map' : /^Set\b/.test(ty) ? 'Set' : '';
    }
    for (const m of text.matchAll(/\b(?:let|const|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(\[|new\s+Array\b|Array\.(?:from|of)\b|new\s+Map\b|new\s+Set\b|['"`]|\d)/g)) {
      const v = m[2];
      t[m[1]] = v === '[' || /Array/.test(v) ? 'Array' : /Map/.test(v) ? 'Map' : /Set/.test(v) ? 'Set' : /\d/.test(v) ? 'Number' : 'String';
    }
    return t;
  }

  // ---------- Python ----------
  const PY_KEYWORDS = words('False None True and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield');
  const PY_BUILTINS = words('abs all any bin bool chr dict divmod enumerate filter float format frozenset getattr hasattr hash hex id input int isinstance iter len list map max min next object oct ord pow print range repr reversed round set setattr slice sorted str sum super tuple type zip self');
  const PY_MODULES = dict({
    math: words('ceil comb copysign e exp fabs factorial floor fsum gcd hypot inf isinf isnan isqrt lcm log log10 log2 nan perm pi pow prod sqrt trunc'),
    heapq: words('heapify heappop heappush heappushpop heapreplace merge nlargest nsmallest'),
    bisect: words('bisect bisect_left bisect_right insort insort_left insort_right'),
    collections: words('ChainMap Counter OrderedDict defaultdict deque namedtuple'),
    itertools: words('accumulate chain combinations combinations_with_replacement count cycle dropwhile groupby islice pairwise permutations product repeat starmap takewhile zip_longest'),
    functools: words('cache cmp_to_key lru_cache partial reduce total_ordering wraps'),
    string: words('ascii_letters ascii_lowercase ascii_uppercase digits punctuation whitespace'),
    sys: words('getrecursionlimit maxsize setrecursionlimit stdin stdout'),
    typing: words('Dict List Optional Set Tuple'),
  });
  const PY_PROTO = dict({
    list: words('append clear copy count extend index insert pop remove reverse sort'),
    str: words('capitalize count endswith find format index isalnum isalpha isdigit islower isspace isupper join lower lstrip partition replace rfind rsplit rstrip split startswith strip swapcase title upper zfill'),
    dict: words('clear copy fromkeys get items keys pop popitem setdefault update values'),
    set: words('add clear copy difference discard intersection issubset issuperset pop remove symmetric_difference union update'),
    deque: words('append appendleft clear count extend extendleft pop popleft rotate'),
    Counter: words('elements most_common subtract total update'),
  });
  function pyTypes(text) {
    const t = dict({});
    for (const m of text.matchAll(/\b([A-Za-z_]\w*)\s*:\s*(List|list|str|Dict|dict|Set|set|Deque|deque)\b/g)) t[m[1]] = m[2].toLowerCase();
    for (const m of text.matchAll(/^\s*([A-Za-z_]\w*)\s*=\s*(\[|\{\}|set\(|deque\(|(?:collections\.)?Counter\(|(?:collections\.)?defaultdict\(|dict\(|list\(|str\(|['"])/gm)) {
      const v = m[2];
      t[m[1]] = v === '[' || v === 'list(' ? 'list' : v === '{}' || v === 'dict(' || /defaultdict/.test(v) ? 'dict' : v === 'set(' ? 'set' : /deque/.test(v) ? 'deque' : /Counter/.test(v) ? 'Counter' : 'str';
    }
    return t;
  }

  // ---------- names already in the code (not in comments or strings) ----------
  function codeNames(cm, skipLine, skipCh) {
    const names = new Set(), members = new Map(); // member -> the names it was used on (node.next -> node)
    for (let l = 0, n = cm.lineCount(); l < n; l++) {
      const toks = cm.getLineTokens(l);
      toks.forEach((tk, i) => {
        if (!tk.type || /comment|string/.test(tk.type) || !IDENT.test(tk.string)) return;
        if (l === skipLine && tk.start <= skipCh && tk.end >= skipCh) return; // the word being typed
        const prev = toks.slice(0, i).reverse().find((p) => p.string.trim());
        if (prev && prev.string === '.') { const bi = toks.lastIndexOf(prev) - 1, base = bi >= 0 ? toks[bi].string : ''; if (!members.has(tk.string)) members.set(tk.string, new Set()); members.get(tk.string).add(base); }
        else if (/variable|def|property|builtin|type/.test(tk.type)) names.add(tk.string);
      });
    }
    return { names, members };
  }

  // ---------- ranking: prefix first, then letters in order ----------
  function rank(list, typed) {
    const low = typed.toLowerCase(), out = [], seen = new Set();
    list.forEach((it, order) => {
      if (seen.has(it.text)) return;
      const s = it.text, sl = s.toLowerCase();
      let score;
      if (!typed) score = 3;
      else if (s.startsWith(typed)) score = 0;
      else if (sl.startsWith(low)) score = 1;
      else { let j = 0; for (const c of sl) if (c === low[j]) j++; if (j < low.length) return; score = 2; }
      seen.add(s); out.push({ it, score, order });
    });
    out.sort((a, b) => a.score - b.score || a.order - b.order || a.it.text.localeCompare(b.it.text));
    return out.slice(0, 60).map((o) => o.it);
  }

  const item = (text, kind) => ({ text, kind, render(el) { el.innerHTML = ''; const n = document.createElement('span'); n.className = 'hint-name'; n.textContent = text; const k = document.createElement('span'); k.className = 'hint-kind'; k.textContent = kind; el.append(n, k); } });
  const items = (list, kind) => list.map((t) => item(t, kind));

  function hint(cm, opts) {
    const cur = cm.getCursor(), line = cm.getLine(cur.line), before = line.slice(0, cur.ch);
    const tok = cm.getTokenAt(cur);
    if (tok.type && /comment|string/.test(tok.type)) return null;
    const py = cm.getMode().name === 'python';
    const wordM = before.match(/[A-Za-z_$][\w$]*$/), typed = wordM ? wordM[0] : '';
    if (/\d/.test(typed[0] || '')) return null;
    const from = CodeMirror.Pos(cur.line, cur.ch - typed.length), to = CodeMirror.Pos(cur.line, cur.ch + ((line.slice(cur.ch).match(/^[\w$]*/) || [''])[0].length));
    const rest = before.slice(0, before.length - typed.length);
    const dot = rest.match(/(?:([A-Za-z_$][\w$]*)|([)\]'"]))\s*\.\s*$/);
    const text = cm.getValue(), { names, members } = codeNames(cm, cur.line, cur.ch);
    let list;
    if (dot) {
      if (/^\d+$/.test(dot[1] || '')) return null;
      const base = dot[1] || '';
      // members the code uses: on this same name when its type is known, else on any name (node.next, this.stack)
      const used = (sameOnly) => items([...members].filter(([, bs]) => !sameOnly || bs.has(base)).map(([m]) => m), 'in code');
      const fromCode = used(false);
      if (py) {
        if (PY_MODULES[base]) list = items(PY_MODULES[base], base);
        else if (base === 'self') list = fromCode;
        else { const ty = pyTypes(text)[base] || (dot[2] && /['"]/.test(dot[2]) ? 'str' : ''); list = ty ? [...used(true), ...items(PY_PROTO[ty], ty)] : [...fromCode, ...Object.entries(PY_PROTO).flatMap(([k, v]) => items(v, k))]; }
      } else if (JS_STATIC[base] && !(base in jsTypes(text))) list = items(JS_STATIC[base], base);
      else if (base === 'this') list = fromCode; // this.<field>: the fields the code uses
      else {
        // known type: its methods; unknown: members used in the code, then Array / String / Map / Set / Number methods
        const ty = jsTypes(text)[base] || (dot[2] && /['"]/.test(dot[2]) ? 'String' : '');
        list = ty ? [...used(true), ...items(JS_PROTO[ty], ty)] : [...fromCode, ...Object.entries(JS_PROTO).flatMap(([k, v]) => items(v, k))];
      }
    } else {
      if (!typed && !opts.manual) return null;
      const own = items([...names], 'in code');
      list = py ? [...own, ...items(PY_KEYWORDS, 'keyword'), ...items(PY_BUILTINS, 'built-in'), ...items(Object.keys(PY_MODULES), 'module')]
        : [...own, ...items(JS_KEYWORDS, 'keyword'), ...items(JS_GLOBALS, 'global')];
    }
    const ranked = rank(list, typed);
    // nothing to offer, or the only suggestion is exactly what is already typed
    if (!ranked.length || (ranked.length === 1 && ranked[0].text === typed && !opts.manual)) return null;
    return { list: ranked, from, to };
  }

  const enabled = () => { try { return localStorage.getItem('code-hints') !== '0'; } catch (e) { return true; } };
  const show = (cm, manual) => cm.showHint({ hint: (c) => hint(c, { manual }), completeSingle: false, closeCharacters: /[\s()\[\]{};:>,=+\-*\/%&|^!?<'"`]/ });

  window.Complete = {
    enabled,
    set(on) { try { localStorage.setItem('code-hints', on ? '1' : '0'); } catch (e) {} },
    attach(cm) {
      if (!cm.showHint) return; // add-on did not load: the editor still works without suggestions
      cm.addKeyMap({ 'Ctrl-Space': (c) => show(c, true) });
      cm.on('inputRead', (c, change) => {
        if (!enabled() || c.state.completionActive || c.getOption('readOnly') || change.origin !== '+input') return;
        const ch = change.text.length === 1 ? change.text[0] : '';
        if (ch.length === 1 && /[A-Za-z_$.]/.test(ch)) show(c, false);
      });
    },
    _hint: hint, // for tests
  };
})();
