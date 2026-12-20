# Adding a new question

1. Put the file in `<Language>/<Topic>/`. Create a new topic folder if you need one, for example `Javascript/Trees/`.
2. Name it `<next number>_<camelCaseName>.<ext>`. For an alternative approach, add `-<Approach>`, for example `9_removeNthNode-twoPass.js`.
3. Start the file with the problem statement and examples as comments, then the solution. Add time and space complexity if you can.
4. Run `node scripts/update-readme.js` to refresh the README index.
5. Add a row to the progress log in `GUIDE.md`, and update the roadmap counts and status.
6. Commit with a message like `Add <Topic>: <problem name>` and push.
