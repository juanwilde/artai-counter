@echo off
rem Crea en el escritorio el acceso directo "Artai Shuai Jiao" a counter.html,
rem con el icono images\logo_artai.ico. Basta con ejecutarlo una vez desde la
rem carpeta de la app (y otra vez si se mueve la carpeta).
setlocal
set "ARTAI_DIR=%~dp0"
if not exist "%ARTAI_DIR%counter.html" (
    echo No se encuentra counter.html junto a este archivo.
    echo Ejecutalo desde la carpeta descomprimida de la app.
    pause
    exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$t=$env:ARTAI_DIR; $d=[Environment]::GetFolderPath('Desktop'); $w=New-Object -ComObject WScript.Shell; $s=$w.CreateShortcut((Join-Path $d 'Artai Shuai Jiao.lnk')); $s.TargetPath=(Join-Path $t 'counter.html'); $s.WorkingDirectory=$t; $s.IconLocation=(Join-Path $t 'images\logo_artai.ico')+',0'; $s.Description='Artai Shuai Jiao'; $s.Save(); Write-Host 'Acceso directo creado en el escritorio: Artai Shuai Jiao'"
if errorlevel 1 echo No se ha podido crear el acceso directo.
pause
