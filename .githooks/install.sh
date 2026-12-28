#!/bin/sh
# Installs this repository's git hooks. `yarn install` in hugo/ or astro/ runs
# it as the postinstall step, and you can run it by hand:
# `sh .githooks/install.sh`.
#
# For each hook in HOOKS, it writes a small file into .git/hooks/ that runs the
# tracked script in .githooks/. Git runs .git/hooks/ by default, and global hook
# managers, such as Datadog's, run it after their own checks.
#
# It does not set core.hooksPath. That setting replaces a global hooks path, so
# it would turn off a global secret scanner. Earlier versions of this repo set
# it through husky, so this script removes that old value and husky's leftover
# .husky/_ folder.
#
# To add a hook, add its script to .githooks/ and its name to HOOKS.
#
# Safe to run more than once. Outside a git checkout, it does nothing.

set -eu

HOOKS="pre-commit pre-push"
# Identifies hook files this script wrote. It names no path, so a future move
# of this folder doesn't make the script mistake its own files for hand-written ones.
MARKER="# Installed by the repository's git hook installer"

# pwd -P resolves symlinks, so this compares equal to --show-toplevel below,
# which git always returns resolved.
repo_root=$(cd "$(dirname "$0")/.." && pwd -P)
cd "$repo_root"

# The repo root must be the top of its own checkout. If this folder sits inside
# some other repository without a .git of its own, git would find the parent's
# .git, and this script would change that unrelated repository.
git_toplevel=$(git rev-parse --show-toplevel 2>/dev/null || true)
if [ "$git_toplevel" != "$repo_root" ]; then
  echo "git hooks: $repo_root is not the top of its own git checkout, skipping."
  exit 0
fi

# Remove the core.hooksPath that husky set in older clones (.husky/_ in husky 9,
# .husky before that). Leave any other value alone, but say that it stops git
# from running .git/hooks/.
local_hooks_path=$(git config --local --get core.hooksPath || true)
case "$local_hooks_path" in
  "") ;;
  .husky/_ | .husky | "$repo_root/.husky/_" | "$repo_root/.husky")
    git config --local --unset core.hooksPath
    echo "git hooks: removed the old core.hooksPath ($local_hooks_path)."
    ;;
  *)
    echo "git hooks: core.hooksPath is set to $local_hooks_path in this repo, so git ignores .git/hooks/. Unset it to use the repository's hooks." >&2
    ;;
esac

# husky wrote its generated hook files to .husky/_ and made git ignore them, so
# older clones still have that folder. Delete it only if husky's files are in it.
if [ -f .husky/_/h ] || [ -f .husky/_/husky.sh ]; then
  rm -rf .husky/_
  rmdir .husky 2>/dev/null || true
  echo "git hooks: removed husky's leftover .husky/_ folder."
fi

installed=""
# --git-common-dir, not --git-dir: a linked worktree shares the main clone's hooks.
hooks_dir="$(cd "$(git rev-parse --git-common-dir)" && pwd)/hooks"
mkdir -p "$hooks_dir"

for hook in $HOOKS; do
  target="$hooks_dir/$hook"

  # Never replace a hook that someone wrote by hand.
  if [ -e "$target" ] && ! grep -qF "$MARKER" "$target"; then
    echo "git hooks: $target was not installed by this script, so it was not replaced. To use the repository's $hook hook, delete it and run: sh .githooks/install.sh" >&2
    continue
  fi

  cat > "$target" <<EOF
#!/bin/sh
$MARKER
# Runs the tracked hook. Edit .githooks/$hook, not this file.
hook="\$(git rev-parse --show-toplevel)/.githooks/$hook"
if [ ! -f "\$hook" ]; then
  echo "git hooks: .githooks/$hook not found, so it did not run. If this branch has it, run: sh .githooks/install.sh" >&2
  exit 0
fi
exec sh "\$hook" "\$@"
EOF
  chmod +x "$target"
  installed="$installed $hook"
done

if [ -n "$installed" ]; then
  echo "git hooks: installed$installed in $hooks_dir."
fi
