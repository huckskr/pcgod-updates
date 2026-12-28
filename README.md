# Manodei updates

The update channel of Manodei for Windows (called PCGod before 0.8.0). Installed copies read `latest.json`
from this branch and download the installer it names from `dist/`. They check
its exact size and SHA-256 before running it, and never take an older or equal
version.

- `latest.json`: version, installer address, size, SHA-256, notes (TR/EN)
- `dist/`: the newest installer and the one before it

Prepared with `scripts/publish-update.sh` in the source repository. Nothing
here costs money.
