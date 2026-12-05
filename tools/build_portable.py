"""Compatibility entry point. npm ci is required; the pinned bundler builds both formats."""
from pathlib import Path
import subprocess
subprocess.run(['node','tools/build.mjs'],cwd=Path(__file__).resolve().parents[1],check=True)
