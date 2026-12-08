#!/usr/bin/env bash
set -euo pipefail

# Resolve repository root relative to this script
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

echo "=== Project Initialization ==="
read -r -p "Project name (e.g. Waterlog): " PROJECT_NAME
while [ -z "${PROJECT_NAME// }" ]; do
  echo "Project name cannot be empty."
  read -r -p "Project name (e.g. Waterlog): " PROJECT_NAME
done

read -r -p "Project slug in kebab-case (e.g. waterlog): " PROJECT_SLUG
while [ -z "${PROJECT_SLUG// }" ]; do
  echo "Project slug cannot be empty."
  read -r -p "Project slug in kebab-case (e.g. waterlog): " PROJECT_SLUG
done

escape_sed() {
  printf '%s' "$1" | sed -e 's/[\/&|]/\\&/g'
}

ESC_NAME="$(escape_sed "$PROJECT_NAME")"
ESC_SLUG="$(escape_sed "$PROJECT_SLUG")"

replace_in_file() {
  local file="$1"
  if sed --version >/dev/null 2>&1; then
    sed -i "s|{{PROJECT_NAME}}|${ESC_NAME}|g; s|{{project-slug}}|${ESC_SLUG}|g" "$file"
  else
    sed -i '' "s|{{PROJECT_NAME}}|${ESC_NAME}|g; s|{{project-slug}}|${ESC_SLUG}|g" "$file"
  fi
}

# Replace placeholders across repo, excluding .git and .claude (kit files)
while IFS= read -r -d '' file; do
  if grep -qE '\{\{PROJECT_NAME\}\}|\{\{project-slug\}\}' "$file" 2>/dev/null; then
    replace_in_file "$file"
  fi
done < <(find "$REPO_ROOT" \
  \( -path "$REPO_ROOT/.git" -o -path "$REPO_ROOT/.claude" \) -prune -o \
  -type f -print0)

# Reset CHANGELOG.md
cat > "$REPO_ROOT/CHANGELOG.md" <<'EOF'
# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]
EOF

echo ""
echo "Initialized '$PROJECT_NAME' ($PROJECT_SLUG)."
echo "Next step: open docs/00-START-HERE.md and begin Stage 1 (docs/PRD.md)."
