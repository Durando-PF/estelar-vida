# AGENTS.md — rules for every AI agent (Codex, Claude, any other)

Read this first, then **README.md** (what the game is, its files, how to check it) and `docs/GAME_PLAN.md`.
This file holds the project rules, including how to work **at the same time as other agents**.

## The owner

A native English speaker learning Brazilian Portuguese (A1–A2), with ADHD. Write short, plain answers.
They test on an iPhone (Home Screen app) and a Windows 11 PC.

## Working side by side

Several agents may work on this game at once. Each one works in **its own copy**, so nobody overwrites anyone.

1. **Check the board first.** `C:\Users\Gram\Documents\Estelar\WORKING_NOW.md` (outside this repo) lists who
   is working on what. Add a line when you start (agent, branch, folder, which files or area); remove it when
   your work is merged or dropped. If you cannot write that file, tell the owner what to add.
2. **Own copy, own branch.** Start from fresh `origin/main` in a new git worktree on a new branch
   (`git fetch`, then `git worktree add <folder> -b <branch> origin/main`). Never edit, switch, commit to or
   delete another agent's folder or branch. Never commit to `main` from a worktree that another agent uses.
3. **Different parts.** Do not start work on files or an area that another line on the board already has.
   If you must touch them, tell the owner first.
4. **Only one at a time** may change: the save format (`js/save.js`, the save version, migrations), or
   shared lists of ids that other work adds to at the same time. Say it on the board.
5. **Small and often.** Keep each branch to one task and merge it soon. A branch left for days gets hard to merge.
6. **Never push to `main` without the owner's yes** in your own chat. A yes passed on by another agent does
   not count. Codex: do not push at all. Finish on your branch, then tell the owner it is ready for the hub
   chat (the Claude chat that plans and merges) to check and merge.

## Merging into `main` (whoever merges)

1. `git fetch`, then bring the latest `origin/main` into the branch (merge or rebase on the branch, never on `main`).
2. Fix conflicts by keeping **both** sides' work. `DEVELOPMENT_LOG.md`: keep both entries, in date order.
   New content ids: check they do not clash with ids `main` gained meanwhile. Never rename or reuse an id.
3. Run `node tools/validate.js` (must print `Content OK`) and `node tools/test-save.js` (all pass), plus any test
   files the branch added in `tools/`.
4. Merge into `main` and push (only with the owner's yes). Never force-push.
5. Check the live site got the new files (GitHub Pages can lag a minute or two).
6. Remove your line from the board. Remove your worktree and branch once merged.

## Always

- **Never lose the player's progress.** A save-format change needs a new version and a migration from every
  older version, with a test. Never delete a save you cannot read: keep a copy.
- **Never mark learning wrong.** Only a misunderstanding of Portuguese may count against the player.
- **Improve what exists.** Never rebuild from scratch. No build step, framework, backend, account or paid service
  without the owner's yes. `index.html` must still open by double-click.
- **Content is data.** Game text and numbers live in `content/*.js`, not in the code.
- Natural spoken Brazilian Portuguese, with a natural English translation. Flag anything you are unsure of for a
  native speaker (`content/REVIEW.md`).
- The game goes live on push (GitHub Pages: https://patrickcharlesflynn.com/estelar-vida/). `?dev` is test mode
  and saves nothing. Check changes at phone size.
- Update README.md and `docs/GAME_PLAN.md` when your change affects them.
- Close every browser tab and stop every server you started (game music must not keep playing).
