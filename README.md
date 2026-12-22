# pcgod-updates

The update channel of PCGod for Windows. Installed copies read `latest.json`
from this branch and download the installer it names from `dist/`. They check
its exact size and SHA-256 before running it, and never take an older or equal
version.

- `latest.json`: version, installer address, size, SHA-256, notes (TR/EN)
- `dist/`: the newest installer only

Prepared with `scripts/publish-update.sh` in the PCGod repository. Nothing
here costs money.
