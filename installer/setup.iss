; Auto-generated macros passed from scripts/build.js via /D...
; Values below are only fallbacks for manual ISCC runs.
#ifndef AppVersion
  #define AppVersion "2.1.0"
#endif
#ifndef AppName
  #define AppName "Copirka2"
#endif
#ifndef AppPkgName
  #define AppPkgName "copirka2"
#endif
#ifndef AppPublisher
  #define AppPublisher "xDarsic"
#endif
#ifndef AppPublisherURL
  #define AppPublisherURL "https://github.com/xDarsic/Copirka/"
#endif
#ifndef AppSupportURL
  #define AppSupportURL "https://github.com/xDarsic/Copirka/issues"
#endif
#ifndef SourceDir
  #define SourceDir "..\dist\_stage_win_setup"
#endif
#ifndef OutputDir
  #define OutputDir "..\dist"
#endif
#ifndef TempDocsDir
  #define TempDocsDir "..\dist\_installer_docs"
#endif
#ifndef IconPath
  #define IconPath "..\assets\icons\icon.ico"
#endif
; AppId is intentionally NOT parameterized: it must stay constant
; so the installer can detect previous installations (see GetPrevInstallData).
#define AppId "{8F3A9C12-4B7E-4D1A-9E2C-7A6B5C4D3E2F}"

[Setup]
AppId={{#AppId}
AppName={#AppName}
AppVersion={#AppVersion}
AppVerName={#AppName} {#AppVersion}
AppPublisher={#AppPublisher}
AppPublisherURL={#AppPublisherURL}
AppSupportURL={#AppSupportURL}
DefaultDirName={localappdata}\Programs\{#AppName}
DefaultGroupName={#AppName}
AllowNoIcons=yes
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
OutputDir={#OutputDir}
OutputBaseFilename={#AppName}-{#AppVersion}-win-x64-setup
SetupIconFile={#IconPath}
UninstallDisplayIcon={app}\{#AppName}.exe
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
ShowLanguageDialog=yes
CloseApplications=yes

#ifdef WizardBannerPath
  #if WizardBannerPath != ""
    WizardImageFile={#WizardBannerPath}
  #endif
#endif
#ifdef WizardSmallPath
  #if WizardSmallPath != ""
    WizardSmallImageFile={#WizardSmallPath}
  #endif
#endif

[Languages]
Name: "en"; MessagesFile: "compiler:Default.isl"; LicenseFile: "{#TempDocsDir}\eula_en.txt"; InfoBeforeFile: "{#TempDocsDir}\about_en.txt"
Name: "ru"; MessagesFile: "compiler:Languages\Russian.isl"; LicenseFile: "{#TempDocsDir}\eula_ru.txt"; InfoBeforeFile: "{#TempDocsDir}\about_ru.txt"
Name: "de"; MessagesFile: "compiler:Languages\German.isl"; LicenseFile: "{#TempDocsDir}\eula_de.txt"; InfoBeforeFile: "{#TempDocsDir}\about_de.txt"
Name: "fr"; MessagesFile: "compiler:Languages\French.isl"; LicenseFile: "{#TempDocsDir}\eula_fr.txt"; InfoBeforeFile: "{#TempDocsDir}\about_fr.txt"
Name: "es"; MessagesFile: "compiler:Languages\Spanish.isl"; LicenseFile: "{#TempDocsDir}\eula_es.txt"; InfoBeforeFile: "{#TempDocsDir}\about_es.txt"
Name: "pt"; MessagesFile: "compiler:Languages\Portuguese.isl"; LicenseFile: "{#TempDocsDir}\eula_pt.txt"; InfoBeforeFile: "{#TempDocsDir}\about_pt.txt"
Name: "ja"; MessagesFile: "compiler:Languages\Japanese.isl"; LicenseFile: "{#TempDocsDir}\eula_ja.txt"; InfoBeforeFile: "{#TempDocsDir}\about_ja.txt"

[CustomMessages]
; Product name is kept as a literal inside localized texts on purpose.
en.UninstallWarn=WARNING! Uninstalling Copirka will permanently delete ALL your local profiles, vaults, and passwords from this PC!%n%nIf you need your data, click "No", open Copirka, and export your profiles (.cpk) first.%n%nAre you sure you want to completely uninstall Copirka and wipe all data?
ru.UninstallWarn=ВНИМАНИЕ! Удаление Copirka навсегда сотрёт ВСЕ ваши локальные профили и сохранённые пароли с этого компьютера!%n%nЕсли данные вам нужны, нажмите «Нет», откройте программу и сделайте экспорт профилей (.cpk).%n%nВы уверены, что хотите полностью удалить Copirka и все данные?
de.UninstallWarn=WARNUNG! Durch die Deinstallation von Copirka werden ALLE lokalen Profile und Passwörter dauerhaft gelöscht!%n%nWenn Sie Ihre Daten benötigen, klicken Sie auf „Nein“ und exportieren Sie zuerst Ihre Profile (.cpk).%n%nMöchten Sie Copirka und alle Daten wirklich vollständig löschen?
fr.UninstallWarn=ATTENTION ! La désinstallation de Copirka supprimera définitivement TOUS vos profils locaux et mots de passe !%n%nSi vous avez besoin de vos données, cliquez sur « Non » et exportez d'abord vos profils (.cpk).%n%nVoulez-vous vraiment désinstaller Copirka et effacer toutes les données ?
es.UninstallWarn=¡ADVERTENCIA! ¡Al desinstalar Copirka se eliminarán permanentemente TODOS sus perfiles locales y contraseñas!%n%nSi necesita sus datos, haga clic en «No» y exporte primero sus perfiles (.cpk).%n%n¿Está seguro de que desea desinstalar Copirka y borrar todos los datos?
pt.UninstallWarn=AVISO! A desinstalação do Copirka eliminará permanentemente TODOS os seus perfis locais e palavras-passe!%n%nSe precisar dos seus dados, clique em «Não» e exporte primeiro os seus perfis (.cpk).%n%nTem a certeza de que pretende desinstalar o Copirka e apagar todos os dados?
ja.UninstallWarn=警告！Copirka をアンインストールすると、このPC上のすべてのローカルプロファイルとパスワードが完全に削除されます！%n%nデータが必要な場合は「いいえ」をクリックし、先にプロファイル（.cpk）をエクスポートしてください。%n%nCopirka とすべてのデータを完全に削除してもよろしいですか？

AlreadyInstalled=Copirka2 is already installed. Reinstall over the existing version?
AlreadyInstalled_Russian=Copirka2 уже установлена. Переустановить поверх существующей версии?
AlreadyInstalled_German=Copirka2 ist bereits installiert. Über die vorhandene Version erneut installieren?
AlreadyInstalled_French=Copirka2 est déjà installé. Réinstaller par-dessus la version existante ?
AlreadyInstalled_Spanish=Copirka2 ya está instalado. ¿Reinstalar sobre la versión existente?
AlreadyInstalled_Portuguese=Copirka2 já está instalado. Reinstalar por cima da versão existente?
AlreadyInstalled_Japanese=Copirka2はすでにインストールされています。既存のバージョンに上書きインストールしますか？

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked

[Files]
Source: "{#SourceDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\{#AppName}"; Filename: "{app}\{#AppName}.exe"
Name: "{group}\{cm:UninstallProgram,{#AppName}}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppName}.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\{#AppName}.exe"; Description: "{cm:LaunchProgram,{#AppName}}"; Flags: nowait postinstall skipifsilent

[Code]
var
  PrevDir: String;

{ Reads one registry hive and, if the install key is found there,
  fills ADir with the previous install path. }
function TryReadInstallDir(Root: HKEY; const RegKey: String; var ADir: String): Boolean;
var
  UninstExe: String;
begin
  Result := False;
  ADir := '';

  if RegQueryStringValue(Root, RegKey, 'InstallLocation', ADir) and
     (ADir <> '') and DirExists(ADir) then
    Result := True
  else if RegQueryStringValue(Root, RegKey, 'UninstallString', UninstExe) and
          (UninstExe <> '') then
  begin
    ADir := ExtractFileDir(UninstExe);
    if DirExists(ADir) then
      Result := True
    else
      ADir := '';
  end;
end;

{ Reads data about the previous installation from the registry key
  that Inno writes itself. Checks HKCU (per-user, our default case)
  and both HKLM hives (if the previous run was «as administrator»). }
function GetPrevInstallData(): Boolean;
var
  RegKey: String;
begin
  Result := False;
  PrevDir := '';

  RegKey := 'Software\Microsoft\Windows\CurrentVersion\Uninstall\{#AppId}_is1';

  // HKCU — обычная установка без прав админа (наш штатный случай)
  Result := TryReadInstallDir(HKCU, RegKey, PrevDir);
  // HKLM64/HKLM32 — если прошлый раз ставили «от имени администратора»
  if not Result then
    Result := TryReadInstallDir(HKLM64, RegKey, PrevDir);
  if not Result then
    Result := TryReadInstallDir(HKLM32, RegKey, PrevDir);
end;

function InitializeSetup(): Boolean;
begin
  Result := True;

  if GetPrevInstallData() then
  begin
    if MsgBox(CustomMessage('AlreadyInstalled'),
              mbInformation, MB_YESNO or MB_DEFBUTTON1) = IDNO then
      Result := False;
  end;
end;

{ Pre-fill the directory page with the previously used install path }
procedure InitializeWizard();
begin
  if PrevDir <> '' then
    WizardForm.DirEdit.Text := PrevDir;
end;

function InitializeUninstall(): Boolean;
var
  UserDataPath: String;
begin
  Result := MsgBox(CustomMessage('UninstallWarn'), mbConfirmation, MB_YESNO or MB_DEFBUTTON2) = IDYES;
  if Result then
  begin
    UserDataPath := ExpandConstant('{localappdata}\{#AppPkgName}');
    if DirExists(UserDataPath) then
      DelTree(UserDataPath, True, True, True);
  end;
end;