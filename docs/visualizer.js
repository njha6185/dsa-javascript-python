/*
 * Step-by-step code visualizer for the DSA site.
 *
 * Records every line the code executes (JavaScript via acorn instrumentation,
 * Python via sys.settrace in Pyodide) together with the variables in scope, then
 * lets the user step through it. Visuals are chosen from the data itself:
 *   arrays/strings -> cells with pointer labels (i, j, l, r, m, ...) and a shaded range
 *   2D arrays      -> grid
 *   linked lists   -> nodes with arrows and pointer labels
 *   Map / Set      -> tables / chips
 *   recursion      -> call stack
 *
 * Usage (from index.html):
 *   Visualizer.mount({ container, cm, isPy, getInputs, onRequestShow })
 *     getInputs() -> { fn, cases: [{ label, args }], linked }
 */
(function () {
  'use strict';

  const MAX_STEPS = 3000;
  const TIMEOUT_MS = 8000;
  const ACORN_URL = 'https://cdnjs.cloudflare.com/ajax/libs/acorn/8.11.3/acorn.min.js';
  const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';

  // ---------------------------------------------------------------------------
  // JavaScript tracer (runs inside a Web Worker; converted to source with toString)
  // ---------------------------------------------------------------------------
  function jsTracerWorker(ACORN_URL, MAX_STEPS) {
    importScripts(ACORN_URL);
    const LIMIT = { limit: true };
    const J = JSON.stringify;

    // ---- instrumentation ----
    function patNames(p, out) {
      if (!p) return;
      if (p.type === 'Identifier') out.add(p.name);
      else if (p.type === 'ObjectPattern') p.properties.forEach((q) => patNames(q.type === 'RestElement' ? q.argument : q.value, out));
      else if (p.type === 'ArrayPattern') p.elements.forEach((q) => patNames(q, out));
      else if (p.type === 'RestElement') patNames(p.argument, out);
      else if (p.type === 'AssignmentPattern') patNames(p.left, out);
    }
    function declNames(root) {
      const out = new Set();
      if (root.params) root.params.forEach((p) => patNames(p, out));
      (function walk(n) {
        if (!n || typeof n.type !== 'string') return;
        if (n !== root && /Function/.test(n.type)) return;
        if (n.type === 'VariableDeclaration') n.declarations.forEach((d) => patNames(d.id, out));
        if (n.type === 'CatchClause' && n.param) patNames(n.param, out);
        for (const k in n) {
          if (k === 'loc' || k === 'type') continue;
          const v = n[k];
          if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === 'string') walk(v);
        }
      })(root.type === 'Program' ? root : root.body);
      return out;
    }

    function instrument(src) {
      const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', locations: true, allowReturnOutsideFunction: true, allowHashBang: true });
      const ins = [];
      const add = (pos, prio, text) => ins.push({ pos, prio, text, seq: ins.length });
      const scopes = [declNames(ast)];
      const hasThis = [false];
      const visible = () => {
        const s = new Set();
        (scopes.length > 1 ? scopes.slice(1) : scopes).forEach((x) => x.forEach((n) => s.add(n)));
        return [...s].filter((n) => !n.startsWith('__'));
      };
      const snap = () => '()=>{const o={};' + (hasThis[hasThis.length - 1] ? 'try{if(this!=null&&this!==self&&typeof this==="object")o["this"]=this}catch(e){}' : '') +
        visible().map((n) => 'try{o[' + J(n) + ']=' + n + '}catch(e){}').join('') + 'return o}';
      const SLOT = { IfStatement: ['consequent', 'alternate'], ForStatement: ['body'], ForInStatement: ['body'], ForOfStatement: ['body'], WhileStatement: ['body'], DoWhileStatement: ['body'], LabeledStatement: ['body'] };
      const LIST = { Program: 'body', BlockStatement: 'body', StaticBlock: 'body', SwitchCase: 'consequent' };

      function stmt(s, wrapped) {
        if (s.type === 'FunctionDeclaration' || s.type === 'EmptyStatement' || s.type === 'ClassDeclaration') return;
        if (wrapped) { add(s.start, 4, '{'); add(s.end, 1, '}'); }
        add(s.start, 5, '__t(' + s.loc.start.line + ',' + snap() + ');');
      }
      function fnName(fn, parent) {
        if (fn.id) return fn.id.name;
        if (!parent) return 'anonymous';
        if (parent.type === 'VariableDeclarator' && parent.id.type === 'Identifier') return parent.id.name;
        if (parent.type === 'AssignmentExpression') return src.slice(parent.left.start, parent.left.end);
        if ((parent.type === 'Property' || parent.type === 'MethodDefinition') && parent.key) return parent.key.name || src.slice(parent.key.start, parent.key.end);
        return 'anonymous';
      }
      function walk(n, parent) {
        if (!n || typeof n.type !== 'string') return;
        if (/Function/.test(n.type)) {
          scopes.push(declNames(n));
          hasThis.push(n.type === 'ArrowFunctionExpression' ? hasThis[hasThis.length - 1] : true);
          if (n.body.type === 'BlockStatement') {
            const ids = new Set(); n.params.forEach((p) => patNames(p, ids));
            const args = '{' + [...ids].map((x) => J(x) + ':' + x).join(',') + '}';
            add(n.body.start + 1, 3, '__enter(' + J(fnName(n, parent)) + ',' + n.loc.start.line + ',' + args + ');try{');
            add(n.body.end - 1, 2, '}finally{__exit()}');
            walk(n.body, n);
          }
          scopes.pop();
          hasThis.pop();
          return;
        }
        if (n.type === 'ReturnStatement' && n.argument) {
          add(n.argument.start, 6, '__ret(' + n.loc.start.line + ',' + snap() + ',(');
          add(n.argument.end, 0, '))');
        }
        const listKey = LIST[n.type];
        const slots = SLOT[n.type] || [];
        for (const k in n) {
          if (k === 'loc' || k === 'type') continue;
          const v = n[k];
          if (Array.isArray(v)) {
            v.forEach((c) => { if (k === listKey && c && typeof c.type === 'string') stmt(c, false); walk(c, n); });
          } else if (v && typeof v.type === 'string') {
            if (slots.includes(k) && v.type !== 'BlockStatement') stmt(v, true);
            walk(v, n);
          }
        }
      }
      walk(ast, null);
      ins.sort((a, b) => a.pos - b.pos || a.prio - b.prio || a.seq - b.seq);
      let out = '', last = 0;
      for (const x of ins) { out += src.slice(last, x.pos) + x.text; last = x.pos; }
      return out + src.slice(last);
    }

    // ---- recording ----
    let steps = [], logs = [], stack = [], ids = new WeakMap(), nextId = 1, nodes = {}, recording = true;
    const oid = (o) => { if (!ids.has(o)) ids.set(o, nextId++); return ids.get(o); };
    const isNode = (v) => v && typeof v === 'object' && !Array.isArray(v) && 'val' in v && 'next' in v;
    function ser(v, d) {
      d = d || 0;
      if (v === undefined) return { t: 'u' };
      if (v === null || typeof v === 'number' || typeof v === 'boolean') return { t: 'p', v: v === null ? null : (typeof v === 'number' && !isFinite(v) ? String(v) : v) };
      if (typeof v === 'bigint') return { t: 'p', v: String(v) + 'n' };
      if (typeof v === 'string') return { t: 's', v: v.length > 500 ? v.slice(0, 500) + '…' : v };
      if (typeof v === 'function') return { t: 'f', name: v.name || '' };
      if (typeof v !== 'object') return { t: 'p', v: String(v) };
      if (isNode(v)) {
        let cur = v, n = 0;
        while (isNode(cur) && !nodes[oid(cur)] && n++ < 60) { nodes[oid(cur)] = { val: ser(cur.val, 3), next: isNode(cur.next) ? oid(cur.next) : null }; cur = cur.next; }
        return { t: 'ref', id: oid(v) };
      }
      if (d > 3) return { t: 'p', v: Array.isArray(v) ? '[…]' : '{…}' };
      if (Array.isArray(v)) return { t: 'a', id: oid(v), items: v.slice(0, 200).map((x) => ser(x, d + 1)), len: v.length };
      if (v instanceof Map) return { t: 'm', id: oid(v), entries: [...v].slice(0, 100).map(([k, x]) => [ser(k, d + 1), ser(x, d + 1)]) };
      if (v instanceof Set) return { t: 'set', id: oid(v), items: [...v].slice(0, 100).map((x) => ser(x, d + 1)) };
      const fields = {};
      Object.keys(v).slice(0, 30).forEach((k) => { fields[k] = ser(v[k], d + 1); });
      return { t: 'o', id: oid(v), cls: v.constructor && v.constructor.name !== 'Object' ? v.constructor.name : '', fields };
    }
    function serVars(o) {
      const out = {};
      for (const k in o) if (!k.startsWith('__')) out[k] = ser(o[k]);
      return out;
    }
    function record(line, vars, extra) {
      if (steps.length >= MAX_STEPS) throw LIMIT;
      nodes = {};
      const st = { line, vars: serVars(vars), stack: stack.filter(Boolean).map((f) => ({ name: f.name, args: f.argText })), logN: logs.length };
      if (extra) Object.assign(st, extra);
      if (extra && 'retRaw' in extra) { st.ret = ser(extra.retRaw); delete st.retRaw; }
      st.nodes = nodes;
      steps.push(st);
    }
    function short(v) {
      try {
        if (isNode(v)) {
          const a = [], seen = new Set(); let c = v;
          while (isNode(c) && !seen.has(c) && a.length < 8) { seen.add(c); a.push(c.val); c = c.next; }
          return '[' + a.join('→') + (isNode(c) ? (seen.has(c) ? '→↺' + c.val : '…') : '') + ']';
        }
        const s = typeof v === 'string' ? J(v) : typeof v === 'function' ? 'ƒ' : J(v);
        return s && s.length > 40 ? s.slice(0, 40) + '…' : String(s);
      } catch (e) { return String(v); }
    }
    self.__t = (line, snap) => { if (recording) record(line, snap()); };
    self.__enter = (name, line, args) => {
      if (!recording) { stack.push(null); return; }
      stack.push({ name, argText: Object.keys(args).map((k) => k + ' = ' + short(args[k])).join(', ') });
      record(line, args, { call: name });
    };
    self.__exit = () => { stack.pop(); };
    self.__ret = (line, snap, v) => { if (recording) record(line, snap(), { retRaw: v }); return v; };

    const fmt = (a) => { try { return typeof a === 'string' ? a : J(a) ?? String(a); } catch (e) { return String(a); } };
    console.log = console.info = console.warn = console.error = console.debug = (...a) => { if (recording) logs.push({ step: steps.length, text: a.map(fmt).join(' ') + '\n' }); };

    function LN(val, next) { this.val = val === undefined ? 0 : val; this.next = next === undefined ? null : next; }
    const toList = (arr) => { let h = null; const C = self.ListNode || LN; for (let i = arr.length - 1; i >= 0; i--) h = new C(arr[i], h); return h; };

    const isDesign = (a) => a.length === 2 && Array.isArray(a[0]) && a[0].length > 0 && a[0].every((x) => typeof x === 'string') && /^[A-Za-z_$][\w$]*$/.test(a[0][0]) &&
      Array.isArray(a[1]) && a[1].length === a[0].length && a[1].every(Array.isArray);
    const find = (n) => (/^[A-Za-z_$][\w$]*$/.test(n) && self.__resolve ? self.__resolve(n) : undefined);

    self.__callTarget = (payload) => {
      const raw = structuredClone(payload.args);
      let r;
      if (isDesign(raw)) {
        // LeetCode design format: create the object, then call each method in order
        const C = find(raw[0][0]);
        if (typeof C !== 'function') throw new Error('Class "' + raw[0][0] + '" was not found in the code.');
        const out = []; let obj;
        recording = true;
        raw[0].forEach((op, i) => {
          if (i === 0) { obj = new C(...raw[1][0]); out.push(null); return; }
          if (typeof obj[op] !== 'function') throw new Error('Method "' + op + '" was not found on ' + raw[0][0]);
          const v = obj[op](...raw[1][i]);
          out.push(v === undefined || (payload.voidMethods || []).includes(op) ? null : v);
        });
        r = out;
      } else {
        const fnName = payload.setup ? payload.setup.fn : payload.fn;
        const fn = find(fnName);
        if (typeof fn !== 'function') throw new Error('Function "' + fnName + '" was not found in the code.');
        if (payload.setup) {
          const run = (0, eval)('(' + payload.setup.run + ')');
          recording = true;
          r = run(fn, raw, { toList });
        } else {
          const args = raw.map((a) => payload.linked && Array.isArray(a) && a.every((x) => typeof x !== 'object') ? toList(a) : a);
          recording = true;
          r = fn(...args);
        }
      }
      record(null, {}, { final: true, retRaw: r });
    };

    onmessage = (e) => {
      const { code, input } = e.data;
      let inst, error = null, truncated = false;
      try { inst = instrument(code); }
      catch (err) { postMessage({ kind: 'trace', steps: [], logs: [], error: 'Could not parse the code: ' + err.message }); return; }
      try {
        if (input) recording = false;
        if (input && (input.linked || input.setup) && typeof ListNode === 'undefined') self.ListNode = LN;
        const tail = input ? '\n;self.__resolve = (n) => { try { return eval(n); } catch (e) { return undefined; } };\n__callTarget(' + J(input) + ');' : '';
        (0, eval)(inst + tail);
      } catch (err) {
        if (err === LIMIT) truncated = true;
        else error = err && err.name ? err.name + ': ' + err.message : String(err);
      }
      postMessage({ kind: 'trace', steps, logs, error, truncated });
    };
  }

  // ---------------------------------------------------------------------------
  // Python tracer (Pyodide + sys.settrace)
  // ---------------------------------------------------------------------------
  const PY_TRACE = [
    'import sys, json',
    'def __viz_run(code, payload, MAX):',
    '    p = json.loads(payload)',
    '    steps, logs, stack, ids = [], [], [], {}',
    '    keep = []',
    '    state = {"nodes": {}}',
    '    def oid(o):',
    '        k = id(o)',
    '        if k not in ids:',
    '            ids[k] = len(ids) + 1',
    '            keep.append(o)',
    '        return ids[k]',
    '    def is_node(v):',
    '        return hasattr(v, "val") and hasattr(v, "next") and not isinstance(v, type)',
    '    def ser(v, d=0):',
    '        if v is None or isinstance(v, bool):',
    '            return {"t": "p", "v": v}',
    '        if isinstance(v, (int, float)):',
    '            return {"t": "p", "v": v if v == v and abs(v) != float("inf") else str(v)}',
    '        if isinstance(v, str):',
    '            return {"t": "s", "v": v[:500]}',
    '        if callable(v) and not is_node(v) or type(v).__name__ == "module":',
    '            return {"t": "f", "name": getattr(v, "__name__", "")}',
    '        if is_node(v):',
    '            cur, n = v, 0',
    '            while cur is not None and is_node(cur) and str(oid(cur)) not in state["nodes"] and n < 60:',
    '                n += 1',
    '                nx = cur.next',
    '                state["nodes"][str(oid(cur))] = {"val": ser(cur.val, 3), "next": oid(nx) if nx is not None and is_node(nx) else None}',
    '                cur = nx',
    '            return {"t": "ref", "id": oid(v)}',
    '        if d > 3:',
    '            return {"t": "p", "v": "[…]"}',
    '        if isinstance(v, (list, tuple)):',
    '            return {"t": "a", "id": oid(v), "items": [ser(x, d + 1) for x in list(v)[:200]], "len": len(v)}',
    '        if isinstance(v, dict):',
    '            return {"t": "m", "id": oid(v), "entries": [[ser(k, d + 1), ser(x, d + 1)] for k, x in list(v.items())[:100]]}',
    '        if isinstance(v, (set, frozenset)):',
    '            return {"t": "set", "id": oid(v), "items": [ser(x, d + 1) for x in list(v)[:100]]}',
    '        if hasattr(v, "__dict__"):',
    '            return {"t": "o", "id": oid(v), "cls": type(v).__name__, "fields": {k: ser(x, d + 1) for k, x in list(vars(v).items())[:30]}}',
    '        return {"t": "p", "v": repr(v)[:200]}',
    '    def short(v):',
    '        r = repr(v)',
    '        return r if len(r) <= 40 else r[:40] + "…"',
    '    class Stop(Exception):',
    '        pass',
    '    def record(frame, extra=None, line=None):',
    '        if len(steps) >= MAX:',
    '            raise Stop()',
    '        state["nodes"] = {}',
    '        vs = {}',
    '        if frame is not None:',
    '            for k, x in list(frame.f_locals.items()):',
    '                if not k.startswith("__"):',
    '                    vs[k] = ser(x)',
    '        st = {"line": line if frame is None else frame.f_lineno, "vars": vs, "stack": [{"name": s[0], "args": s[1]} for s in stack], "logN": len(logs)}',
    '        if extra:',
    '            st.update(extra)',
    '        st["nodes"] = state["nodes"]',
    '        steps.append(st)',
    '    def tr(frame, event, arg):',
    '        if frame.f_code.co_filename != "<user>":',
    '            return None',
    '        mod = frame.f_code.co_name == "<module>"',
    '        if event == "call":',
    '            if not mod:',
    '                c = frame.f_code',
    '                names = c.co_varnames[:c.co_argcount]',
    '                stack.append((c.co_name, ", ".join(n + " = " + short(frame.f_locals.get(n)) for n in names if n != "self")))',
    '                record(frame, {"call": c.co_name})',
    '        elif event == "line":',
    '            record(frame)',
    '        elif event == "return":',
    '            if not mod:',
    '                record(frame, {"ret": ser(arg)})',
    '                if stack:',
    '                    stack.pop()',
    '        return tr',
    '    class W:',
    '        def write(self, s):',
    '            if s:',
    '                logs.append({"step": len(steps), "text": s})',
    '            return len(s)',
    '        def flush(self):',
    '            pass',
    '    old = sys.stdout',
    '    sys.stdout = W()',
    '    ns = {"__name__": "__main__"}',
    '    error, truncated = None, False',
    '    try:',
    '        if not p.get("fn"):',
    '            sys.settrace(tr)',
    '        exec(compile(code, "<user>", "exec"), ns)',
    '        a0 = p.get("args") or []',
    '        design = p.get("fn") is not None and len(a0) == 2 and isinstance(a0[0], list) and len(a0[0]) > 0 and all(isinstance(x, str) for x in a0[0]) and isinstance(a0[1], list) and len(a0[1]) == len(a0[0])',
    '        if design:',
    '            C = ns.get(a0[0][0])',
    '            if C is None:',
    '                raise NameError("Class \'" + a0[0][0] + "\' was not found in the code.")',
    '            logs.clear()',
    '            sys.settrace(tr)',
    '            out, obj = [], None',
    '            for i, op in enumerate(a0[0]):',
    '                if i == 0:',
    '                    obj = C(*a0[1][0])',
    '                    out.append(None)',
    '                else:',
    '                    rv = getattr(obj, op)(*a0[1][i])',
    '                    out.append(None if op in (p.get("voidMethods") or []) else rv)',
    '            sys.settrace(None)',
    '            record(None, {"final": True, "ret": ser(out)})',
    '        elif p.get("fn"):',
    '            name = p["fn"]',
    '            fn = ns.get(name)',
    '            if fn is None and "Solution" in ns and hasattr(ns["Solution"], name):',
    '                fn = getattr(ns["Solution"](), name)',
    '            if fn is None:',
    '                raise NameError("Function \'" + name + "\' was not found in the code.")',
    '            args = json.loads(json.dumps(p["args"]))',
    '            if p.get("linked"):',
    '                LN = ns.get("ListNode")',
    '                if LN is None:',
    '                    class LN:',
    '                        def __init__(self, val=0, next=None):',
    '                            self.val = val',
    '                            self.next = next',
    '                def to_list(a):',
    '                    h = None',
    '                    for x in reversed(a):',
    '                        h = LN(x, h)',
    '                    return h',
    '                args = [to_list(a) if isinstance(a, list) and all(not isinstance(x, (list, dict)) for x in a) else a for a in args]',
    '            logs.clear()',
    '            sys.settrace(tr)',
    '            r = fn(*args)',
    '            sys.settrace(None)',
    '            record(None, {"final": True, "ret": ser(r)})',
    '    except Stop:',
    '        truncated = True',
    '    except Exception as e:',
    '        error = type(e).__name__ + ": " + str(e)',
    '    finally:',
    '        sys.settrace(None)',
    '        sys.stdout = old',
    '    return json.dumps({"steps": steps, "logs": logs, "error": error, "truncated": truncated})',
  ].join('\n');

  function pyTracerWorker(PYODIDE_URL, PY_TRACE, MAX_STEPS) {
    importScripts(PYODIDE_URL);
    const ready = loadPyodide().then((py) => { py.runPython(PY_TRACE); postMessage({ kind: 'ready' }); return py; });
    onmessage = async (e) => {
      const py = await ready;
      const { code, input } = e.data;
      try {
        const res = JSON.parse(py.globals.get('__viz_run')(code, JSON.stringify(input || {}), MAX_STEPS));
        postMessage({ kind: 'trace', ...res });
      } catch (err) {
        postMessage({ kind: 'trace', steps: [], logs: [], error: String(err.message || err) });
      }
    };
  }

  const workerUrl = (fn, args) => URL.createObjectURL(new Blob(['(' + fn.toString() + ')(' + args.map((a) => JSON.stringify(a)).join(',') + ');'], { type: 'text/javascript' }));
  let jsUrl = null, pyUrl = null, pyWorker = null, pyReady = false;

  // ---------------------------------------------------------------------------
  // Rendering helpers
  // ---------------------------------------------------------------------------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PAIRS = [['l', 'r'], ['i', 'j'], ['left', 'right'], ['start', 'end'], ['lo', 'hi'], ['low', 'high'], ['p1', 'p2'], ['f', 'e'], ['slow', 'fast'], ['s', 'e']];
  const MID = /^(m|mid)$/i;
  const QUEUEISH = /^(q|queue|stack|st|s|ans|res|result|out|output|pairs|list|triplets?|seen|visited|dq|deque|window)$/i;

  function primText(v) {
    if (!v) return '';
    if (v.t === 'u') return 'undefined';
    if (v.t === 's') return JSON.stringify(v.v);
    if (v.t === 'p') return v.v === null ? 'null' : String(v.v);
    if (v.t === 'f') return 'ƒ ' + (v.name || '');
    if (v.t === 'ref') return 'node#' + v.id;
    if (v.t === 'a') return '[' + v.items.map(primText).join(', ') + (v.len > v.items.length ? ', …' : '') + ']';
    if (v.t === 'set') return '{' + v.items.map(primText).join(', ') + '}';
    if (v.t === 'm') return '{' + v.entries.map(([k, x]) => primText(k) + ': ' + primText(x)).join(', ') + '}';
    if (v.t === 'o') return (v.cls || '') + '{' + Object.entries(v.fields).map(([k, x]) => k + ': ' + primText(x)).join(', ') + '}';
    return '?';
  }
  const isPrim = (v) => v && (v.t === 'p' || v.t === 's' || v.t === 'u');
  const intOf = (v) => (v && v.t === 'p' && Number.isInteger(v.v) ? v.v : null);

  // Which variables does the code use as an index into `name`?  e.g. nums[m + 1] -> m, grid[i][j - 1] -> i (row), j (col)
  function indexVars(code, name) {
    const re = new RegExp('(?:^|[^\\w$.])' + name.replace(/\$/g, '\\$') + '\\s*\\[\\s*([A-Za-z_$][\\w$]*)[^\\]]*\\](?:\\s*\\[\\s*([A-Za-z_$][\\w$]*))?', 'g');
    const row = new Set(), col = new Set();
    let m; while ((m = re.exec(code))) { row.add(m[1]); if (m[2]) col.add(m[2]); }
    return { row, col };
  }
  function cellsHTML(items, ptrs, prevItems, opts) {
    const n = items.length;
    const at = {};
    ptrs.forEach(([name, val]) => { if (val >= 0 && val <= n) (at[val] = at[val] || []).push(name); });
    let lo = null, hi = null;
    for (const [a, b] of PAIRS) {
      const pa = ptrs.find((p) => p[0] === a), pb = ptrs.find((p) => p[0] === b);
      if (pa && pb && pa[1] <= pb[1]) { lo = Math.max(0, pa[1]); hi = Math.min(n - 1, pb[1]); break; }
    }
    const mid = ptrs.find((p) => MID.test(p[0]));
    let h = '<div class="vz-cells">';
    for (let i = 0; i <= n; i++) {
      if (i === n && !at[n]) break;
      const it = items[i];
      const changed = prevItems && i < n && prevItems[i] !== undefined && primText(prevItems[i]) !== primText(it);
      const cls = ['vz-cell'];
      if (i === n) cls.push('vz-ghost');
      if (lo !== null && i >= lo && i <= hi) cls.push('vz-in');
      if (mid && mid[1] === i) cls.push('vz-mid');
      if (changed) cls.push('vz-chg');
      const txt = i === n ? '' : (it.t === 's' ? esc(it.v) : esc(primText(it)));
      h += '<div class="' + cls.join(' ') + '"><div class="vz-box">' + (txt === '' && i < n ? '&nbsp;' : txt) + '</div><div class="vz-idx">' + (opts && opts.noIdx ? '' : i) + '</div>' +
        (at[i] ? '<div class="vz-ptrs">' + at[i].map((p) => '<span class="vz-ptr' + (MID.test(p) ? ' mid' : '') + '">' + esc(p) + '</span>').join('') + '</div>' : '') + '</div>';
    }
    return h + '</div>';
  }

  function gridHTML(rows, ptrs, prev, colPtrs) {
    const pi = ptrs[0], pj = (colPtrs || [])[0];
    let h = '<table class="vz-grid"><tr><th></th>' + rows[0].items.map((_, j) => '<th>' + j + '</th>').join('') + '</tr>';
    rows.forEach((r, i) => {
      h += '<tr><th>' + i + '</th>' + r.items.map((c, j) => {
        const v = c.t === 'p' ? c.v : null;
        const cls = ['vz-gc'];
        if (Number.isInteger(v) && v >= 0 && v <= 9) cls.push('g' + v);
        if (pi && pj && pi[1] === i && pj[1] === j) cls.push('vz-cur');
        const pv = prev && prev[i] && prev[i].items && prev[i].items[j];
        if (pv && primText(pv) !== primText(c)) cls.push('vz-chg');
        return '<td class="' + cls.join(' ') + '">' + esc(c.t === 's' ? c.v : primText(c)) + '</td>';
      }).join('') + '</tr>';
    });
    return h + '</table>';
  }

  function listHTML(nodes, refs) {
    // refs: [[name, id]]
    const incoming = {};
    Object.values(nodes).forEach((n) => { if (n.next != null) incoming[n.next] = true; });
    const ids = Object.keys(nodes).map(Number);
    const roots = ids.filter((id) => !incoming[id]);
    const done = new Set();
    const chains = [];
    const walk = (start) => {
      const chain = []; let cur = start, cycleTo = null, joinTo = null;
      while (cur != null && nodes[cur] && chain.length < 40) {
        if (chain.includes(cur)) { cycleTo = cur; break; }      // loops back into itself
        if (done.has(cur)) { joinTo = cur; break; }             // merges into a list drawn above
        done.add(cur); chain.push(cur); cur = nodes[cur].next;
      }
      chains.push({ chain, cycleTo, joinTo, endNull: cur == null });
    };
    roots.forEach(walk);
    ids.filter((id) => !done.has(id)).forEach(walk); // cycles without a root
    const label = {};
    refs.forEach(([name, id]) => { (label[id] = label[id] || []).push(name); });
    let h = '';
    chains.forEach(({ chain, cycleTo, joinTo, endNull }) => {
      if (!chain.length) return;
      h += '<div class="vz-list">';
      chain.forEach((id, k) => {
        h += '<div class="vz-node"><div class="vz-ptrs top">' + (label[id] || []).map((p) => '<span class="vz-ptr">' + esc(p) + '</span>').join('') + '</div><div class="vz-nbox">' + esc(primText(nodes[id].val)) + '</div></div>';
        if (k < chain.length - 1 || endNull || cycleTo != null || joinTo != null) h += '<div class="vz-arrow">→</div>';
      });
      if (cycleTo != null) h += '<div class="vz-null vz-cycle">↺ back to ' + esc(primText(nodes[cycleTo].val)) + ' (cycle)</div>';
      else if (joinTo != null) h += '<div class="vz-null vz-join">joins the list above at ' + esc(primText(nodes[joinTo].val)) + '</div>';
      else if (endNull) h += '<div class="vz-null">null</div>';
      h += '</div>';
    });
    return h;
  }

  function valueHTML(name, v, prevV, ptrs, colPtrs) {
    if (!v) return '';
    if (isPrim(v)) return '<span class="vz-prim">' + esc(primText(v)) + '</span>';
    if (v.t === 'a') {
      const allPrim = v.items.every(isPrim);
      if (allPrim) return cellsHTML(v.items, ptrs, prevV && prevV.t === 'a' ? prevV.items : null);
      const grid = v.items.length >= 2 && v.items.every((r) => r.t === 'a' && r.items.length >= 2 && r.items.length === v.items[0].items.length && r.items.every(isPrim));
      if (grid && !QUEUEISH.test(name) && v.items.length <= 30 && v.items[0].items.length <= 30) return gridHTML(v.items, ptrs, prevV && prevV.t === 'a' ? prevV.items : null, colPtrs);
      return '<div class="vz-chips">' + (v.items.length ? v.items.map((x) => '<span class="vz-chip">' + esc(primText(x)) + '</span>').join('') : '<span class="vz-empty">[ ] empty</span>') + '</div>';
    }
    if (v.t === 's') return '';
    if (v.t === 'set') return '<div class="vz-chips">' + (v.items.length ? v.items.map((x) => '<span class="vz-chip">' + esc(primText(x)) + '</span>').join('') : '<span class="vz-empty">{ } empty</span>') + '</div>';
    if (v.t === 'm') return v.entries.length ? '<table class="vz-map">' + v.entries.map(([k, x]) => '<tr><td>' + esc(primText(k)) + '</td><td>→</td><td>' + esc(primText(x)) + '</td></tr>').join('') + '</table>' : '<span class="vz-empty">empty map</span>';
    if (v.t === 'o') return '<div class="vz-obj">' + Object.entries(v.fields).map(([k, x]) => '<div class="vz-field"><span class="vz-fname">' + esc(k) + '</span>' + (isPrim(x) ? '<span class="vz-prim">' + esc(primText(x)) + '</span>' : valueHTML(k, x, prevV && prevV.fields && prevV.fields[k], [])) + '</div>').join('') + '</div>';
    return '<span class="vz-prim">' + esc(primText(v)) + '</span>';
  }

  // ---------------------------------------------------------------------------
  // Mount
  // ---------------------------------------------------------------------------
  function mount(opts) {
    const { container, cm, isPy, getInputs } = opts;
    container.innerHTML = `
      <div class="vz-bar">
        <label>Input <select class="vz-input"></select></label>
        <button class="btn small primary vz-run">◉ Visualize</button>
        <span class="vz-sep"></span>
        <div class="vz-ctrl">
          <button class="btn small vz-first" title="First step (Home)">⏮</button>
          <button class="btn small vz-prev" title="Previous step (←)">◀</button>
          <button class="btn small vz-play" title="Play / pause (Space)">▶ Play</button>
          <button class="btn small vz-next" title="Next step (→)">▶</button>
          <button class="btn small vz-last" title="Last step (End)">⏭</button>
        </div>
        <input type="range" class="vz-slider" min="0" max="0" value="0">
        <span class="vz-pos">0 / 0</span>
        <label>Speed <select class="vz-speed"><option value="1100">Slow</option><option value="550" selected>Normal</option><option value="200">Fast</option><option value="60">Very fast</option></select></label>
      </div>
      <div class="vz-body"><div class="vz-hint">Pick an input and click <b>Visualize</b>. The code runs once and every line it executes is recorded, so you can step forward and back and watch the variables, pointers and data structures change. Edit the code above first if you like.</div></div>`;
    const q = (s) => container.querySelector(s);
    const body = q('.vz-body');
    let note = '', steps = [], logs = [], k = 0, timer = null, marked = null, worker = null, killTimer = null, codeAtRun = '';

    function refreshInputs() {
      const { cases } = getInputs();
      const sel = q('.vz-input');
      const prev = sel.value;
      sel.innerHTML = cases.map((c, i) => '<option value="' + i + '">' + esc(c.label) + '</option>').join('') + '<option value="whole">Whole file (run as written)</option>';
      if ([...sel.options].some((o) => o.value === prev)) sel.value = prev;
    }

    function stopPlay() { if (timer) { clearInterval(timer); timer = null; } q('.vz-play').textContent = '▶ Play'; }
    function play() {
      if (!steps.length) return;
      if (timer) return stopPlay();
      if (k >= steps.length - 1) k = 0;
      q('.vz-play').textContent = '❚❚ Pause';
      timer = setInterval(() => { if (k >= steps.length - 1) return stopPlay(); go(k + 1); }, +q('.vz-speed').value);
    }
    q('.vz-speed').onchange = () => { if (timer) { stopPlay(); play(); } };

    function unmark() { if (marked !== null) { cm.removeLineClass(marked, 'background', 'vz-line'); marked = null; } }
    function go(i) {
      if (!steps.length) return;
      k = Math.max(0, Math.min(steps.length - 1, i));
      q('.vz-slider').value = k;
      q('.vz-pos').textContent = (k + 1) + ' / ' + steps.length;
      const st = steps[k];
      unmark();
      if (st.line && cm.getValue() === codeAtRun) {
        marked = st.line - 1;
        cm.addLineClass(marked, 'background', 'vz-line');
        cm.scrollIntoView({ line: marked, ch: 0 }, 90);
      }
      render(st, steps[k - 1]);
    }

    function render(st, prev) {
      const sameFrame = prev && prev.stack.length === st.stack.length;
      const lineText = st.line ? (codeAtRun.split('\n')[st.line - 1] || '').trim() : '';
      let h = '<div class="vz-now">';
      if (st.final) h += '<span class="vz-tag done">Finished</span> returned <code>' + esc(primText(st.ret)) + '</code>';
      else {
        h += '<span class="vz-tag">Line ' + st.line + '</span><code class="vz-code">' + esc(lineText) + '</code>';
        if (st.call) h += '<span class="vz-tag call">call ' + esc(st.call) + '()</span>';
        if (st.ret) h += '<span class="vz-tag ret">returns ' + esc(primText(st.ret)) + '</span>';
      }
      h += '</div>';
      if (st.stack.length) {
        h += '<div class="vz-section"><div class="vz-h">Call stack <span class="vz-sub">(' + st.stack.length + ' frame' + (st.stack.length > 1 ? 's' : '') + ', newest last)</span></div><div class="vz-stack">' +
          st.stack.map((f, i) => '<div class="vz-frame' + (i === st.stack.length - 1 ? ' top' : '') + '">' + esc(f.name) + '(' + esc(f.args) + ')</div>').join('') + '</div></div>';
      }
      const entries = Object.entries(st.vars).filter(([, v]) => v.t !== 'f');
      const ints = entries.filter(([, v]) => intOf(v) !== null).map(([n, v]) => [n, v.v]);
      const ptrsFor = (name) => { const u = indexVars(codeAtRun, name); return { row: ints.filter(([n]) => u.row.has(n)), col: ints.filter(([n]) => u.col.has(n)) }; };
      const allIdx = new Set(); entries.forEach(([n]) => { const u = indexVars(codeAtRun, n); u.row.forEach((x) => allIdx.add(x)); u.col.forEach((x) => allIdx.add(x)); });
      const ptrs = ints.filter(([n]) => allIdx.has(n));
      const refs = entries.filter(([, v]) => v.t === 'ref').map(([n, v]) => [n, v.id]);
      const nullRefs = entries.filter(([n, v]) => v.t === 'p' && v.v === null).map(([n]) => n);
      // Linked list first
      if (Object.keys(st.nodes || {}).length) {
        h += '<div class="vz-section"><div class="vz-h">Linked list</div>' + listHTML(st.nodes, refs) +
          (nullRefs.length ? '<div class="vz-sub">null: ' + nullRefs.map(esc).join(', ') + '</div>' : '') + '</div>';
      }
      const prims = entries.filter(([n, v]) => isPrim(v) && !(v.t === 's' && v.v.length > 1 && ptrsFor(n).row.length));
      const big = entries.filter(([, v]) => !prims.some(([, pv]) => pv === v) && v.t !== 'ref');
      if (prims.length || refs.length) {
        h += '<div class="vz-section"><div class="vz-h">Variables</div><div class="vz-prims">' +
          prims.map(([n, v]) => {
            const pv = sameFrame && prev.vars[n];
            const chg = sameFrame && (!pv || primText(pv) !== primText(v));
            return '<div class="vz-pv' + (chg ? ' vz-chg' : '') + (allIdx.has(n) && intOf(v) !== null ? ' ptr' : '') + '"><span>' + esc(n) + '</span><b>' + esc(primText(v)) + '</b></div>';
          }).join('') +
          refs.map(([n, id]) => '<div class="vz-pv ptr"><span>' + esc(n) + '</span><b>→ ' + esc(primText((st.nodes[id] || {}).val)) + '</b></div>').join('') +
          '</div></div>';
      }
      big.forEach(([n, v]) => {
        const pv = sameFrame ? prev.vars[n] : null;
        let vis;
        const pp = ptrsFor(n);
        if (v.t === 's') vis = cellsHTML([...v.v].map((c) => ({ t: 's', v: c })), pp.row, pv && pv.t === 's' ? [...pv.v].map((c) => ({ t: 's', v: c })) : null);
        else vis = valueHTML(n, v, pv, pp.row, pp.col);
        const tag = v.t === 'a' ? 'array · ' + (v.len ?? v.items.length) : v.t === 'm' ? 'map · ' + v.entries.length : v.t === 'set' ? 'set · ' + v.items.length : v.t === 's' ? 'string · ' + v.v.length : v.t === 'o' ? (v.cls || 'object') : '';
        h += '<div class="vz-section"><div class="vz-h"><span class="vz-name">' + esc(n) + '</span> <span class="vz-sub">' + esc(tag) + '</span></div>' + vis + '</div>';
      });
      const out = logs.filter((l) => l.step <= k).map((l) => l.text).join('');
      if (out) h += '<div class="vz-section"><div class="vz-h">Output so far</div><pre class="vz-out">' + esc(out.replace(/\n$/, '')) + '</pre></div>';
      body.innerHTML = note + '<div class="vz-step">' + h + '</div>';
    }

    function setBusy(b) { q('.vz-run').disabled = b; q('.vz-run').textContent = b ? 'Running…' : '◉ Visualize'; }
    function finishRun(msg) {
      clearTimeout(killTimer);
      setBusy(false);
      steps = msg.steps || []; logs = msg.logs || [];
      q('.vz-slider').max = Math.max(0, steps.length - 1);
      note = '';
      if (msg.error) note += '<div class="vz-note err">' + esc(msg.error) + (steps.length ? ' (showing the steps up to the error)' : '') + '</div>';
      if (msg.truncated) note += '<div class="vz-note">Stopped recording after ' + MAX_STEPS + ' steps. Use a smaller input to see the whole run.</div>';
      if (!steps.length) {
        body.innerHTML = note + '<div class="vz-hint">No steps were recorded. ' + (q('.vz-input').value === 'whole' ? 'This file only defines functions. Pick a test case as the input, or add a call at the end of the code.' : '') + '</div>';
        q('.vz-pos').textContent = '0 / 0';
        return;
      }
      go(0);
    }

    function run() {
      stopPlay(); unmark();
      refreshInputs();
      const sel = q('.vz-input').value;
      const inp = getInputs();
      let input = null;
      if (sel !== 'whole') {
        const c = inp.cases[+sel];
        if (!c) return;
        if (c.error) { body.innerHTML = '<div class="vz-note err">This test case has an invalid input: ' + esc(c.error) + '</div>'; return; }
        if (!inp.fn && !inp.setup) { body.innerHTML = '<div class="vz-note err">No function found to call. Pick “Whole file”, or add a function.</div>'; return; }
        input = { fn: inp.fn || '', args: c.args, linked: inp.linked, setup: inp.setup || null, voidMethods: inp.voidMethods || [] };
      }
      codeAtRun = cm.getValue();
      setBusy(true);
      body.innerHTML = '<div class="vz-hint">' + (isPy && !pyReady ? 'Loading Python runtime (first time takes a few seconds)…' : 'Recording…') + '</div>';
      if (isPy) {
        if (!pyUrl) pyUrl = workerUrl(pyTracerWorker, [PYODIDE_URL, PY_TRACE, MAX_STEPS]);
        if (!pyWorker) { pyWorker = new Worker(pyUrl); pyReady = false; }
        worker = pyWorker;
      } else {
        if (!jsUrl) jsUrl = workerUrl(jsTracerWorker, [ACORN_URL, MAX_STEPS]);
        worker = new Worker(jsUrl);
      }
      const w = worker;
      const arm = () => { killTimer = setTimeout(() => { w.terminate(); if (w === pyWorker) { pyWorker = null; pyReady = false; } setBusy(false); body.innerHTML = '<div class="vz-note err">Stopped: took longer than ' + TIMEOUT_MS / 1000 + 's (possible infinite loop).</div>'; }, TIMEOUT_MS); };
      w.onmessage = (e) => {
        const m = e.data;
        if (m.kind === 'ready') { pyReady = true; body.innerHTML = '<div class="vz-hint">Recording…</div>'; arm(); return; }
        if (m.kind === 'trace') { if (!isPy) w.terminate(); finishRun(m); }
      };
      w.onerror = (e) => { e.preventDefault(); clearTimeout(killTimer); setBusy(false); body.innerHTML = '<div class="vz-note err">' + esc(e.message || 'Worker error') + '</div>'; };
      if (!isPy || pyReady) arm();
      w.postMessage({ code: codeAtRun, input });
    }

    q('.vz-run').onclick = run;
    q('.vz-first').onclick = () => { stopPlay(); go(0); };
    q('.vz-prev').onclick = () => { stopPlay(); go(k - 1); };
    q('.vz-next').onclick = () => { stopPlay(); go(k + 1); };
    q('.vz-last').onclick = () => { stopPlay(); go(steps.length - 1); };
    q('.vz-play').onclick = play;
    q('.vz-slider').oninput = (e) => { stopPlay(); go(+e.target.value); };
    const onKey = (e) => {
      if (!container.offsetParent || !steps.length) return;
      const t = e.target;
      if (t.closest && (t.closest('.CodeMirror') || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); stopPlay(); go(k + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stopPlay(); go(k - 1); }
      else if (e.key === 'Home') { e.preventDefault(); stopPlay(); go(0); }
      else if (e.key === 'End') { e.preventDefault(); stopPlay(); go(steps.length - 1); }
      else if (e.key === ' ') { e.preventDefault(); play(); }
    };
    document.addEventListener('keydown', onKey);
    cm.on('change', () => { if (marked !== null && cm.getValue() !== codeAtRun) unmark(); });
    refreshInputs();

    return {
      refreshInputs,
      run,
      destroy() { stopPlay(); unmark(); clearTimeout(killTimer); document.removeEventListener('keydown', onKey); if (worker && worker !== pyWorker) worker.terminate(); },
    };
  }

  window.Visualizer = { mount };
})();
