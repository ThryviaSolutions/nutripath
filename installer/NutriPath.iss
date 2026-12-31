; NutriPath — installer Windows per utente.
; Compilare con Inno Setup 6 dopo aver creato package\NutriPath\NutriPath.exe
; con: node tools\package-windows.mjs
;
; Scelta intenzionale: installazione in %LOCALAPPDATA%\Programs\NutriPath,
; senza amministratore. Così dati, backup e log possono stare nella stessa
; directory dell'eseguibile senza concedere scrittura a tutti gli utenti
; del PC, come accadrebbe in C:\Programmi.

#define MyAppName "NutriPath"
#define MyAppVersion "0.2.24"
#define MyAppExeName "NutriPath.exe"

[Setup]
AppId={{8F2D4B6E-5A71-4D9C-9E2A-7C1B0A6D3E44}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher=NutriPath
DefaultDirName={localappdata}\Programs\{#MyAppName}
DefaultGroupName={#MyAppName}
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir=..\dist-installer
OutputBaseFilename=NutriPath-Setup
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
UninstallDisplayIcon={app}\{#MyAppExeName}
CloseApplications=yes
RestartApplications=no

[Languages]
Name: "italian"; MessagesFile: "compiler:Languages\Italian.isl"

[Tasks]
Name: "desktopicon"; Description: "Crea un collegamento sul Desktop"; GroupDescription: "Collegamenti:"

[Dirs]
Name: "{app}\app"
Name: "{app}\dati"
Name: "{app}\backup"
Name: "{app}\log"

[Files]
Source: "..\package\NutriPath\NutriPath.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\package\NutriPath\app\index.html"; DestDir: "{app}\app"; Flags: ignoreversion
Source: "..\package\NutriPath\app\logo.png"; DestDir: "{app}\app"; Flags: ignoreversion
Source: "..\package\NutriPath\LEGGIMI.txt"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "Avvia NutriPath"; WorkingDir: "{app}"; Flags: nowait postinstall skipifsilent

; Dati e backup creati durante l'uso non sono file dell'installer e quindi
; non vengono rimossi automaticamente dalla disinstallazione.
