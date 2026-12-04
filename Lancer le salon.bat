@echo off
rem Ouvre le salon d'étude en local (PyAcadémie, ExpAcadémie) : démarre le serveur puis le navigateur.
rem Pour le Prof IA, définis d'abord la variable ANTHROPIC_API_KEY (sinon il reste masqué).
cd /d "%~dp0"
start "" "http://localhost:8300"
python server.py
pause
