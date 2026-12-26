# DSA Follow Guide

A roadmap and progress log for this repo. Update it with every push.

## Roadmap

| # | Topic | JavaScript | Python | Status |
|---|-------|-----------|--------|--------|
| 1 | Warm Up (loops, patterns, digits) | 7 | 1 | ✅ Done (JS) |
| 2 | Arrays (Easy–Medium) | 9 | 0 | ✅ Done (JS) |
| 3 | Recursion | 5 | 0 | ✅ Done (JS) |
| 4 | Searching & Sorting | 6 | 0 | ✅ Done (JS) |
| 5 | Linked List | 17 | 0 | ✅ Done (JS) |
| 6 | Strings (Easy–Medium) | 12 | 0 | ✅ Done (JS) |
| 7 | Stack & Queues | 11 | 0 | ✅ Done (JS) |
| 8 | Binary Search | 10 | 0 | ✅ Done (JS) |
| 9 | Two Pointers & Sliding Window | 13 | 0 | ✅ Done (JS) |

Status key: 🟡 In progress · ✅ Done. Add a new row when you start a topic. The # matches the folder's number prefix.

## Key patterns learned

- **Two pointers**: remove duplicates, move zeros, valid palindrome, is subsequence
- **Two pointers from both ends**: two sum II (sorted input), container with most water, 3Sum (sort, then two pointers for each element)
- **Two pointers switching lists**: intersection of two linked lists (each pointer moves to the other list's head at the end)
- **Hash map lookup**: two sum (store value → index, check for target - value)
- **KMP (LPS array)**: index of the first occurrence in a string
- **Prefix and suffix max arrays**: trapping rain water
- **Sliding window (variable size)**: longest substring without repeating characters, longest repeating character replacement
- **Sliding window (fixed size)**: permutation in a string (letter counts), sliding window maximum
- **Monotonic deque**: sliding window maximum
- **Fast and slow pointers (Floyd)**: linked list cycle, middle of a linked list
- **Dummy node**: remove elements, merge sorted lists, add two numbers
- **Monotonic stack**: next greater element, daily temperatures
- **Multi-source BFS with a queue**: rotting oranges
- **Binary search on a rotated sorted array** (check which half is sorted): search in rotated sorted array, find minimum in rotated sorted array
- **Binary search for a boundary** (`while (l < r)`, shrink to the first/last valid index): first bad version, first and last position, find peak element, peak index in mountain array, single element in a sorted array, K closest elements

## Binary search: `while (l <= r)` vs `while (l < r)`

| | `while (l <= r)` | `while (l < r)` |
|---|---|---|
| **Use it when** | You are looking for an **exact target** that may not exist | You are looking for a **position/boundary** that always exists (first true, peak, minimum) |
| **Search space** | `[l, r]`, which becomes empty when `l > r` | `[l, r]`, which shrinks to one element when `l === r` |
| **Updates** | `l = m + 1` and `r = m - 1` (m is already checked, so drop it) | One side keeps `m`: `r = m` or `l = m` (m could still be the answer) |
| **Answer** | Return `m` inside the loop when found; after the loop it is "not found" (`-1`) or a value taken from `l`/`r` | After the loop, `l === r` is the answer |
| **In this repo** | `2_binarySearch`, `1_squareRootOfX` (returns `end` after the loop), `2_guessNumberHighOrLow`, `3_searchInRotatedSortedArray`, `6_findMinInRotatedSortedArray` | `4_firstBadVersion`, `5_findPeakElement`, `7_findFirstAndLastPosInSortedArray` (first version), `8_findIndexInMountainArray`, `9_singleElementInSortedArray`, `10_findKClosestElement` |

**Rules of thumb**

1. Ask whether you can stop as soon as you hit the target. If you can, use `l <= r` with `m ± 1`. If you need the first or last position where a condition holds, use `l < r`.
2. With `l < r`, match the rounding of `m` to the side that keeps `m`:
   - `r = m` → `m = l + Math.floor((r - l) / 2)` (rounds down)
   - `l = m` → `m = l + Math.ceil((r - l) / 2)` (rounds up). Rounding down here would loop forever when `r = l + 1`, because `m === l`. See the last-position loop in `7_findFirstAndLastPosInSortedArray` and `8_findIndexInMountainArray`.
3. With `l < r`, `m` is always less than `r`, so reading `nums[m + 1]` is safe (`5_findPeakElement`, `9_singleElementInSortedArray`). With `l <= r`, `m` can equal `r`, so `nums[m + 1]` can go out of bounds.
4. Write `m = l + Math.floor((r - l) / 2)` instead of `(l + r) / 2` to avoid overflow in languages with fixed-size integers. In JavaScript both work.
5. If the answer must exist but the loop can end without returning (`l <= r` style), decide what `l` and `r` mean after the loop. In `1_squareRootOfX`, `end` is the largest number whose square is at most `x`.

## Progress log

Newest entries first. Add one entry per push.

| Date | Topic | Added / Changed |
|------|-------|-----------------|
| 2026-12-26 | Site | Code suggestions in the editor: while typing, a list of keywords, built-ins and names from the code that narrows as you type (Ma → Math, Map); after a dot, members (Math. → abs, max, min …; heapq. → heappush …; list / string / Map methods when the type is known); Enter or Tab accepts, Ctrl + Space opens it any time, and "Code suggestions" in the ⋯ menu turns it on / off |
| 2026-12-26 | Site | Test cases scroll in one place: on wide screens the output panel scrolls (taller by default, 45%), on narrower screens the page scrolls, so the last case is always reachable; the page no longer overflows by a few pixels; the phone Run / Tests / Visualize bar now shows in the Problem view too |
| 2026-12-26 | Site | Error line highlighted in the editor with the message under it (JS and Python, run and tests); failed tests show a diff of output vs expected and a "Visualize this case" button; Problem / Code switch on phones; keyboard shortcuts sheet (`?`); export / import / reset progress; theme follows the system until chosen; JS / Python switch on questions that exist in both; accessibility fixes from an axe audit (contrast, labels, ARIA); home, topic and pattern pages render before the editor libraries load (Lighthouse home: FCP 3.1 s → 2.3 s, LCP 4.3 s → 3.6 s) |
| 2026-12-26 | Site | Learner-facing home page (Start here / Continue / Patterns), topic pages, patterns index, Ctrl/⌘ + K quick search, progress tracking in the browser (solved / attempted), practice hints, first-visit tour, code text size; corrected display titles and LeetCode difficulty from `scripts/display-names.json` (README index gets a Difficulty column and LeetCode links); icons instead of emoji, phone run bar, folded visualizer options on phones, loading placeholders, OG meta, Python loading status, deferred scripts; fixed typing `/` in the editor jumping to search |
| 2026-12-26 | Site | Question page redesign: two panes (Problem / Solution / Complexity / Approaches tabs on the left, editor with Console / Tests / Visualizer on the right) with draggable dividers; examples shown as cards and constraints as a list; "Visualize this example" buttons; the visualizer opens in the left pane beside the code; one primary Run button, Stop only while running; debugger controls behind "Debug tools"; keyboard focus outlines and solid high-contrast buttons |
| 2026-12-26 | Site | "Measure growth": estimates time and space complexity from runs on growing inputs (docs/growth.js) and compares it with the Complexity line; the default test function is now the main one (matched to the example's argument names, else the one no other function calls) |
| 2026-12-26 | Site | Complexity line in every JS solution (shown on the site and in the README index), compare approaches, practice mode, share-a-step links, pattern pages, conditional breakpoints, lines that never ran, Python preloading; tests for in-place problems (`arr = [...]`, `2, nums = [1,2,_]`), auto "Ignore order", LeetCode examples added to 9 statements |
| 2026-12-26 | Site | Visualizer: side-by-side view next to the code, collapsible sidebar, plain-English explanation of each step (conditions shown with real values), animated pointers, colour legend, Advanced panel (line counts, value history, raw data), debugger (breakpoints, continue / step over / into / out, watch expressions, hover a variable to see its value) |
| 2026-12-26 | Site | Tests and visualizer now support LeetCode design problems (MyStack, MyQueue, MinStack) and LeetCode setups in docs/setups.js (linked list cycle, intersection, guess number, first bad version) |
| 2026-12-26 | Site | Added a step-by-step visualizer for every question (docs/visualizer.js + visualizer.css): line highlight, variables, array pointers and ranges, grids, linked lists, maps/sets, call stack |
| 2026-12-26 | Two Pointers & Sliding Window | Added 13 questions: two sum, two sum II, is subsequence, first occurrence in a string (brute force and KMP), intersection of two linked lists, container with most water, 3Sum, trapping rain water, longest substring without repeating characters, longest repeating character replacement, permutation in a string, sliding window maximum |
| 2026-12-22 | Structure | Numbered topic folders in course order (1_Warm_Up … 8_Binary_Search_Algorithum); renamed Basic_Question to Warm_Up |
| 2026-12-22 | Guide | Added notes on when to use `while (l <= r)` vs `while (l < r)` in binary search |
| 2026-12-22 | Binary Search | Added 10 questions: sqrt(x), guess number, search in rotated sorted array, first bad version, find peak element, find min in rotated sorted array, first and last position, peak index in mountain array, single element in sorted array, find K closest elements |
| 2026-12-20 | Site | Fixed stale code after a push: the site now loads code pinned to the latest commit |
| 2026-12-20 | Statements | Added problem statements to 23 JS files: 8 from LeetCode (26, 27, 203, 19, 231, 509, 704, 225) and 15 custom ones (Basic, Recursion, Searching & Sorting) |
| 2026-12-20 | Site | Added test cases (input / expected / stdout per case, pre-filled from problem examples) and a refreshed modern UI |
| 2026-12-20 | Site | Added an editable code runner with a console (JavaScript in a Web Worker, Python via Pyodide) |
| 2026-12-20 | Site | Added a GitHub Pages site (docs/) for browsing the solutions, linked from the README |
| 2026-12-20 | Guide | Marked Recursion and Stack & Queues done; removed topics not started yet |
| 2026-12-20 | Setup | Initial push with 68 solutions across 7 JS topics and 1 Python topic. Added README, guide and index script. |
