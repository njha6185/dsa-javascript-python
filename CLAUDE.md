# CLAUDE.md

Site: https://njha6185.github.io/dsa-javascript-python/ (GitHub Pages, served from `main` /docs)

Personal DSA practice repo (JavaScript + Python). Remote: https://github.com/njha6185/dsa-javascript-python

## Every time questions are added or changed, before committing:

1. Add each new question to `scripts/display-names.json` (display title; for LeetCode problems also `lc` slug and LeetCode's official difficulty, confirmed with the user; custom questions get no difficulty). File names stay as they are; typos are fixed only in the display title. Then run `node scripts/update-readme.js`. The pre-commit hook (`.githooks/pre-commit`, enabled with `git config core.hooksPath .githooks`) enforces this: it runs `update-readme.js --strict`, blocks the commit if a question is missing from display-names.json (or has `lc` without `difficulty`), and stages the regenerated README.md and docs/questions.json. It regenerates the README index and `docs/questions.json`, which the GitHub Pages site reads. Never hand-edit between the INDEX markers or in questions.json.
2. Update `GUIDE.md`:
   - Add a progress-log row (date, topic, what was added) at the top of the log table.
   - Update the roadmap counts and status for the topic. Add a new roadmap row if the topic is new.
   - Add any new pattern learned to "Key patterns learned", and add it to the `PATTERNS` list in `docs/index.html` as well. Include only patterns actually used in the code.
3. If a new topic folder was added, update the structure tree in `README.md` and, if needed, the topic `ICONS` map and any `PATTERNS` paths in `docs/index.html`. If folders are renamed, update the `PATTERNS` paths too.
4. Commit and push to `origin main`.

## Site files

- `docs/index.html`: page, runner, test cases.
- `docs/visualizer.js` + `docs/visualizer.css`: step-by-step visualizer, a separate module mounted from index.html (`Visualizer.mount`). Change visualizer behaviour there, not in index.html. It also holds the debugger (breakpoints in the editor gutter, continue / step over / into / out, watches), which works on the recorded steps. index.html passes a `split` object so the visualizer can open in the question page's left pane, next to the code (wide screens only). The debugger controls show when "Debug tools" is ticked or a breakpoint is set.
- `docs/growth.js`: "Measure growth" under each question's Complexity line. It grows a test case's input, counts steps and memory with the tracer's count-only mode (`Visualizer.trace(..., { countOnly: true })`), fits a curve and compares it with the Complexity line. It is an estimate; the Complexity line stays the reviewed answer.
- `docs/complete.js`: code suggestions in the editor (CodeMirror show-hint add-on): keywords, built-ins and names in the code while typing; members after a dot (`Math.` from the browser's real `Math`, Python modules such as `math.` / `heapq.` from fixed lists, list / string / Map methods when the type is known from JSDoc, type hints or `= []`). Ctrl + Space opens it any time; "Code suggestions" in the ⋯ menu turns suggestions while typing on / off (localStorage `code-hints`).
- `docs/setups.js`: LeetCode setups for questions whose input LeetCode prepares before calling the solution (cycle from `pos`, hidden `guess()` / `isBadVersion()`, intersecting lists). Each setup matches on the code, not the file path. When a new question needs such a setup, add one here.
- Complexity: each solution file ends its problem comment block with `// Complexity: Time … | Space … | note` (Python `# Complexity: …`), describing the code as written. `update-readme.js` copies it into the README index and questions.json, and the site shows it. Add one for every new question and ask the user to confirm the values.
- Examples in the statement (`Input: …` / `Output: …`) become test cases. For in-place problems write the output as LeetCode does: `Output: arr = [...]` or `Output: 2, nums = [1,2,_]`.
- Question page layout (index.html `question()`): left pane tabs Problem / Solution / Complexity / Approaches (+ Visualizer when docked), right pane the editor, which holds the code without the problem comment block (`formatProblem` renders the statement: examples as cards, constraints as a list). Practice mode hides the spoiler tabs.
- Site features in index.html: home page (Start here / Continue / Patterns cards), topic pages (`#/topic/<lang>/<dir>`), patterns index (`#/patterns`), quick search (Ctrl/⌘ + K), progress tracking (browser only, localStorage `progress`: "solved" when all tests pass in practice mode, "attempted" otherwise, or marked from the ⋯ menu), practice hints (pattern, then complexity), a first-visit tour, code text size, error-line highlight (workers report `line`), failed-test diff and "Visualize this case", phone Problem / Code switch, shortcuts sheet (`?`), progress export / import / reset (footer), JS / Python switch when a question exists in both (same topic folder and name). Scripts are deferred; questions.json loads at once and home / topic / pattern pages render immediately, while question and compare pages wait for the libraries (`libsReady`).
- More site features in index.html: practice mode (solution reduced to empty functions), compare approaches (`#/compare/<path>?with=<path>`, for files of the same problem with different `-Approach` suffixes), pattern pages (`#/pattern/<slug>`, from `PATTERNS`), share-a-step links (`#/q/<path>?in=…&step=…&bp=…`).
- Design problems (a class plus method calls) use LeetCode's two-line input, `["Class","method",...]` then `[[],[args],...]`. Methods documented `@return {void}` (or `-> None`) report `null`, as on LeetCode.

## Content rules

- Don't add anything based on assumptions or future plans. Record only what the files show or what the user says.
- Don't add roadmap rows for topics that haven't started, and don't guess statuses. If something is unclear, ask.

## Git / GitHub rules

- Push as GitHub account **njha6185**. If `gh auth status` shows another active account, run `gh auth switch -u njha6185` before pushing, then switch back to `nitish429` afterwards.
- The commit identity is set in the local repo config: `Nitish Kumar Jha <njha6185@gmail.com>`. Don't change it.
- **Never add Claude or AI attribution** (no `Co-Authored-By: Claude`, no "Generated with Claude Code") to commits, PRs or files.
- Commit message style: `Add <Topic>: <problem(s)>` or `Update <file>: <what>`.

## Conventions

Topic folders: `<n>_<Topic_Name>`, numbered in the user's course order (1_Warm_Up … 8_Binary_Search_Algorithum; next is 9_Two_Pointers_And_Sliding_Window). The same topic uses the same number in Javascript/ and Python/.
File naming: `<n>_<camelCaseName>.<ext>`, with an optional `-<Approach>` suffix. Details are in CONTRIBUTING.md.
