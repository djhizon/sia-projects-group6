#!/bin/sh
# Creates a virtual environment (.venv) the first time, installs the
# requirements, and starts the app.  Extra arguments are passed to app.py,
# e.g.  ./run_mac_linux.sh --https
cd "$(dirname "$0")" || exit 1
if [ ! -d .venv ]; then
  echo "Creating virtual environment in .venv ..."
  python3 -m venv .venv || { echo "Could not create .venv - is Python 3 installed?"; exit 1; }
fi
. .venv/bin/activate
python -m pip install -r requirements.txt || exit 1
python app.py "$@"
