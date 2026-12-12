# Removing the DXF files from the repository history

Prepared, **not run**. These steps rewrite the history of `Hassanahhmd/portfolio` and force-push, so they are yours to run, not the agent's.

## What is still downloadable today

The files were deleted from the current tree, but they are still in older commits and in the pull-request refs:

- `a/drawings/src/indus.dxf`
- `a/drawings/src/mivida.dxf`
- `a/drawings/src/mivida-render.png`

They are reachable from `main` before the delete commit `af3f7da` (for example `50b1cd3`), from the branches `hero-30-smaller`, `hero-one-swipe`, `hero-pill-off` and `pano-038`, and from the pull-request refs `refs/pull/1/head` and `refs/pull/2/head` on GitHub.

Deleting a file in a new commit never removes it from history. Only a history rewrite plus a GitHub Support request does.

## Before you start

- Install the tool once: `pip install git-filter-repo` (or `brew install git-filter-repo`).
- Close pull requests #1 and #2 (merging or closing keeps the ref; closing is enough for the rewrite, GitHub Support removes the cached diff pages afterwards).
- Tell anyone else with a clone that the history is being rewritten; their clone has to be thrown away and cloned again.
- Work on a fresh mirror clone, never on your working copy.

## 1. Fresh mirror clone

```bash
cd ~/work
git clone --mirror https://github.com/Hassanahhmd/portfolio.git portfolio-purge.git
cd portfolio-purge.git
```

A mirror clone carries every branch and tag, which is what you want here: the files are not only on `main`.

## 2. Confirm what is in there before touching it

```bash
git log --all --oneline -- a/drawings/src
git rev-list --all --objects | grep -E 'a/drawings/src/' | head
```

The first command should list the commits that added and deleted the files, the second the blobs themselves. If the second prints nothing, stop: there is nothing to purge.

## 3. Rewrite the history

```bash
git filter-repo --path a/drawings/src --invert-paths --force
```

`--invert-paths` means "remove this path", so every commit is rewritten without `a/drawings/src`. `filter-repo` strips the `origin` remote after a rewrite on purpose; step 5 puts it back.

## 4. Check that no commit holds those paths any more

```bash
git log --all --oneline -- a/drawings/src          # must print nothing
git rev-list --all --objects | grep -E 'a/drawings/src/'   # must print nothing
git rev-list --all --objects | grep -Ei 'mivida-render\.png|\.dxf'   # must print nothing
```

Do not go on until all three are silent.

## 5. Put the remote back and force-push

```bash
git remote add origin https://github.com/Hassanahhmd/portfolio.git
git push --force --mirror origin
```

`--mirror` pushes the rewritten branches and tags and deletes the ones that no longer exist. This is the irreversible step: every existing clone becomes invalid, and open pull requests that are still open may be closed automatically.

## 6. Ask GitHub Support to clear what the rewrite cannot reach

A force-push does not remove everything. GitHub keeps the old objects reachable through cached commit and diff views and through pull-request refs until Support removes them. Open a request at https://support.github.com/contact and say, in your own words:

- repository: `Hassanahhmd/portfolio`
- you rewrote history to remove three files that were committed by mistake: `a/drawings/src/indus.dxf`, `a/drawings/src/mivida.dxf`, `a/drawings/src/mivida-render.png`
- the commits and pull-request refs that still serve them (give them the old commit SHAs, for example `50b1cd3`)
- ask them to remove the cached views and the pull-request refs for those commits and to run garbage collection so the blobs cannot be fetched by SHA

Until Support confirms, treat the files as still public. If they are confidential, rotate anything they exposed.

## 7. Afterwards

- Clone the repository fresh; do not reuse an old clone.
- Check a page like `https://github.com/Hassanahhmd/portfolio/commit/50b1cd3` returns 404 after Support's reply.
- Check `https://github.com/Hassanahhmd/portfolio/pull/1` and `/pull/2` no longer show the files.
