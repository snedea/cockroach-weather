# Deployment Log

Started: $(date -u +"%Y-%m-%dT%H:%M:%SZ")


Started: 2025-11-23T23:49:47Z

## Pre-Flight Checks

✅ GitHub CLI: Installed
✅ GitHub Auth: Authenticated
```
github.com
  ✓ Logged in to github.com account snedea (GITHUB_TOKEN)
  - Active account: true
  - Git operations protocol: ssh
  - Token: ghp_************************************
  - Token scopes: 'copilot', 'read:user', 'user:email'
  ! Missing required token scopes: 'repo', 'read:org'
  - To request missing scopes, run: gh auth refresh -h github.com

  ✓ Logged in to github.com account snedea (keyring)
  - Active account: false
  - Git operations protocol: ssh
  - Token: gho_************************************
  - Token scopes: 'admin:public_key', 'gist', 'read:org', 'repo'
```
✅ Token scopes: Valid (repo scope found)

Deployment Available: true

## Git Repository Initialization

Initializing new git repository...
```
Initialized empty Git repository in /Users/name/homelab/cockroach-weather/.git/
```

## Staging Files

Running: git add .
```
