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
      const exec = new Set(); // lines inside functions that can run (for "lines that never ran")
      const inFn = () => scopes.length > 1;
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

      function kindOf(s) {
        if (s.type === 'VariableDeclaration') return 'var';
        if (s.type === 'ReturnStatement') return 'return';
        if (s.type === 'BreakStatement') return 'break';
        if (s.type === 'ContinueStatement') return 'continue';
        if (/^(For|ForIn|ForOf|While|DoWhile)Statement$/.test(s.type)) return 'loop';
        if (s.type === 'IfStatement') return 'if';
        if (s.type === 'ExpressionStatement') {
          const e = s.expression;
          if (e.type === 'AssignmentExpression' || e.type === 'UpdateExpression') return 'assign';
          if (e.type === 'CallExpression') return 'call';
        }
        return 'other';
      }
      function stmt(s, wrapped) {
        if (s.type === 'FunctionDeclaration' || s.type === 'EmptyStatement' || s.type === 'ClassDeclaration') return;
        if (wrapped) { add(s.start, 4, '{'); add(s.end, 1, '}'); }
        // if / while record their condition result instead (see __cond), so skip the plain step
        if (inFn()) exec.add(s.loc.start.line);
        if (s.type === 'IfStatement' || s.type === 'WhileStatement') return;
        add(s.start, 5, '__t(' + s.loc.start.line + ',' + J(kindOf(s)) + ',' + snap() + ');');
      }
      function cond(test, line, kind) {
        if (!test) return;
        if (inFn()) exec.add(line);
        add(test.start, 7, '__cond(' + line + ',' + J(kind) + ',' + J(src.slice(test.start, test.end)) + ',' + snap() + ',(');
        add(test.end, 0, '))');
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
        if (n.type === 'IfStatement') cond(n.test, n.loc.start.line, 'if');
        else if (n.type === 'WhileStatement' || n.type === 'DoWhileStatement' || n.type === 'ForStatement') cond(n.test, n.test ? n.test.loc.start.line : 0, 'loop');
        else if (n.type === 'ConditionalExpression') cond(n.test, n.test.loc.start.line, 'ternary');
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
      instrument.exec = [...exec];
      return out + src.slice(last);
    }

    // ---- recording ----
    let steps = [], logs = [], stack = [], ids = new WeakMap(), nextId = 1, nodes = {}, recording = true;
    // count-only mode ("Measure growth"): no snapshots, just how many steps ran, the deepest call stack,
    // and (sampled) how much extra memory the variables hold
    let countOnly = false, count = 0, maxDepth = 0, peak = 0, inputObjs = new Set(), inputStrs = new Set();
    const COUNT_CAP = 4000000;
    const sizeOf = (v, d) => {
      if (v == null || d > 2) return 0;
      if (typeof v === 'string') return inputStrs.has(v) ? 0 : v.length;
      if (typeof v !== 'object' || inputObjs.has(v)) return 0;
      if (Array.isArray(v)) { let n = v.length; if (d < 2) for (let i = 0; i < v.length && i < 64; i++) if (v[i] && typeof v[i] === 'object') n += sizeOf(v[i], d + 1) * (v.length / Math.min(v.length, 64)); return n; }
      if (v instanceof Map || v instanceof Set) return v.size;
      if ('val' in v && 'next' in v) { // count the new nodes reachable from here (not the input's own nodes)
        let c = 0, cur = v; const seen = new Set();
        while (cur && typeof cur === 'object' && 'next' in cur && !seen.has(cur) && c < 200000) { seen.add(cur); if (!inputObjs.has(cur)) c++; cur = cur.next; }
        return c;
      }
      return Object.keys(v).length;
    };
    const tick = (snap) => {
      if (++count > COUNT_CAP) throw LIMIT;
      if ((count & 31) === 0 && snap) {
        const o = snap(); let t = 0, nodeMax = 0;
        for (const k in o) { if (k === 'this') continue; const v = o[k]; const sz = sizeOf(v, 0); if (v && typeof v === 'object' && 'next' in v && 'val' in v) nodeMax = Math.max(nodeMax, sz); else t += sz; }
        t += nodeMax; if (t > peak) peak = t;
      }
    };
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
    self.__t = (line, kind, snap) => { if (!recording) return; if (countOnly) return tick(snap); record(line, snap(), { kind }); };
    self.__cond = (line, kind, text, snap, v) => { if (!recording) return v; if (countOnly) { tick(snap); return v; } record(line, snap(), { kind, cond: { text, value: !!v } }); return v; };
    self.__enter = (name, line, args) => {
      if (countOnly) { stack.push(null); if (recording) { if (stack.length > maxDepth) maxDepth = stack.length; tick(null); } return; }
      if (!recording) { stack.push(null); return; }
      stack.push({ name, argText: Object.keys(args).map((k) => k + ' = ' + short(args[k])).join(', ') });
      record(line, args, { call: name, kind: 'call' });
    };
    self.__exit = () => { stack.pop(); };
    self.__ret = (line, snap, v) => { if (!recording) return v; if (countOnly) { tick(snap); return v; } record(line, snap(), { retRaw: v }); return v; };

    const fmt = (a) => { try { return typeof a === 'string' ? a : J(a) ?? String(a); } catch (e) { return String(a); } };
    console.log = console.info = console.warn = console.error = console.debug = (...a) => { if (countOnly) return; if (recording) logs.push({ step: steps.length, text: a.map(fmt).join(' ') + '\n' }); };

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
          // lists the setup builds are part of the input (not extra space)
          const toListIn = (arr) => { const h = toList(arr); let c = h, k = 0; while (c && !inputObjs.has(c) && k++ < 1e6) { inputObjs.add(c); c = c.next; } return h; };
          recording = true;
          r = run(fn, raw, { toList: countOnly ? toListIn : toList });
        } else {
          const args = raw.map((a) => payload.linked && Array.isArray(a) && a.every((x) => typeof x !== 'object') ? toList(a) : a);
          args.forEach((a) => {
            if (typeof a === 'string') inputStrs.add(a);
            else if (a && typeof a === 'object') {
              inputObjs.add(a);
              if (Array.isArray(a)) a.forEach((x) => { if (x && typeof x === 'object') inputObjs.add(x); });
              if ('next' in a) { let c = a.next, k = 0; while (c && typeof c === 'object' && !inputObjs.has(c) && k++ < 1e6) { inputObjs.add(c); c = c.next; } }
            }
          });
          recording = true;
          r = fn(...args);
        }
      }
      if (!countOnly) record(null, {}, { final: true, retRaw: r });
    };

    onmessage = (e) => {
      const { code, input } = e.data;
      let inst, error = null, truncated = false;
      try { inst = instrument(code); }
      catch (err) { postMessage({ kind: 'trace', steps: [], logs: [], error: 'Could not parse the code: ' + err.message }); return; }
      countOnly = !!(input && input.countOnly);
      try {
        if (input) recording = false;
        if (input && (input.linked || input.setup) && typeof ListNode === 'undefined') self.ListNode = LN;
        const tail = input ? '\n;self.__resolve = (n) => { try { return eval(n); } catch (e) { return undefined; } };\n__callTarget(' + J(input) + ');' : '';
        (0, eval)(inst + tail);
      } catch (err) {
        if (err === LIMIT) truncated = true;
        else error = err && err.name ? err.name + ': ' + err.message : String(err);
      }
      if (countOnly) { postMessage({ kind: 'trace', steps: [], logs: [], count, maxDepth, peak, error, truncated }); return; }
      postMessage({ kind: 'trace', steps, logs, error, truncated, exec: instrument.exec || [] });
    };
  }

  // ---------------------------------------------------------------------------
  // Python tracer (Pyodide + sys.settrace)
  // ---------------------------------------------------------------------------
  const PY_TRACE = [
    'import sys, json',
    'def __viz_count(code, payload):',
    '    p = json.loads(payload)',
    '    st = {"n": 0, "depth": 0, "max": 0, "peak": 0}',
    '    CAP = 400000',
    '    ns = {"__name__": "__main__"}',
    '    inputs = set()',
    '    def size(v):',
    '        if isinstance(v, str):',
    '            return 0 if id(v) in inputs else len(v)',
    '        if isinstance(v, (list, tuple, dict, set)) and id(v) not in inputs:',
    '            return len(v)',
    '        return 0',
    '    class Cap(Exception):',
    '        pass',
    '    def tr(frame, event, arg):',
    '        if frame.f_code.co_filename != "<user>":',
    '            return None',
    '        st["n"] += 1',
    '        if st["n"] > CAP:',
    '            raise Cap()',
    '        if event == "call":',
    '            st["depth"] += 1',
    '            st["max"] = max(st["max"], st["depth"])',
    '        elif event == "return":',
    '            st["depth"] -= 1',
    '        if st["n"] % 32 == 0:',
    '            t = sum(size(x) for x in frame.f_locals.values())',
    '            st["peak"] = max(st["peak"], t)',
    '        return tr',
    '    error, truncated = None, False',
    '    old = sys.stdout',
    '    sys.stdout = None',
    '    try:',
    '        exec(compile(code, "<user>", "exec"), ns)',
    '        name = p["fn"]',
    '        fn = ns.get(name)',
    '        if fn is None and "Solution" in ns and hasattr(ns["Solution"], name):',
    '            fn = getattr(ns["Solution"](), name)',
    '        if fn is None:',
    '            raise NameError("Function \'" + name + "\' was not found in the code.")',
    '        args = json.loads(json.dumps(p["args"]))',
    '        if p.get("linked"):',
    '            LN = ns.get("ListNode")',
    '            if LN is None:',
    '                class LN:',
    '                    def __init__(self, val=0, next=None):',
    '                        self.val = val',
    '                        self.next = next',
    '            def to_list(a):',
    '                h = None',
    '                for x in reversed(a):',
    '                    h = LN(x, h)',
    '                return h',
    '            args = [to_list(a) if isinstance(a, list) and all(not isinstance(x, (list, dict)) for x in a) else a for a in args]',
    '        for a in args:',
    '            inputs.add(id(a))',
    '        sys.settrace(tr)',
    '        fn(*args)',
    '    except Cap:',
    '        truncated = True',
    '    except Exception as e:',
    '        error = type(e).__name__ + ": " + str(e)',
    '    finally:',
    '        sys.settrace(None)',
    '        sys.stdout = old',
    '    return json.dumps({"steps": [], "logs": [], "count": st["n"], "maxDepth": st["max"], "peak": st["peak"], "error": error, "truncated": truncated})',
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
    '    exe = set()',
    '    def lines_of(co):',
    '        for c in co.co_consts:',
    '            if hasattr(c, "co_lines"):',
    '                for (_, _, ln) in c.co_lines():',
    '                    if ln:',
    '                        exe.add(ln)',
    '                lines_of(c)',
    '    try:',
    '        lines_of(compile(code, "<user>", "exec"))',
    '    except Exception:',
    '        pass',
    '    return json.dumps({"steps": steps, "logs": logs, "error": error, "truncated": truncated, "exec": sorted(exe)})',
  ].join('\n');

  function pyTracerWorker(PYODIDE_URL, PY_TRACE, MAX_STEPS) {
    importScripts(PYODIDE_URL);
    const ready = loadPyodide().then((py) => { py.runPython(PY_TRACE); postMessage({ kind: 'ready' }); return py; });
    onmessage = async (e) => {
      const py = await ready;
      const { code, input } = e.data;
      try {
        const res = JSON.parse(input && input.countOnly ? py.globals.get('__viz_count')(code, JSON.stringify(input)) : py.globals.get('__viz_run')(code, JSON.stringify(input || {}), MAX_STEPS));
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
  // Integers, plus numeric strings from `for (let i in arr)` (i is "0", "1", ...)
  const intOf = (v) => {
    if (v && v.t === 'p' && Number.isInteger(v.v)) return v.v;
    if (v && v.t === 's' && /^(0|[1-9]\d{0,6})$/.test(v.v)) return +v.v;
    return null;
  };

  // Which variables does the code use as an index into `name`?  e.g. nums[m + 1] -> m, grid[i][j - 1] -> i (row), j (col)
  function indexVars(code, name) {
    const re = new RegExp('(?:^|[^\\w$.])' + name.replace(/\$/g, '\\$') + '\\s*\\[\\s*([A-Za-z_$][\\w$]*)[^\\]]*\\](?:\\s*\\[\\s*([A-Za-z_$][\\w$]*))?', 'g');
    const row = new Set(), col = new Set();
    let m; while ((m = re.exec(code))) { row.add(m[1]); if (m[2]) col.add(m[2]); }
    return { row, col };
  }

  function cellsHTML(items, ptrs, prevItems, opts) {
    const owner = (opts && opts.owner) || '';
    const n = items.length;
    const at = {};
    ptrs.forEach(([name, val]) => { if (val >= 0 && val <= n) (at[val] = at[val] || []).push(name); });
    let lo = null, hi = null, pair = null;
    for (const [a, b] of PAIRS) {
      const pa = ptrs.find((p) => p[0] === a), pb = ptrs.find((p) => p[0] === b);
      if (pa && pb && pa[1] <= pb[1]) { lo = Math.max(0, pa[1]); hi = Math.min(n - 1, pb[1]); pair = a + '…' + b; break; }
    }
    const mid = ptrs.find((p) => MID.test(p[0]));
    let h = '<div class="vz-cells">';
    for (let i = 0; i <= n; i++) {
      if (i === n && !at[n]) break;
      const it = items[i];
      const changed = prevItems && i < n && prevItems[i] !== undefined && primText(prevItems[i]) !== primText(it);
      const added = prevItems && i < n && i >= prevItems.length;
      const cls = ['vz-cell'];
      if (i === n) cls.push('vz-ghost');
      if (lo !== null && i >= lo && i <= hi) cls.push('vz-in');
      if (mid && mid[1] === i) cls.push('vz-mid');
      if (changed || added) cls.push('vz-chg');
      if (at[i] && i < n) cls.push('vz-pointed');
      const txt = i === n ? '' : (it.t === 's' ? esc(it.v) : esc(primText(it)));
      h += '<div class="' + cls.join(' ') + '"><div class="vz-box">' + (txt === '' && i < n ? '&nbsp;' : txt) + '</div><div class="vz-idx">' + i + '</div>' +
        '<div class="vz-ptrs">' + (at[i] || []).map((p) => '<span class="vz-ptr' + (MID.test(p) ? ' mid' : '') + '" data-flip="ptr:' + esc(owner) + ':' + esc(p) + '">' + esc(p) + '</span>').join('') + '</div></div>';
    }
    h += '</div>';
    if (pair) h += '<div class="vz-sub vz-range">Shaded cells: the range from <b>' + esc(pair.split('…')[0]) + '</b> to <b>' + esc(pair.split('…')[1]) + '</b> (' + (hi - lo + 1) + ' item' + (hi - lo ? 's' : '') + ')</div>';
    return h;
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
    h += '</table>';
    if (pi && pj) h += '<div class="vz-sub vz-range">Outlined cell: row <b>' + esc(pi[0]) + ' = ' + pi[1] + '</b>, column <b>' + esc(pj[0]) + ' = ' + pj[1] + '</b></div>';
    return h;
  }

  function listHTML(nodes, refs) {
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
    ids.filter((id) => !done.has(id)).forEach(walk);
    const label = {};
    refs.forEach(([name, id]) => { (label[id] = label[id] || []).push(name); });
    let h = '';
    chains.forEach(({ chain, cycleTo, joinTo, endNull }) => {
      if (!chain.length) return;
      h += '<div class="vz-list">';
      chain.forEach((id, k) => {
        h += '<div class="vz-node' + (label[id] ? ' vz-pointed' : '') + '"><div class="vz-ptrs top">' + (label[id] || []).map((p) => '<span class="vz-ptr" data-flip="lptr:' + esc(p) + '">' + esc(p) + '</span>').join('') + '</div><div class="vz-nbox">' + esc(primText(nodes[id].val)) + '</div></div>';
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
      if (allPrim) return cellsHTML(v.items, ptrs, prevV && prevV.t === 'a' ? prevV.items : null, { owner: name });
      const grid = v.items.length >= 2 && v.items.every((r) => r.t === 'a' && r.items.length >= 2 && r.items.length === v.items[0].items.length && r.items.every(isPrim));
      if (grid && !QUEUEISH.test(name) && v.items.length <= 30 && v.items[0].items.length <= 30) return gridHTML(v.items, ptrs, prevV && prevV.t === 'a' ? prevV.items : null, colPtrs);
      const prevLen = prevV && prevV.t === 'a' ? prevV.items.length : null;
      return '<div class="vz-chips">' + (v.items.length ? v.items.map((x, i) => '<span class="vz-chip' + (prevLen !== null && i >= prevLen ? ' vz-chg' : '') + '">' + esc(primText(x)) + '</span>').join('') : '<span class="vz-empty">[ ] empty</span>') + '</div>';
    }
    if (v.t === 's') return '';
    if (v.t === 'set') return '<div class="vz-chips">' + (v.items.length ? v.items.map((x) => '<span class="vz-chip">' + esc(primText(x)) + '</span>').join('') : '<span class="vz-empty">{ } empty</span>') + '</div>';
    if (v.t === 'm') {
      const before = prevV && prevV.t === 'm' ? Object.fromEntries(prevV.entries.map(([a, b]) => [primText(a), primText(b)])) : null;
      return v.entries.length ? '<table class="vz-map">' + v.entries.map(([a, b]) => {
        const chg = before && before[primText(a)] !== primText(b);
        return '<tr class="' + (chg ? 'vz-chg' : '') + '"><td>' + esc(primText(a)) + '</td><td>→</td><td>' + esc(primText(b)) + '</td></tr>';
      }).join('') + '</table>' : '<span class="vz-empty">empty map</span>';
    }
    if (v.t === 'o') return '<div class="vz-obj">' + Object.entries(v.fields).map(([a, x]) => '<div class="vz-field"><span class="vz-fname">' + esc(a) + '</span>' + (isPrim(x) ? '<span class="vz-prim">' + esc(primText(x)) + '</span>' : valueHTML(a, x, prevV && prevV.fields && prevV.fields[a], indexPtrsForField(a))) + '</div>').join('') + '</div>';
    return '<span class="vz-prim">' + esc(primText(v)) + '</span>';
  }
  const indexPtrsForField = () => [];

  // ---- plain-English explanations ----
  const KIND_WORD = { if: 'if', loop: 'loop', ternary: '? :' };
  const sz = (v) => (v.t === 'a' ? v.len ?? v.items.length : v.t === 'm' ? v.entries.length : v.t === 'set' ? v.items.length : v.t === 's' ? v.v.length : null);
  const typeWord = (v) => (v.t === 'a' ? 'list' : v.t === 'm' ? 'map' : v.t === 'set' ? 'set' : v.t === 's' ? 'text' : v.t === 'ref' ? 'node' : v.t === 'o' ? 'object' : 'value');

  // Replace variables in a condition with their current values: "nums[m] > target" -> "5 > 3"
  function substitute(text, vars) {
    const val = (n) => vars[n];
    const ix = (b) => (/^\d+$/.test(b) ? +b : intOf(val(b)));
    // 2D first: grid[i][j]
    let out = text.replace(/\b([A-Za-z_$][\w$]*)\s*\[\s*([A-Za-z_$][\w$]*|\d+)\s*\]\s*\[\s*([A-Za-z_$][\w$]*|\d+)\s*\]/g, (m, a, b, c) => {
      const g = val(a), r = ix(b), col = ix(c);
      if (!g || g.t !== 'a' || r === null || r === undefined || col === null || col === undefined) return m;
      const row = g.items[r]; if (!row || row.t !== 'a') return m;
      return row.items[col] ? primText(row.items[col]) : 'undefined';
    });
    out = out.replace(/\b([A-Za-z_$][\w$]*)\s*\[\s*([A-Za-z_$][\w$]*|\d+)\s*\]/g, (m, a, b) => {
      const arr = val(a); if (!arr) return m;
      const idx = /^\d+$/.test(b) ? +b : intOf(val(b));
      if (idx === null || idx === undefined) return m;
      if (arr.t === 'a') return arr.items[idx] ? primText(arr.items[idx]) : 'undefined';
      if (arr.t === 's') return idx < arr.v.length ? JSON.stringify(arr.v[idx]) : 'undefined';
      return m;
    });
    out = out.replace(/\b([A-Za-z_$][\w$]*)\.length\b/g, (m, a) => { const v = val(a); const n = v && sz(v); return n === null || n === undefined ? m : String(n); });
    out = out.replace(/(^|[^\w$.'"])([A-Za-z_$][\w$]*)(?![\w$(])/g, (m, pre, a) => {
      if (/^(true|false|null|undefined|typeof|new|this|Math|Infinity|NaN)$/.test(a)) return m;
      const v = val(a);
      return v && (v.t === 'p' || v.t === 's') ? pre + primText(v) : m;
    });
    return out;
  }

  function describeChanges(prev, st) {
    const out = [];
    for (const [n, v] of Object.entries(st.vars)) {
      if (v.t === 'f' || n === 'this') continue;
      const pv = prev.vars[n];
      if (!pv || pv.t === 'u') { if (v.t !== 'u') out.push('<b>' + esc(n) + '</b> is created' + (isPrim(v) ? ' = <code>' + esc(primText(v)) + '</code>' : ' (a ' + typeWord(v) + (sz(v) !== null ? ' with ' + sz(v) + ' item' + (sz(v) === 1 ? '' : 's') : '') + ')')); continue; }
      if (isPrim(v) && isPrim(pv)) { if (primText(v) !== primText(pv)) out.push('<b>' + esc(n) + '</b> changes from <code>' + esc(primText(pv)) + '</code> to <code>' + esc(primText(v)) + '</code>'); continue; }
      if (v.t === 'ref' || pv.t === 'ref') {
        const a = pv.t === 'ref' ? primText((prev.nodes[pv.id] || {}).val) : primText(pv), b = v.t === 'ref' ? primText((st.nodes[v.id] || {}).val) : primText(v);
        if (pv.t !== v.t || pv.id !== v.id) out.push('<b>' + esc(n) + '</b> moves from node <code>' + esc(a) + '</code> to ' + (v.t === 'ref' ? 'node <code>' + esc(b) + '</code>' : '<code>' + esc(b) + '</code>'));
        continue;
      }
      if ((v.t === 'a' && pv.t === 'a') || (v.t === 's' && pv.t === 's')) {
        const A = v.t === 'a' ? v.items.map(primText) : [...v.v], B = pv.t === 'a' ? pv.items.map(primText) : [...pv.v];
        if (A.length > B.length && B.every((x, i) => x === A[i])) out.push('<code>' + esc(A.slice(B.length).join(', ')) + '</code> is added to the end of <b>' + esc(n) + '</b> (now ' + A.length + ' item' + (A.length === 1 ? '' : 's') + ')');
        else if (A.length < B.length && A.every((x, i) => x === B[i])) out.push('<code>' + esc(B.slice(A.length).join(', ')) + '</code> is removed from the end of <b>' + esc(n) + '</b>');
        else if (A.length < B.length && A.every((x, i) => x === B[i + B.length - A.length])) out.push('<code>' + esc(B.slice(0, B.length - A.length).join(', ')) + '</code> is removed from the front of <b>' + esc(n) + '</b>');
        else if (A.length === B.length) { A.forEach((x, i) => { if (x !== B[i]) out.push('<b>' + esc(n) + '[' + i + ']</b> changes from <code>' + esc(B[i]) + '</code> to <code>' + esc(x) + '</code>'); }); }
        else if (JSON.stringify(A) !== JSON.stringify(B)) out.push('<b>' + esc(n) + '</b> changes (now ' + A.length + ' items)');
        continue;
      }
      if (v.t === 'm' && pv.t === 'm') {
        const before = Object.fromEntries(pv.entries.map(([a, b]) => [primText(a), primText(b)]));
        v.entries.forEach(([a, b]) => { const ka = primText(a), vb = primText(b); if (!(ka in before)) out.push('<b>' + esc(n) + '</b> gets a new entry <code>' + esc(ka) + ' → ' + esc(vb) + '</code>'); else if (before[ka] !== vb) out.push('<b>' + esc(n) + '</b>: <code>' + esc(ka) + '</code> changes from <code>' + esc(before[ka]) + '</code> to <code>' + esc(vb) + '</code>'); });
        continue;
      }
      if (JSON.stringify(v) !== JSON.stringify(pv)) out.push('<b>' + esc(n) + '</b> changes');
    }
    // object fields (this.s, this.min ...)
    const tv = st.vars.this, tp = prev.vars.this;
    if (tv && tp && tv.t === 'o' && tp.t === 'o') {
      for (const [f, v] of Object.entries(tv.fields)) {
        const pv = tp.fields[f];
        if (!pv) { out.push('<b>this.' + esc(f) + '</b> is created'); continue; }
        if (primText(v) !== primText(pv)) {
          if (v.t === 'a' && pv.t === 'a' && v.items.length === pv.items.length + 1) out.push('<code>' + esc(primText(v.items[v.items.length - 1])) + '</code> is pushed onto <b>this.' + esc(f) + '</b>');
          else if (v.t === 'a' && pv.t === 'a' && v.items.length === pv.items.length - 1) out.push('an item is removed from <b>this.' + esc(f) + '</b>');
          else out.push('<b>this.' + esc(f) + '</b> changes from <code>' + esc(primText(pv)) + '</code> to <code>' + esc(primText(v)) + '</code>');
        }
      }
    }
    return out;
  }

  function explain(steps, k, lines) {
    const st = steps[k], prev = steps[k - 1];
    const L = (n) => (lines[n - 1] || '').trim();
    const parts = [];
    if (st.final) {
      parts.push('<div class="vz-x done">🎉 <b>Finished.</b> The function returned <code>' + esc(primText(st.ret)) + '</code>.</div>');
      return parts.join('');
    }
    if (k === 0 && !st.call) parts.push('<div class="vz-x">▶ The program starts. Each step runs one line; the highlighted line in the editor is the one about to run.</div>');
    // what the previous line did
    if (prev && !prev.final && prev.stack.length === st.stack.length && !st.call) {
      const ch = describeChanges(prev, st);
      if (prev.cond) { /* the decision was explained on the previous step */ }
      else if (ch.length) parts.push('<div class="vz-x did">✔ <span class="vz-xl">Line ' + prev.line + ' ran:</span> ' + ch.slice(0, 6).join('; ') + (ch.length > 6 ? '; …' : '') + '.</div>');
      else if (prev.kind === 'loop' && !prev.cond) parts.push('<div class="vz-x did">✔ <span class="vz-xl">Line ' + prev.line + ':</span> the loop moves on to its next item.</div>');
      else if (!prev.ret) parts.push('<div class="vz-x did">✔ <span class="vz-xl">Line ' + prev.line + ' ran</span> (no variable changed).</div>');
    }
    if (prev && prev.ret && st.stack.length < prev.stack.length) parts.push('<div class="vz-x ret">↩ Back in <b>' + esc(st.stack.length ? st.stack[st.stack.length - 1].name : 'the caller') + '</b>, which receives <code>' + esc(primText(prev.ret)) + '</code>.</div>');
    // the current step
    if (st.call) {
      const f = st.stack[st.stack.length - 1];
      parts.push('<div class="vz-x call">📞 <b>Calling ' + esc(st.call) + '</b>(' + esc(f ? f.args : '') + '). A new box is added to the call stack; it gets its own variables.' + (st.stack.length > 1 ? ' (' + (st.stack.length - 1) + ' call' + (st.stack.length > 2 ? 's are' : ' is') + ' waiting for it to finish.)' : '') + '</div>');
    } else if (st.cond) {
      const filled = substitute(st.cond.text, st.vars);
      const yes = st.cond.value;
      const what = st.kind === 'loop' ? (yes ? 'so the loop runs (again).' : 'so the loop stops and the code after it runs.')
        : st.kind === 'ternary' ? (yes ? 'so the value before <code>:</code> is used.' : 'so the value after <code>:</code> is used.')
        : (yes ? 'so the code inside the <code>if</code> runs.' : 'so the <code>if</code> block is skipped' + (/\belse\b/.test(lines.slice(st.line - 1, st.line + 12).join('\n')) ? ' (the <code>else</code> part runs if there is one).' : '.'));
      parts.push('<div class="vz-x cond">❓ <b>Check:</b> <code>' + esc(st.cond.text) + '</code>' + (filled !== st.cond.text ? ' → <code>' + esc(filled) + '</code>' : '') + ' → <span class="vz-ans ' + (yes ? 'yes' : 'no') + '">' + (yes ? 'true' : 'false') + '</span>, ' + what + '</div>');
    } else if (st.ret) {
      parts.push('<div class="vz-x ret">↩ <b>Return:</b> <code>' + esc(L(st.line)) + '</code> sends back <code>' + esc(primText(st.ret)) + '</code>' + (st.stack.length > 1 ? ' to <b>' + esc(st.stack[st.stack.length - 2].name) + '</b>' : '') + '.</div>');
    } else if (st.line) {
      const hint = { var: 'creates a variable', assign: 'updates a value', call: 'calls a function', loop: 'starts a loop', return: 'returns a value', break: 'leaves the loop', continue: 'jumps to the next loop round' }[st.kind];
      parts.push('<div class="vz-x next">➜ <b>Next:</b> line ' + st.line + ' <code>' + esc(L(st.line)) + '</code>' + (hint ? ' — ' + hint + '.' : '') + '</div>');
    }
    return parts.join('');
  }

  // ---- FLIP animation: slide pointer labels from their old position to the new one ----
  function snapshotFlip(root) {
    const m = new Map();
    root.querySelectorAll('[data-flip]').forEach((el) => m.set(el.dataset.flip, el.getBoundingClientRect()));
    return m;
  }
  function playFlip(root, before) {
    if (!before.size || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    root.querySelectorAll('[data-flip]').forEach((el) => {
      const r0 = before.get(el.dataset.flip); if (!r0) { el.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); return; }
      const r1 = el.getBoundingClientRect();
      const dx = r0.left - r1.left, dy = r0.top - r1.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
  }

  const LEGEND = '<div class="vz-legend">' +
    '<div><span class="vz-sw line"></span>Highlighted line in the editor = the line about to run</div>' +
    '<div><span class="vz-ptr">i</span> Pointer: a variable holding a position in the list (an index)</div>' +
    '<div><span class="vz-sw in"></span>Shaded cells = the range between two pointers (e.g. a sliding window, or l…r in binary search)</div>' +
    '<div><span class="vz-sw mid"></span>Purple cell = the middle position (m / mid)</div>' +
    '<div><span class="vz-sw chg"></span>Orange outline = changed in this step</div>' +
    '<div>❓ = a true/false check (if / loop condition), with the real values filled in</div>' +
    '<div>Call stack = functions that are running; the newest (bottom) is the one running now</div>' +
    '<div><span class="vz-bpdot"></span>Breakpoint: click a line number to pause there; ⏵ Continue jumps to the next one</div>' +
    '<div>Hover a variable name in the code to see its value at this step</div>' +
    '<div><span class="vz-bpdot cond"></span>Conditional breakpoint: right-click (or Shift+click) a line number; it pauses only when your condition is true</div>' +
    '<div><span class="vz-sw cold"></span>Grey line (Advanced on) = this line never ran with this input</div>' +
    '</div>';

  // ---- Debugger helpers ----
  // Turn recorded (serialized) values back into real JS values, so watch expressions can use them.
  function fromSer(v, nodes, py, memo) {
    memo = memo || {};
    if (!v) return undefined;
    switch (v.t) {
      case 'u': return undefined;
      case 'p': return v.v === 'Infinity' ? Infinity : v.v === '-Infinity' ? -Infinity : v.v === 'NaN' ? NaN : v.v;
      case 's': return v.v;
      case 'f': return function () {};
      case 'a': return v.items.map((x) => fromSer(x, nodes, py, memo));
      case 'set': return new Set(v.items.map((x) => fromSer(x, nodes, py, memo)));
      case 'm': {
        if (py) { const o = {}; v.entries.forEach(([a, b]) => { o[fromSer(a, nodes, py, memo)] = fromSer(b, nodes, py, memo); }); return o; }
        return new Map(v.entries.map(([a, b]) => [fromSer(a, nodes, py, memo), fromSer(b, nodes, py, memo)]));
      }
      case 'o': { const o = {}; Object.entries(v.fields).forEach(([a, b]) => { o[a] = fromSer(b, nodes, py, memo); }); return o; }
      case 'ref': {
        if (memo[v.id]) return memo[v.id];
        const n = nodes[v.id]; if (!n) return null;
        const o = memo[v.id] = { val: fromSer(n.val, nodes, py, memo), next: null };
        o.next = n.next == null ? null : fromSer({ t: 'ref', id: n.next }, nodes, py, memo);
        return o;
      }
    }
    return undefined;
  }
  function showVal(x, seen) {
    seen = seen || new Set();
    if (x === undefined) return 'undefined';
    if (x === null) return 'null';
    if (typeof x === 'string') return JSON.stringify(x);
    if (typeof x === 'number' || typeof x === 'boolean' || typeof x === 'bigint') return String(x);
    if (typeof x === 'function') return 'ƒ';
    if (seen.has(x)) return '↺';
    seen.add(x);
    if (Array.isArray(x)) return '[' + x.map((y) => showVal(y, seen)).join(', ') + ']';
    if (x instanceof Map) return 'Map{' + [...x].map(([a, b]) => showVal(a, seen) + ' => ' + showVal(b, seen)).join(', ') + '}';
    if (x instanceof Set) return 'Set{' + [...x].map((y) => showVal(y, seen)).join(', ') + '}';
    if ('val' in x && 'next' in x) { const a = []; let c = x; const s2 = new Set(); while (c && !s2.has(c) && a.length < 12) { s2.add(c); a.push(showVal(c.val)); c = c.next; } return a.join(' → ') + (c ? (s2.has(c) ? ' → ↺' : ' → …') : ' → null'); }
    return '{' + Object.entries(x).map(([a, b]) => a + ': ' + showVal(b, seen)).join(', ') + '}';
  }
  const PY_HELPERS = {
    len: (x) => (x == null ? 0 : x.length ?? x.size ?? Object.keys(x).length),
    abs: Math.abs, min: (...a) => Math.min(...(a.length === 1 ? a[0] : a)), max: (...a) => Math.max(...(a.length === 1 ? a[0] : a)),
    sum: (a) => [...a].reduce((x, y) => x + y, 0), str: (x) => String(x), int: (x) => Math.trunc(Number(x)),
    True: true, False: false, None: null,
  };
  function evalWatch(expr, st, py) {
    const scope = Object.create(null); // names not found here fall through to globals like Math
    const memo = {};
    Object.entries(st.vars).forEach(([n, v]) => { scope[n] = fromSer(v, st.nodes || {}, py, memo); });
    let src = expr;
    if (py) {
      Object.assign(scope, PY_HELPERS, Object.fromEntries(Object.entries(scope)));
      src = src.replace(/\bnot\b/g, '!').replace(/\band\b/g, '&&').replace(/\bor\b/g, '||');
    }
    if ('this' in scope) { scope.self = scope.self || scope['this']; src = src.replace(/\bthis\./g, 'self.'); }
    try {
      // eslint-disable-next-line no-new-func
      const f = new Function('__s', 'with (__s) { return (' + src + '\n); }');
      const value = f(scope);
      return { ok: true, value, text: showVal(value) };
    } catch (e) {
      return { ok: false, text: e instanceof ReferenceError ? e.message.replace(/ is not defined/, ' does not exist at this step') : e.message };
    }
  }

  // ---------------------------------------------------------------------------
  // Mount
  // ---------------------------------------------------------------------------
  function mount(opts) {
    const { container, cm, isPy, getInputs } = opts;
    const split = opts.split || null; // { enter(root), exit(root), isOn() }
    const pref = (k, d) => { try { const v = localStorage.getItem('vz:' + k); return v === null ? d : v === '1'; } catch (e) { return d; } };
    const setPref = (k, v) => { try { localStorage.setItem('vz:' + k, v ? '1' : '0'); } catch (e) {} };
    container.innerHTML = `
      <div class="vz-root">
      <div class="vz-bar">
        <label>Input <select class="vz-input"></select></label>
        <button class="btn small primary vz-run">◉ Visualize</button>
        ${split ? '<button class="btn small vz-split" title="Show the visualizer next to the code">◧ Beside the code</button>' : ''}
        <span class="vz-sep"></span>
        <div class="vz-ctrl">
          <button class="btn small vz-first" title="First step (Home)" aria-label="First step">⏮</button>
          <button class="btn small vz-prev" title="Previous step (←)" aria-label="Previous step">◀ Back</button>
          <button class="btn small vz-play" title="Play / pause (Space)">▶ Play</button>
          <button class="btn small vz-next" title="Next step (→)" aria-label="Next step">Next ▶</button>
          <button class="btn small vz-last" title="Last step (End)" aria-label="Last step">⏭</button>
        </div>
        <div class="vz-ctrl vz-dbg">
          <button class="btn small vz-rcont" title="Back to the previous breakpoint (Shift+F8)" aria-label="Back to the previous breakpoint">⇤</button>
          <button class="btn small vz-cont" title="Continue to the next breakpoint (F8)">⏵ Continue</button>
          <button class="btn small vz-over" title="Step over: next line in this function, skipping inside calls (F10)">↷ Over</button>
          <button class="btn small vz-into" title="Step into: go inside the function being called (F11)">↓ Into</button>
          <button class="btn small vz-out" title="Step out: run until this function returns (Shift+F11)">↑ Out</button>
        </div>
        <input type="range" class="vz-slider" min="0" max="0" value="0" aria-label="Step">
        <span class="vz-pos">0 / 0</span>
        <details class="vz-more"><summary class="btn small" title="Speed, explanations, debug tools and sharing">Options</summary><div class="vz-more-in">
        <label>Speed <select class="vz-speed"><option value="1400">Slow</option><option value="700" selected>Normal</option><option value="250">Fast</option><option value="70">Very fast</option></select></label>
        <label class="vz-check" title="Plain-English explanation of every step"><input type="checkbox" class="vz-opt-explain"> Explain steps</label>
        <label class="vz-check" title="Breakpoints, continue / step over / into / out, watches, line counts, value history and lines that never ran"><input type="checkbox" class="vz-opt-adv"> Debug tools</label>
        <button class="btn small vz-help" title="What do the colours and labels mean?">How to read this</button>
        ${opts.shareUrl ? '<button class="btn small vz-share" title="Copy a link that opens this question at this input and step">🔗 Share step</button>' : ''}
        </div></details>
      </div>
      <div class="vz-legend-wrap" hidden>${LEGEND}</div>
      <div class="vz-debug">
        <div class="vz-bps"></div>
        <form class="vz-wform"><input class="vz-winput" placeholder="👁 Watch an expression, e.g. ${isPy ? 'nums[i] + 1  or  len(stack)' : 'nums[i] + 1  or  map.get(x)'}" autocomplete="off" spellcheck="false"><button class="btn small" type="submit">Add watch</button></form>
        <div class="vz-wlist"></div>
      </div>
      <div class="vz-stale" hidden>✎ The code changed since this run, so the line highlight is paused. <button class="btn small vz-rerun">◉ Visualize again</button></div>
      <div class="vz-body"><div class="vz-hint">Pick an input and click <b>Visualize</b>. The code runs once and every line it executes is recorded, so you can step forward and back and watch the variables, pointers and data structures change. Edit the code first if you like.</div></div>
      </div>`;
    const rootEl = container.querySelector('.vz-root'); // may move (side-by-side), so query inside it
    const q = (s) => rootEl.querySelector(s);
    // small screens: the options fold behind one button; wide screens show them inline
    const more = q('.vz-more'); more.open = !matchMedia('(max-width: 700px)').matches;
    const body = q('.vz-body');
    q('.vz-opt-explain').checked = pref('explain', true);
    q('.vz-opt-adv').checked = pref('adv', false);
    const syncDbg = () => rootEl.classList.toggle('dbg-on', q('.vz-opt-adv').checked);
    syncDbg();
    // setting a breakpoint turns the debug tools on, so the controls that use it are visible
    const ensureDbg = () => { if (!q('.vz-opt-adv').checked) { q('.vz-opt-adv').checked = true; setPref('adv', true); syncDbg(); markCold(); if (steps.length) render(steps[k], steps[k - 1]); } };
    let note = '', steps = [], logs = [], k = 0, timer = null, marked = null, worker = null, killTimer = null, codeAtRun = '', lines = [];
    let pauseMsg = '';
    const watches = [];
    const bpHandles = new Set(); // CodeMirror line handles, so breakpoints follow the code when lines are added
    const bpCond = new Map(); // handle -> condition text (conditional breakpoints)
    let execLines = [], runDone = false, coldMarked = [], pendingStep = null;
    const tip = document.createElement('div'); tip.className = 'vz-tip'; tip.hidden = true; document.body.appendChild(tip);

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

    function unmark() { if (marked !== null) { cm.removeLineClass(marked, 'background', 'vz-line'); cm.removeLineClass(marked, 'gutter', 'vz-gutter'); marked = null; } }
    function go(i) {
      if (!steps.length) return;
      const from = k;
      k = Math.max(0, Math.min(steps.length - 1, i));
      q('.vz-slider').value = k;
      q('.vz-pos').textContent = (k + 1) + ' / ' + steps.length;
      const st = steps[k];
      unmark();
      if (st.line && cm.getValue() === codeAtRun) {
        marked = st.line - 1;
        cm.addLineClass(marked, 'background', 'vz-line');
        cm.addLineClass(marked, 'gutter', 'vz-gutter');
        // scroll only inside the editor (CodeMirror's scrollIntoView can also scroll the page)
        const info = cm.getScrollInfo(), top = cm.heightAtLine(marked, 'local');
        if (top < info.top + 40 || top > info.top + info.clientHeight - 60) cm.scrollTo(null, Math.max(0, top - info.clientHeight / 2));
      }
      const before = Math.abs(k - from) === 1 ? snapshotFlip(body) : new Map();
      render(st, steps[k - 1]);
      playFlip(body, before);
      renderDebug();
      pauseMsg = '';
    }

    // ---- breakpoints / stepping ----
    function bpLines() {
      const out = new Set();
      bpHandles.forEach((h) => { const n = cm.getLineNumber(h); if (n == null) bpHandles.delete(h); else out.add(n + 1); });
      return out;
    }
    function setBp(line0, on, cond) {
      const h = cm.getLineHandle(line0);
      if (!h) return;
      if (!on) { bpHandles.delete(h); bpCond.delete(h); cm.setGutterMarker(h, 'vz-bp-gutter', null); }
      else {
        bpHandles.add(h);
        ensureDbg();
        if (cond) bpCond.set(h, cond); else bpCond.delete(h);
        const d = document.createElement('div'); d.className = 'vz-bp' + (cond ? ' cond' : '');
        d.title = cond ? 'Pauses only when ' + cond + ' (right-click to edit, click to remove)' : 'Breakpoint (click to remove, right-click to add a condition)';
        cm.setGutterMarker(h, 'vz-bp-gutter', d);
      }
      renderDebug();
    }
    function toggleBp(line0) { setBp(line0, !bpHandles.has(cm.getLineHandle(line0))); }
    function editCond(line0) {
      const h = cm.getLineHandle(line0);
      const cur = bpCond.get(h) || '';
      const c = prompt('Pause on line ' + (line0 + 1) + ' only when this is true (leave empty for a normal breakpoint):\ne.g. ' + (isPy ? 'i == 3   or   len(stack) > 2' : 'i === 3   or   map.size > 2'), cur);
      if (c === null) return;
      setBp(line0, true, c.trim());
    }
    const condOf = (line) => { for (const h of bpHandles) if (cm.getLineNumber(h) === line - 1) return bpCond.get(h) || ''; return ''; };
    // A "hit" is the first step of a visit to a line (a for-header records its check right after its start).
    const isVisit = (j, set) => { const s = steps[j]; if (!s || !s.line || s.final || !set.has(s.line)) return false; const p = steps[j - 1]; return !(p && p.line === s.line && p.stack.length === s.stack.length); };
    const isHit = (j, set) => {
      if (!isVisit(j, set)) return false;
      const c = condOf(steps[j].line);
      if (!c) return true;
      const r = evalWatch(c, steps[j], isPy);
      return r.ok && !!r.value;
    };
    function hitCount(j) { let c = 0; const one = new Set([steps[j].line]); for (let x = 0; x <= j; x++) if (steps[x].line === steps[j].line && isVisit(x, one)) c++; return c; }
    function pauseAt(j, why) { pauseMsg = why; go(j); }
    function cont(dir) {
      if (!steps.length) return;
      stopPlay();
      const set = bpLines();
      if (!set.size) { pauseMsg = '<div class="vz-pause">No breakpoints yet. Click a line number in the code to add one (a red dot appears).</div>'; return dir > 0 ? go(steps.length - 1) : go(0); }
      if (codeAtRun !== cm.getValue()) { pauseMsg = '<div class="vz-pause">The code changed since this run. Click <b>Visualize</b> again so the breakpoints match.</div>'; return go(k); }
      for (let j = k + dir; j >= 0 && j < steps.length; j += dir) {
        if (isHit(j, set)) { const c = condOf(steps[j].line); return pauseAt(j, '<div class="vz-pause">⏸ Paused at the breakpoint on <b>line ' + steps[j].line + '</b> (visit #' + hitCount(j) + ')' + (c ? ', because <code>' + esc(c) + '</code> is true' : '') + '.</div>'); }
      }
      if (dir > 0) pauseAt(steps.length - 1, '<div class="vz-pause">▶ No more breakpoints were reached, so the run finished.</div>');
      else pauseAt(0, '<div class="vz-pause">No earlier breakpoint. Back at the start.</div>');
    }
    function stepOver() {
      if (!steps.length) return; stopPlay();
      const d = steps[k].stack.length, L = steps[k].line;
      let j = k + 1;
      while (j < steps.length - 1 && steps[j].line === L && steps[j].stack.length === d && !steps[j].final) j++;
      while (j < steps.length - 1 && steps[j].stack.length > d) j++;
      go(j);
    }
    function stepOut() {
      if (!steps.length) return; stopPlay();
      const d = steps[k].stack.length;
      let j = k + 1;
      while (j < steps.length - 1 && steps[j].stack.length >= d) j++;
      pauseMsg = d ? '<div class="vz-pause">↑ Stepped out of <b>' + esc(steps[k].stack[d - 1].name) + '</b>.</div>' : '';
      go(j);
    }

    function unmarkCold() { coldMarked.forEach((h) => { cm.removeLineClass(h, 'background', 'vz-cold'); cm.removeLineClass(h, 'gutter', 'vz-cold-g'); }); coldMarked = []; }
    function coldLines() {
      if (!runDone || !execLines.length) return [];
      const hit = new Set(steps.map((s) => s.line));
      return execLines.filter((l) => !hit.has(l));
    }
    function markCold() {
      unmarkCold();
      if (!q('.vz-opt-adv').checked || cm.getValue() !== codeAtRun) return;
      coldLines().forEach((l) => { const h = cm.getLineHandle(l - 1); if (h) { cm.addLineClass(h, 'background', 'vz-cold'); cm.addLineClass(h, 'gutter', 'vz-cold-g'); coldMarked.push(h); } });
    }

    function renderDebug() {
      const set = [...bpLines()].sort((a, b) => a - b);
      q('.vz-bps').innerHTML = '<span class="vz-h">🐞 Breakpoints</span>' + (set.length
        ? set.map((n) => { const c = condOf(n); return '<button class="vz-bpchip" data-ln="' + n + '" title="Click to remove · right-click to set a condition"><span class="vz-bpdot' + (c ? ' cond' : '') + '"></span>line ' + n + ' <code>' + esc((cm.getLine(n - 1) || '').trim().slice(0, 32)) + '</code>' + (c ? ' <b class="vz-bpc">when ' + esc(c) + '</b>' : '') + ' ✕</button>'; }).join('')
        : '<span class="vz-sub">none. Click a line number in the code to pause there (right-click for a condition), then use ⏵ Continue (F8).</span>');
      const st = steps[k];
      q('.vz-wlist').innerHTML = watches.map((w, i) => {
        const r = st ? evalWatch(w, st, isPy) : { ok: true, text: '(run Visualize first)' };
        return '<div class="vz-wrow"><code class="vz-wexpr">' + esc(w) + '</code><span class="vz-weq">=</span><code class="vz-wval' + (r.ok ? '' : ' err') + '">' + esc(r.text.length > 300 ? r.text.slice(0, 300) + '…' : r.text) + '</code><button class="vz-wdel" data-i="' + i + '" title="Remove">✕</button></div>';
      }).join('');
    }
    q('.vz-bps').onclick = (e) => { const b = e.target.closest('.vz-bpchip'); if (b) toggleBp(+b.dataset.ln - 1); };
    q('.vz-bps').oncontextmenu = (e) => { const b = e.target.closest('.vz-bpchip'); if (b) { e.preventDefault(); editCond(+b.dataset.ln - 1); } };
    q('.vz-wlist').onclick = (e) => { const b = e.target.closest('.vz-wdel'); if (b) { watches.splice(+b.dataset.i, 1); renderDebug(); } };
    q('.vz-wform').onsubmit = (e) => { e.preventDefault(); const i = q('.vz-winput'); const v = i.value.trim(); if (v && !watches.includes(v)) watches.push(v); i.value = ''; renderDebug(); };

    // breakpoint gutter
    const gut = cm.getOption('gutters') || [];
    if (!gut.includes('vz-bp-gutter')) cm.setOption('gutters', ['vz-bp-gutter', ...gut.filter((g) => g !== 'vz-bp-gutter'), ...(gut.includes('CodeMirror-linenumbers') ? [] : ['CodeMirror-linenumbers'])]);
    const onGutter = (_cm, line, _g, e) => { if (e && e.shiftKey) editCond(line); else toggleBp(line); };
    const onGutterMenu = (_cm, line, _g, e) => { e.preventDefault(); editCond(line); };
    cm.on('gutterClick', onGutter);
    cm.on('gutterContextMenu', onGutterMenu);

    // hover a variable in the editor -> its value at the current step
    const wrap = cm.getWrapperElement();
    const onMove = (e) => {
      if (!steps.length || cm.getValue() !== codeAtRun) { tip.hidden = true; return; }
      const pos = cm.coordsChar({ left: e.clientX, top: e.clientY }, 'window');
      const w = cm.findWordAt(pos), word = cm.getRange(w.anchor, w.head);
      const st = steps[k];
      const v = /^[A-Za-z_$][\w$]*$/.test(word) && st.vars[word];
      const box = cm.charCoords(w.anchor, 'window');
      if (!v || e.clientX < box.left - 2 || e.clientX > cm.charCoords(w.head, 'window').left + 2) { tip.hidden = true; return; }
      const txt = primText(v);
      tip.innerHTML = '<b>' + esc(word) + '</b> = <code>' + esc(txt.length > 400 ? txt.slice(0, 400) + '…' : txt) + '</code><span>at step ' + (k + 1) + ', line ' + st.line + '</span>';
      tip.hidden = false;
      tip.style.left = Math.min(e.clientX + 12, innerWidth - tip.offsetWidth - 8) + 'px';
      tip.style.top = (box.bottom + 6) + 'px';
    };
    const hideTip = () => { tip.hidden = true; };
    wrap.addEventListener('mousemove', onMove);
    wrap.addEventListener('mouseleave', hideTip);

    function advancedHTML() {
      const upto = steps.slice(0, k + 1);
      const hits = {};
      upto.forEach((s) => { if (s.line && !s.call) hits[s.line] = (hits[s.line] || 0) + 1; });
      const top = Object.entries(hits).sort((a, b) => b[1] - a[1]).slice(0, 8);
      const max = top.length ? top[0][1] : 1;
      const conds = upto.filter((s) => s.cond).length, calls = upto.filter((s) => s.call).length;
      const depth = Math.max(0, ...upto.map((s) => s.stack.length));
      let h = '<div class="vz-adv"><div class="vz-h">Run statistics <span class="vz-sub">(up to this step)</span></div><div class="vz-stats">' +
        '<div><b>' + (k + 1) + '</b><span>steps</span></div><div><b>' + conds + '</b><span>true/false checks</span></div><div><b>' + calls + '</b><span>function calls</span></div><div><b>' + depth + '</b><span>deepest call stack</span></div></div>';
      h += '<div class="vz-h">How many times each line ran</div><div class="vz-hits">' + top.map(([ln, c]) =>
        '<div class="vz-hit"><span class="vz-hl">line ' + ln + '</span><span class="vz-bar-o"><i style="width:' + Math.round((c / max) * 100) + '%"></i></span><b>' + c + '×</b><code>' + esc((lines[ln - 1] || '').trim().slice(0, 60)) + '</code></div>').join('') + '</div>';
      // history of each simple variable in the current function call
      const st = steps[k];
      const depthNow = st.stack.length;
      const names = Object.entries(st.vars).filter(([n, v]) => isPrim(v) && n !== 'this').map(([n]) => n);
      if (names.length) {
        h += '<div class="vz-h">Value history <span class="vz-sub">(this call, oldest → newest)</span></div><div class="vz-hist">';
        names.forEach((n) => {
          const seq = [];
          for (let j = k; j >= 0 && seq.length < 14; j--) {
            const s = steps[j];
            if (s.stack.length !== depthNow) { if (s.stack.length < depthNow) break; continue; }
            const v = s.vars[n]; if (!v) break;
            const t = primText(v); if (seq[0] !== t) seq.unshift(t);
          }
          h += '<div class="vz-hrow"><span>' + esc(n) + '</span>' + seq.map((t, i) => '<code class="' + (i === seq.length - 1 ? 'now' : '') + '">' + esc(t) + '</code>').join('<i>→</i>') + '</div>';
        });
        h += '</div>';
      }
      if (runDone && execLines.length) {
        const cold = coldLines();
        h += '<div class="vz-h">Lines that never ran <span class="vz-sub">(with this input, greyed out in the code)</span></div>' + (cold.length
          ? '<div class="vz-cold-list">' + cold.map((l) => '<div><span class="vz-hl">line ' + l + '</span><code>' + esc((lines[l - 1] || '').trim().slice(0, 70)) + '</code></div>').join('') + '</div>'
          : '<div class="vz-sub">Every line inside the functions ran at least once.</div>');
      } else if (steps.length) h += '<div class="vz-sub" style="margin:8px 0">“Lines that never ran” is shown only when the run finishes without an error or the step limit.</div>';
      h += '<details class="vz-raw"><summary>Raw data for this step</summary><pre>' + esc(JSON.stringify({ line: st.line, kind: st.kind, condition: st.cond, call: st.call, returns: st.ret ? primText(st.ret) : undefined, callStack: st.stack, variables: Object.fromEntries(Object.entries(st.vars).map(([n, v]) => [n, primText(v)])) }, null, 2)) + '</pre></details></div>';
      return h;
    }

    function render(st, prev) {
      const sameFrame = prev && prev.stack.length === st.stack.length;
      const lineText = st.line ? (lines[st.line - 1] || '').trim() : '';
      let h = '<div class="vz-now">';
      if (st.final) h += '<span class="vz-tag done">Finished</span> returned <code>' + esc(primText(st.ret)) + '</code>';
      else {
        h += '<span class="vz-tag">Line ' + st.line + '</span><code class="vz-code">' + esc(lineText) + '</code>';
        if (st.call) h += '<span class="vz-tag call">call ' + esc(st.call) + '()</span>';
        if (st.cond) h += '<span class="vz-tag ' + (st.cond.value ? 'ret' : 'no') + '">' + (st.cond.value ? 'true' : 'false') + '</span>';
        if (st.ret) h += '<span class="vz-tag ret">returns ' + esc(primText(st.ret)) + '</span>';
      }
      h += '</div>';
      if (q('.vz-opt-explain').checked) h += '<div class="vz-explain">' + explain(steps, k, lines) + '</div>';
      if (st.stack.length) {
        h += '<div class="vz-section"><div class="vz-h">Call stack <span class="vz-sub">(' + st.stack.length + ' running, newest last)</span></div><div class="vz-stack">' +
          st.stack.map((f, i) => '<div class="vz-frame' + (i === st.stack.length - 1 ? ' top' : '') + '">' + esc(f.name) + '(' + esc(f.args) + ')' + (i === st.stack.length - 1 ? '<span class="vz-sub"> ← running now</span>' : '<span class="vz-sub"> ← waiting</span>') + '</div>').join('') + '</div></div>';
      }
      const entries = Object.entries(st.vars).filter(([, v]) => v.t !== 'f');
      const ints = entries.filter(([, v]) => intOf(v) !== null).map(([n, v]) => [n, intOf(v)]);
      const ptrsFor = (name) => { const u = indexVars(codeAtRun, name); return { row: ints.filter(([n]) => u.row.has(n)), col: ints.filter(([n]) => u.col.has(n)) }; };
      const allIdx = new Set(); entries.forEach(([n]) => { const u = indexVars(codeAtRun, n); u.row.forEach((x) => allIdx.add(x)); u.col.forEach((x) => allIdx.add(x)); });
      const refs = entries.filter(([, v]) => v.t === 'ref').map(([n, v]) => [n, v.id]);
      const nullRefs = entries.filter(([n, v]) => v.t === 'p' && v.v === null).map(([n]) => n);
      if (Object.keys(st.nodes || {}).length) {
        h += '<div class="vz-section"><div class="vz-h">Linked list</div>' + listHTML(st.nodes, refs) +
          (nullRefs.length ? '<div class="vz-sub">pointing to null (nothing): ' + nullRefs.map(esc).join(', ') + '</div>' : '') + '</div>';
      }
      const prims = entries.filter(([n, v]) => isPrim(v) && !(v.t === 's' && v.v.length > 1 && ptrsFor(n).row.length));
      const big = entries.filter(([, v]) => !prims.some(([, pv]) => pv === v) && v.t !== 'ref');
      if (prims.length || refs.length) {
        h += '<div class="vz-section"><div class="vz-h">Variables</div><div class="vz-prims">' +
          prims.map(([n, v]) => {
            const pv = sameFrame && prev.vars[n];
            const chg = sameFrame && (!pv || primText(pv) !== primText(v));
            return '<div class="vz-pv' + (chg ? ' vz-chg' : '') + (allIdx.has(n) && intOf(v) !== null ? ' ptr' : '') + '"><span>' + esc(n) + '</span><b>' + esc(primText(v)) + '</b>' + (chg && pv ? '<s>' + esc(primText(pv)) + '</s>' : '') + '</div>';
          }).join('') +
          refs.map(([n, id]) => '<div class="vz-pv ptr"><span>' + esc(n) + '</span><b>→ node ' + esc(primText((st.nodes[id] || {}).val)) + '</b></div>').join('') +
          '</div></div>';
      }
      big.forEach(([n, v]) => {
        const pv = sameFrame ? prev.vars[n] : null;
        let vis;
        const pp = ptrsFor(n);
        if (v.t === 's') vis = cellsHTML([...v.v].map((c) => ({ t: 's', v: c })), pp.row, pv && pv.t === 's' ? [...pv.v].map((c) => ({ t: 's', v: c })) : null, { owner: n });
        else vis = valueHTML(n, v, pv, pp.row, pp.col);
        const tag = v.t === 'a' ? 'list · ' + (v.len ?? v.items.length) + ' items' : v.t === 'm' ? 'map · ' + v.entries.length + ' entries' : v.t === 'set' ? 'set · ' + v.items.length : v.t === 's' ? 'text · ' + v.v.length + ' characters' : v.t === 'o' ? (n === 'this' ? 'the object this method belongs to' : (v.cls || 'object')) : '';
        h += '<div class="vz-section"><div class="vz-h"><span class="vz-name">' + esc(n) + '</span> <span class="vz-sub">' + esc(tag) + '</span></div>' + vis + '</div>';
      });
      const out = logs.filter((l) => l.step <= k).map((l) => l.text).join('');
      if (out) h += '<div class="vz-section"><div class="vz-h">Output so far</div><pre class="vz-out">' + esc(out.replace(/\n$/, '')) + '</pre></div>';
      if (q('.vz-opt-adv').checked) h += advancedHTML();
      body.innerHTML = note + pauseMsg + '<div class="vz-step">' + h + '</div>';
    }

    function setBusy(b) { q('.vz-run').disabled = b; q('.vz-run').textContent = b ? 'Running…' : '◉ Visualize'; }
    function finishRun(msg) {
      clearTimeout(killTimer);
      setBusy(false);
      steps = msg.steps || []; logs = msg.logs || []; k = 0;
      execLines = msg.exec || []; runDone = !msg.error && !msg.truncated && steps.length > 0 && !!steps[steps.length - 1].final;
      q('.vz-stale').hidden = true;
      lines = codeAtRun.split('\n');
      q('.vz-slider').max = Math.max(0, steps.length - 1);
      note = '';
      if (msg.error) note += '<div class="vz-note err">' + esc(msg.error) + (steps.length ? ' (showing the steps up to the error)' : '') + '</div>';
      if (msg.truncated) note += '<div class="vz-note">Stopped recording after ' + MAX_STEPS + ' steps. Use a smaller input to see the whole run.</div>';
      if (!steps.length) {
        body.innerHTML = note + '<div class="vz-hint">No steps were recorded. ' + (q('.vz-input').value === 'whole' ? 'This file only defines functions. Pick a test case as the input, or add a call at the end of the code.' : '') + '</div>';
        q('.vz-pos').textContent = '0 / 0';
        return;
      }
      markCold();
      if (pendingStep != null) { const s = pendingStep; pendingStep = null; return go(Math.min(steps.length - 1, Math.max(0, s - 1))); }
      if (bpLines().size) { k = 0; cont(1); if (k === steps.length - 1 && !isHit(k, bpLines())) { pauseMsg = '<div class="vz-pause">None of your breakpoints were reached with this input, so you are seeing the end of the run.</div>'; go(k); } }
      else go(0);
    }

    function run() {
      stopPlay(); unmark(); unmarkCold(); runDone = false;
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
      if (split && !split.isOn() && (!split.available || split.available()) && pref('split', true)) setSplit(true);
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

    function setSplit(on) {
      if (!split) return;
      if (on) split.enter(rootEl); else split.exit(rootEl);
      const b = q('.vz-split'); if (b) { b.textContent = on ? '⬓ Below the code' : '◧ Beside the code'; b.classList.toggle('active', on); }
    }
    if (split) q('.vz-split').onclick = () => { const on = !split.isOn(); setPref('split', on); setSplit(on); };
    if (split && split.available) { const fit = () => { const ok = split.available(); q('.vz-split').hidden = !ok; if (!ok && split.isOn()) setSplit(false); }; fit(); addEventListener('resize', fit); }

    q('.vz-run').onclick = run;
    q('.vz-first').onclick = () => { stopPlay(); go(0); };
    q('.vz-prev').onclick = () => { stopPlay(); go(k - 1); };
    q('.vz-next').onclick = () => { stopPlay(); go(k + 1); };
    q('.vz-last').onclick = () => { stopPlay(); go(steps.length - 1); };
    q('.vz-play').onclick = play;
    q('.vz-cont').onclick = () => cont(1);
    q('.vz-rcont').onclick = () => cont(-1);
    q('.vz-over').onclick = stepOver;
    q('.vz-into').onclick = () => { stopPlay(); go(k + 1); };
    q('.vz-out').onclick = stepOut;
    q('.vz-slider').oninput = (e) => { stopPlay(); go(+e.target.value); };
    q('.vz-opt-explain').onchange = (e) => { setPref('explain', e.target.checked); if (steps.length) render(steps[k], steps[k - 1]); };
    q('.vz-opt-adv').onchange = (e) => { setPref('adv', e.target.checked); syncDbg(); markCold(); if (steps.length) render(steps[k], steps[k - 1]); };
    q('.vz-rerun').onclick = () => run();
    if (opts.shareUrl) q('.vz-share').onclick = async () => {
      const b = q('.vz-share');
      const sel = q('.vz-input').value;
      const bps = [...bpLines()].sort((a, c) => a - c).map((n) => { const c = condOf(n); return c ? n + ':' + c : String(n); });
      const url = opts.shareUrl({ input: sel === 'whole' ? 'whole' : +sel, step: steps.length ? k + 1 : 0, bps });
      try { await navigator.clipboard.writeText(url); b.textContent = '✓ Link copied'; } catch (e) { prompt('Copy this link:', url); }
      setTimeout(() => { b.textContent = '🔗 Share step'; }, 1800);
    };
    q('.vz-help').onclick = () => { const w = q('.vz-legend-wrap'); w.hidden = !w.hidden; };
    const onKey = (e) => {
      if (!rootEl.offsetParent || !steps.length) return;
      if (e.key === 'F8') { e.preventDefault(); return cont(e.shiftKey ? -1 : 1); }
      if (e.key === 'F10') { e.preventDefault(); return stepOver(); }
      if (e.key === 'F11') { e.preventDefault(); return e.shiftKey ? stepOut() : (stopPlay(), go(k + 1)); }
      const t = e.target;
      if (t.closest && (t.closest('.CodeMirror') || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); stopPlay(); go(k + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stopPlay(); go(k - 1); }
      else if (e.key === 'Home') { e.preventDefault(); stopPlay(); go(0); }
      else if (e.key === 'End') { e.preventDefault(); stopPlay(); go(steps.length - 1); }
      else if (e.key === ' ') { e.preventDefault(); play(); }
    };
    document.addEventListener('keydown', onKey);
    const onChange = () => {
      const stale = steps.length > 0 && cm.getValue() !== codeAtRun;
      q('.vz-stale').hidden = !stale;
      if (stale) { unmark(); unmarkCold(); tip.hidden = true; }
      else if (steps.length && marked === null) { go(k); markCold(); }
    };
    cm.on('change', onChange);
    refreshInputs();
    renderDebug();

    return {
      refreshInputs,
      run,
      setSplit,
      // restore a shared state: { input: index | 'whole', step, bps: ['41', '45:i === 3'] }
      restore(state) {
        (state.bps || []).forEach((b) => { const m = String(b).match(/^(\d+)(?::(.*))?$/); if (m && +m[1] >= 1 && +m[1] <= cm.lineCount()) setBp(+m[1] - 1, true, (m[2] || '').trim()); });
        refreshInputs();
        if (state.input != null) { const sel = q('.vz-input'); const v = String(state.input); if ([...sel.options].some((o) => o.value === v)) sel.value = v; }
        pendingStep = state.step > 0 ? state.step : null;
        run();
      },
      destroy() { cm.off('change', onChange); cm.off('gutterContextMenu', onGutterMenu); unmarkCold(); cm.off('gutterClick', onGutter); wrap.removeEventListener('mousemove', onMove); wrap.removeEventListener('mouseleave', hideTip); tip.remove(); bpHandles.forEach((h) => cm.setGutterMarker(h, 'vz-bp-gutter', null)); stopPlay(); unmark(); clearTimeout(killTimer); document.removeEventListener('keydown', onKey); if (worker && worker !== pyWorker) worker.terminate(); if (split && split.isOn()) split.exit(rootEl); },
    };
  }

  // Record a run without any UI (used by "Compare approaches"). Resolves to { steps, logs, error, truncated }.
  let cmpPy = null, cmpPyQueue = Promise.resolve();
  function trace(code, isPy, input) {
    const once = (w, keep) => new Promise((resolve) => {
      let timer = null;
      const done = (res) => { clearTimeout(timer); if (!keep) w.terminate(); resolve(res); };
      const arm = () => { timer = setTimeout(() => { w.terminate(); if (keep) cmpPy = null; resolve({ steps: [], logs: [], error: 'Stopped: took longer than ' + TIMEOUT_MS / 1000 + 's (possible infinite loop).' }); }, TIMEOUT_MS); };
      w.onmessage = (e) => { if (e.data.kind === 'ready') { arm(); return; } if (e.data.kind === 'trace') done(e.data); };
      w.onerror = (e) => { e.preventDefault(); done({ steps: [], logs: [], error: e.message || 'Worker error' }); };
      if (!keep || w.__ready) arm();
      w.postMessage({ code, input });
    });
    if (!isPy) { if (!jsUrl) jsUrl = workerUrl(jsTracerWorker, [ACORN_URL, MAX_STEPS]); return once(new Worker(jsUrl), false); }
    if (!pyUrl) pyUrl = workerUrl(pyTracerWorker, [PYODIDE_URL, PY_TRACE, MAX_STEPS]);
    const p = cmpPyQueue.then(() => { if (!cmpPy) cmpPy = new Worker(pyUrl); return once(cmpPy, true).then((r) => { if (cmpPy) cmpPy.__ready = true; return r; }); });
    cmpPyQueue = p.catch(() => {});
    return p;
  }
  // Start loading Pyodide in the background so the first Python visualize is faster.
  function preload(isPy) {
    if (!isPy || pyWorker) return;
    if (!pyUrl) pyUrl = workerUrl(pyTracerWorker, [PYODIDE_URL, PY_TRACE, MAX_STEPS]);
    pyWorker = new Worker(pyUrl); pyReady = false;
    pyWorker.onmessage = (e) => { if (e.data.kind === 'ready') pyReady = true; };
  }

  window.Visualizer = { mount, trace, preload, valueText: primText, MAX_STEPS };
})();
