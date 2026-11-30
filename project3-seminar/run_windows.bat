@echo off
REM Creates a virtual environment (.venv) the first time, installs the
REM requirements, and starts the app. Extra arguments are passed to app.py,
REM e.g.  run_windows.bat --https
cd /d "%~dp0"
if exist ".venv\Scripts\activate.bat" goto venv_ready
echo Creating virtual environment in .venv ...
py -3 -m venv .venv 2>nul
if exist ".venv\Scripts\activate.bat" goto venv_ready
python -m venv .venv
if exist ".venv\Scripts\activate.bat" goto venv_ready
echo.
echo Could not create the virtual environment.
echo Install Python 3 from python.org and tick "Add Python to PATH".
pause
exit /b 1
:venv_ready
call .venv\Scripts\activate
python -m pip install -r requirements.txt
if errorlevel 1 goto failed
python app.py %*
pause
exit /b 0
:failed
echo.
echo Installing the requirements failed. Check your internet connection.
pause
exit /b 1
