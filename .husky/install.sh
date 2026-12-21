#!/bin/sh
# Installs this repository's git hooks. Hugo's `yarn install` runs it as the
# postinstall step, and you can run it by hand: `sh .husky/install.sh`.
#
# For each hook in HOOKS, it writes a small file into .git/hooks/ that runs the
# tracked script in .husky/. Git runs .git/hooks/ by default, and global hook
# managers, such as Datadog's, run it after their own checks.
#
# It does not set core.hooksPath. That setting replaces a global hooks path, so
# it would turn off a global secret scanner. Earlier versions of this repo set
# it through husky, so this script removes that old value.
#
# To add a hook, add its script to .husky/ and its name to HOOKS.
#
# Safe to run more than once. Outside a git checkout, it does nothing.

set -eu

HOOKS="pre-commit pre-push"
MARKER="# Installed by .husky/install.sh"

repo_root=$(cd "$(dirname "$0")/.." && pwd)
cd "$repo_root"

if ! git rev-parse --git-dir >/dev/null 2>&1; then
  echo "git hooks: not a git checkout, skipping."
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

installed=""
# --git-common-dir, not --git-dir: a linked worktree shares the main clone's hooks.
hooks_dir="$(cd "$(git rev-parse --git-common-dir)" && pwd)/hooks"
mkdir -p "$hooks_dir"

for hook in $HOOKS; do
  target="$hooks_dir/$hook"

  # Never replace a hook that someone wrote by hand.
  if [ -e "$target" ] && ! grep -qF "$MARKER" "$target"; then
    echo "git hooks: $target was not installed by this script, so it was not replaced. To use the repository's $hook hook, delete it and run: sh .husky/install.sh" >&2
    continue
  fi

  cat > "$target" <<EOF
#!/bin/sh
$MARKER
# Runs the tracked hook. Edit .husky/$hook, not this file.
hook="\$(git rev-parse --show-toplevel)/.husky/$hook"
[ -f "\$hook" ] || exit 0
exec sh "\$hook" "\$@"
EOF
  chmod +x "$target"
  installed="$installed $hook"
done

if [ -n "$installed" ]; then
  echo "git hooks: installed$installed in $hooks_dir."
fi
