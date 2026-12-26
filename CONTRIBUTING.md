# Adding a new question

1. Put the file in `<Language>/<n>_<Topic>/`. Topic folders are numbered in course order (`1_Warm_Up`, `2_Array_Easy-Medium`, … `8_Binary_Search_Algorithum`). Give a new topic folder the next number, for example `Javascript/9_Two_Pointers_And_Sliding_Window/`. Use the same number for a topic in both languages.
2. Name it `<next number>_<camelCaseName>.<ext>`. For an alternative approach, add `-<Approach>`, for example `9_removeNthNode-twoPass.js`.
3. Start the file with the problem statement and examples as comments (`// Input: x = ...` / `// Output: ...`, which become the site's test cases), then the solution. End the comment block with a complexity line for the code as written:
   `// Complexity: Time O(n) | Space O(1) | short reason; n = what n means` (Python: `# Complexity: ...`). The site and the README index read it.
4. Add the question to `scripts/display-names.json`: its display title, and for a LeetCode problem the LeetCode slug (`lc`) and LeetCode's difficulty. Topic display names live there too.
5. Run `node scripts/update-readme.js` to refresh the README index (it warns about files missing from `display-names.json`). The pre-commit hook in `.githooks/` does this for you: on any commit that touches `Javascript/`, `Python/` or the display names, it stops the commit if a question has no entry, and otherwise regenerates the README index and `docs/questions.json` and adds them to the commit. Enable it once per clone with `git config core.hooksPath .githooks`.
6. Add a row to the progress log in `GUIDE.md`, and update the roadmap counts and status.
7. Commit with a message like `Add <Topic>: <problem name>` and push.
