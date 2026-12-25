/*
 * LeetCode-style setups for questions whose input LeetCode prepares before calling
 * the solution (a cycle built from `pos`, a hidden `guess()` / `isBadVersion()`, two
 * lists that share nodes, ...). Used by the test runner and the visualizer.
 *
 * Each setup:
 *   name      shown in the UI
 *   match     (code) => true when this setup applies (checked on the code in the editor)
 *   fn        name of the function in the solution to call
 *   params    the LeetCode input names, in order (what the user types in Input)
 *   expected  optional (text) => value, turns LeetCode's "Output:" text into a comparable value
 *   run       (fn, args, h) => result; runs inside the worker. h.toList(array) builds a ListNode
 *             list. Must be self-contained: it is sent to the worker as source text.
 */
(function () {
  'use strict';

  window.DSA_SETUPS = [
    {
      name: 'Linked list with a cycle (pos)',
      match: (code) => /\bhasCycle\b/.test(code),
      fn: 'hasCycle',
      params: ['head', 'pos'],
      run: function (fn, args, h) {
        const values = args[0], pos = args[1];
        const head = h.toList(values);
        if (pos >= 0) {
          let tail = null, target = null, i = 0;
          for (let c = head; c; c = c.next, i++) { if (i === pos) target = c; tail = c; }
          if (tail) tail.next = target; // connect the last node back to node `pos`
        }
        return fn(head);
      },
    },
    {
      name: 'Two lists that share nodes (intersection)',
      match: (code) => /\bgetIntersectionNode\b/.test(code),
      fn: 'getIntersectionNode',
      params: ['intersectVal', 'listA', 'listB', 'skipA', 'skipB'],
      expected: (text) => {
        const m = String(text).match(/Intersected at '([^']*)'/i);
        if (m) return isNaN(+m[1]) ? m[1] : +m[1];
        if (/No intersection/i.test(text)) return null;
        return undefined;
      },
      run: function (fn, args, h) {
        const [intersectVal, listA, listB, skipA, skipB] = args;
        const headA = h.toList(listA);
        let headB;
        if (intersectVal === 0) headB = h.toList(listB);
        else {
          let shared = headA;
          for (let i = 0; i < skipA; i++) shared = shared.next; // node where the lists meet
          headB = h.toList(listB.slice(0, skipB));
          if (!headB) headB = shared;
          else { let t = headB; while (t.next) t = t.next; t.next = shared; }
        }
        const node = fn(headA, headB);
        return node ? node.val : null; // LeetCode reports the value of the shared node
      },
    },
    {
      name: 'Hidden guess(num) API',
      match: (code) => /\bguessNumber\b/.test(code),
      fn: 'guessNumber',
      params: ['n', 'pick'],
      run: function (fn, args) {
        const [n, pick] = args;
        // LeetCode's API: -1 if num is higher than pick, 1 if lower, 0 if equal
        self.guess = (num) => (num > pick ? -1 : num < pick ? 1 : 0);
        return fn(n);
      },
    },
    {
      name: 'Hidden isBadVersion(version) API',
      match: (code) => /\bisBadVersion\b/.test(code) && /\bsolution\b/.test(code),
      fn: 'solution',
      params: ['n', 'bad'],
      run: function (fn, args) {
        const [n, bad] = args;
        const isBadVersion = (v) => v >= bad;
        return fn(isBadVersion)(n);
      },
    },
  ];
})();
