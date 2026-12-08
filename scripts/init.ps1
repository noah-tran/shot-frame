$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = (Resolve-Path (Join-Path $ScriptDir "..")).Path

Write-Host "=== Project Initialization ==="

do {
  $ProjectName = (Read-Host "Project name (e.g. Waterlog)").Trim()
  if ([string]::IsNullOrWhiteSpace($ProjectName)) {
    Write-Host "Project name cannot be empty."
  }
} while ([string]::IsNullOrWhiteSpace($ProjectName))

do {
  $ProjectSlug = (Read-Host "Project slug in kebab-case (e.g. waterlog)").Trim()
  if ([string]::IsNullOrWhiteSpace($ProjectSlug)) {
    Write-Host "Project slug cannot be empty."
  }
} while ([string]::IsNullOrWhiteSpace($ProjectSlug))

$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)

# Replace placeholders across repo, excluding .git and .claude (kit files)
Get-ChildItem -Path $RepoRoot -Recurse -File | Where-Object {
  $rel = $_.FullName.Substring($RepoRoot.Length)
  -not ($rel -match '^[\\/]\.git([\\/]|$)' -or $rel -match '^[\\/]\.claude([\\/]|$)')
} | ForEach-Object {
  $content = [System.IO.File]::ReadAllText($_.FullName, $Utf8NoBom)
  if ($content.Contains("{{PROJECT_NAME}}") -or $content.Contains("{{project-slug}}")) {
    $updated = $content.Replace("{{PROJECT_NAME}}", $ProjectName).Replace("{{project-slug}}", $ProjectSlug)
    [System.IO.File]::WriteAllText($_.FullName, $updated, $Utf8NoBom)
  }
}

# Reset CHANGELOG.md
$ChangelogPath = Join-Path $RepoRoot "CHANGELOG.md"
$ChangelogContent = @"
# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]
"@ + "`n"
[System.IO.File]::WriteAllText($ChangelogPath, $ChangelogContent, $Utf8NoBom)

Write-Host ""
Write-Host "Initialized '$ProjectName' ($ProjectSlug)."
Write-Host "Next step: open docs/00-START-HERE.md and begin Stage 1 (docs/PRD.md)."
