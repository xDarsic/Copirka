export default {
  en: {
    github_description: 'is an open-source, offline desktop password manager built with NW.js (Node.js). It lets you store your credentials securely as clean, easy-to-browse service cards—with zero cloud servers, tracking, or telemetry.',
    screenshots_title: 'Screenshots',
    features_title: 'Features',
    features_section: `* **Card-Based Layout:** Store service names, usernames, passwords, and optional notes in clean, organized cards.
* **Instant Search & Custom Sorting:** Find any entry on the fly, or drag and reorder cards manually to group things your way.
* **100% Offline:** No network requests, no analytics, and no cloud sync—your data never leaves your machine.
* **Installer & Portable Modes:** Run it as a standard installed app (Windows only) or drop the portable build onto a USB drive and take it anywhere.
* **Portable Backups (\`.cpk\`):** Export and import encrypted, machine-independent backups to easily move your vault between devices.
* **Smart Clipboard & Trash:** Automatically clears copied secrets from your clipboard after 15 seconds, and keeps deleted entries safely in the trash for 2 days before purging.`,
    architecture_title: 'Security & Storage Architecture',
    architecture_section: `**Copirka2** is built from the ground up to keep your data locked down both on disk and in memory:

* **Authenticated Encryption:** Service names, logins, passwords, and notes are encrypted using **AES-256-GCM** with a unique Initialization Vector (IV) per entry.
* **Key Derivation:** Your master key is derived purely in memory using **scrypt**, combining your master password, a unique profile salt, and a local installation key (\`machine.key\`). Your master password is never stored anywhere.
* **Windows Hello / DPAPI Integration:** The Windows Setup version supports quick unlock by binding key protection directly to your OS user account via Windows DPAPI.
* **Brute-Force Protection:** Repeated failed login attempts trigger progressive temporary lockouts.
* **Session Timeouts:**
  * After **3 minutes** of inactivity, sensitive actions are locked until you re-authenticate.
  * After **5 minutes** of idle time, your session automatically ends and the encryption key is wiped from memory.
* **Isolated SQLite Storage:** Each profile lives in its own standalone SQLite database:
  * *Installed version:* Stored in your OS user data directory (\`AppData\` / \`Application Support\` / \`~/.config\`).
  * *Portable version:* Stored locally in an \`appdata\` folder right next to the executable.`,
    audit_title: 'Security Audit Disclaimer',
    audit_section: `This project is free, open-source software provided "AS IS." It has **not** undergone a formal third-party security or cryptographic audit. While it relies on battle-tested primitives (**AES-256-GCM**, **scrypt**) via standard crypto libraries, the app itself is maintained by a solo developer.

If your threat model requires formally audited software, please keep this in mind.

Security reports and vulnerability disclosures are always welcome—head over to **[Issues]({github}/issues)**.`,
    supported_platforms_installation_title: 'Supported Platforms & Installation',
    os_column: 'OS',
    distribution_column: 'Distribution',
    support_status_column: 'Support Status',
    win_distribution: 'Installer (`.exe`) & Portable (`.zip`)',
    win_support_status: '✅ Full support (Windows DPAPI available in Setup version only)',
    linux_distribution: 'Experimental',
    linux_support_status: '🚧 In development',
    macos_distribution: 'Experimental',
    macos_support_status: '🚧 In development',
    download_title: 'Download a Prebuilt Release',
    download_section: `1. Go to the **[Releases]({github}/releases/latest)** page.
2. Grab the installer or portable archive for your OS.
3. Launch the app and create a new profile with a strong master password.`,
    building_title: 'Building from Source',
    building_phrase: 'You\'ll need **Node.js** and **npm** installed on your machine.',
    clone_repo: 'Clone the repo',
    install_dependencies: 'Install dependencies (this also pulls down NW.js)',
    run_development: 'Run in development mode',
    build_app: 'Build the app',
    important_note_title: 'Important Note',
    important_note_section: 'If you lose your master password, there is **no way** to decrypt your database. By design, there is no password recovery mechanism—store your master password somewhere safe and back up your `.cpk` profile regularly.',
    bug_reports_feedback_title: 'Bug Reports & Feedback',
    bug_reports_feedback_section: `Found a bug or have a feature request? Open an **[Issue]({github}/issues)**!

Please check existing issues first to see if it's already been reported. If not, feel free to open a new one—just include what you did, what you expected to happen, what actually happened, and your OS and app version.`,
    license_title: 'License',
    license_phrase: 'This project is open-source and licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.',
    header_release_title: 'First Release of',
    pre_launch_note: 'Before running the app, make sure to check out the [README]({readme}) — it covers important usage notes and details about an independent code audit.',
    release_description: 'Hey there! This is the first public release of',
    backstory_title: 'A Bit of Backstory',
    backstory_section: 'This project started out as a small personal utility I hacked together for my own daily tasks. Over time, the script picked up more features, and once manual builds became too much of a hassle, I rewrote the architecture from the ground up with a focus on a clean UI and rock-solid stability. As a result, it\'s going public straight at v{version} — already battle-tested in real-world workflows.',
    usage_release_title: 'Installation & Usage (Windows)',
    usage_release_description: 'You can grab the release files from the Assets section at the very bottom of this page. Pick whichever option works best for you:',
    usage_release_win_setup_steps: `* Installer (Setup.exe) — recommended:
1. Download Setup.exe.
2. Run it and follow the setup wizard.
3. Launch the app via the Desktop shortcut or the Start menu.`,
    usage_release_win_portable_steps: `* Portable version (.zip) — no installation required:
1. Download {app_name}-{version}-win-x64-portable.zip.
2. Extract it to any folder you like (important: do not run the app directly from inside your archive manager).
3. Run the main .exe file.`,
    win_smartscreen_attention_note: 'Heads up: On first launch, Windows SmartScreen might show a warning — click "More info" → "Run anyway".',
    instructions_build_note: 'Build instructions from source and full documentation are available in the [README]({readme}).',
    next_title: 'What\'s Next?',
    next_description: 'The app already covers all the core use cases, but there are a few things on the roadmap:',
    next_steps_case: `• [ ] macOS and Linux (x64) builds
• [ ] Performance and codebase optimization
• [ ] New quality-of-life features`,
    back_to_release: 'Back to the release page',
  },

  ru: {
    github_description: '— это локальный десктопный менеджер паролей с открытым исходным кодом, построенный на базе движка NW.js (Node.js). Приложение предназначено для безопасного автономного хранения учетных записей в виде удобных карточек сервисов без использования облачных серверов, трекинга и любой телеметрии.',
    screenshots_title: 'Скриншоты',
    features_title: 'Основные возможности',
    features_section: `* **Удобная организация в виде карточек:** каждая запись хранит название сервиса, логин, пароль и опциональную заметку.
* **Мгновенный поиск и гибкая сортировка:** находите нужную запись на лету или перетаскивайте карточки вручную для группировки в удобном порядке.
* **Полная автономность:** отсутствие сетевой активности, сбора аналитики и облачной синхронизации — ваши данные никогда не покидают устройство.
* **Установочный и портативный режимы:** поддержка классической установки в систему (только для Windows) и полностью портативного (Portable) запуска с флешки.
* **Переносимые бэкапы (\`.cpk\`):** экспорт и импорт зашифрованных резервных копий без привязки к конкретному ПК для удобного переноса между устройствами.
* **Умный буфер обмена и корзина:** автоматическая очистка скопированных секретов через 15 секунд и безопасное хранение удаленных записей в корзине в течение 2 дней перед окончательным удалением.`,
    architecture_title: 'Безопасность и архитектура хранения',
    architecture_section: `Архитектура **Copirka2** спроектирована с нуля для надежной защиты данных как на диске, так и в оперативной памяти:

* **Аутентифицированное шифрование:** названия сервисов, логины, пароли и заметки шифруются алгоритмом **AES-256-GCM** с уникальным вектором инициализации (IV) для каждой отдельной записи.
* **Генерация ключа:** мастер-ключ формируется исключительно в оперативной памяти с помощью функции **scrypt** на основе вашего мастер-пароля, уникальной соли профиля и локального ключа установки (\`machine.key\`). Мастер-пароль нигде не сохраняется.
* **Интеграция с Windows Hello / DPAPI:** в установочной (Setup) версии для Windows поддерживается быстрая разблокировка с привязкой защиты ключа к вашей учетной записи ОС средствами Windows DPAPI.
* **Защита от брутфорса:** при многократном вводе неверного мастер-пароля срабатывает прогрессивная временная блокировка.
* **Контроль сессии:**
  * Через **3 минуты** неактивности доступ к конфиденциальным операциям блокируется до повторного подтверждения личности.
  * Через **5 минут** полного бездействия сессия автоматически завершается, а ключ шифрования затирается в оперативной памяти.
* **Изолированное хранилище SQLite:** каждый профиль хранится в собственной автономной базе данных SQLite:
  * *Установочная версия:* в системном каталоге данных пользователя (\`AppData\` / \`Application Support\` / \`~/.config\`).
  * *Portable-версия:* в локальной папке \`appdata\` рядом с исполняемым файлом.`,
    audit_title: 'Дисклеймер об аудите безопасности',
    audit_section: `Проект распространяется бесплатно и «как есть» (AS IS). Формальный независимый аудит безопасности кода и криптографических схем **не проводился**. Хотя в основе лежат проверенные временем примитивы (**AES-256-GCM**, **scrypt**) из стандартных криптографических библиотек, само приложение поддерживается одним разработчиком.

Если ваша модель угроз требует использования ПО, прошедшего официальный аудит, пожалуйста, учитывайте это.

Сообщения о найденных уязвимостях всегда приветствуются — переходите в раздел **[Issues]({github}/issues)**.`,
    supported_platforms_installation_title: 'Поддерживаемые ОС и установка',
    os_column: 'ОС',
    distribution_column: 'Формат поставки',
    support_status_column: 'Статус поддержки',
    win_distribution: 'Установщик (`.exe`) и Portable (`.zip`)',
    win_support_status: '✅ Полная поддержка (Windows DPAPI доступен только в Setup-версии)',
    linux_distribution: 'Экспериментально',
    linux_support_status: '🚧 В разработке',
    macos_distribution: 'Экспериментально',
    macos_support_status: '🚧 В разработке',
    download_title: 'Скачивание готовой сборки',
    download_section: `1. Перейдите на страницу **[Releases]({github}/releases/latest)**.
2. Скачайте установочный файл или архив с портативной версией под вашу ОС.
3. Запустите приложение и создайте новый профиль с надежным мастер-паролем.`,
    building_title: 'Сборка из исходников',
    building_phrase: 'Для сборки на вашем компьютере должны быть установлены **Node.js** и **npm**.',
    clone_repo: 'Клонируйте репозиторий',
    install_dependencies: 'Установите зависимости (также автоматически скачается NW.js)',
    run_development: 'Запуск в режиме разработки',
    build_app: 'Сборка приложения',
    important_note_title: 'Важное примечание',
    important_note_section: 'В случае утери мастер-пароля расшифровка базы данных **невозможна**. Архитектурой приложения намеренно не предусмотрен механизм восстановления пароля — храните мастер-пароль в надежном месте и регулярно делайте резервные копии профиля в формате `.cpk`.',
    bug_reports_feedback_title: 'Сообщить об ошибке и обратная связь',
    bug_reports_feedback_section: `Нашли баг или хотите предложить новую функцию? Создайте **[Issue]({github}/issues)**!

Сначала проверьте существующие issues — возможно, о проблеме уже сообщили. Если нет — смело открывайте новый: просто опишите, что вы делали, чего ожидали, что произошло на самом деле, а также приложите версию ОС и версию приложения.`,
    license_title: 'Лицензия',
    license_phrase: 'Проект распространяется с открытым исходным кодом на условиях **лицензии MIT**. Подробности — в файле [LICENSE](LICENSE).',
    header_release_title: 'Первый релиз',
    pre_launch_note: 'Перед запуском обязательно загляните в [README]({readme}) — там есть важные примечания по работе программы и информация о независимом аудите кода.',
    release_description: 'Привет! Это первый открытый релиз приложения',
    backstory_title: 'Немного предыстории',
    backstory_section: 'Изначально проект родился как небольшая утилита «для себя», которую я собирал вручную под личные задачи. Со временем скрипт обрастал новыми функциями, а когда ручные сборки окончательно перестали быть удобными, архитектура была переработана с упором на нормальный интерфейс и стабильность. В результате в паблик проект выходит сразу с версии {version} — уже обкатанной в реальной работе.',
    usage_release_title: 'Установка и запуск (Windows)',
    usage_release_description: 'Нужные файлы находятся в разделе Assets в самом низу этой страницы. Выберите удобный для вас вариант:',
    usage_release_win_setup_steps: `* Установщик (Setup.exe) — рекомендуемый вариант:
1. Скачайте файл Setup.exe.
2. Запустите его и следуйте инструкциям мастера установки.
3. Запустите программу через ярлык на рабочем столе или в меню «Пуск».`,
    usage_release_win_portable_steps: `* Портативная версия (.zip) — не требует установки:
1. Скачайте архив {app_name}-{version}-win-x64-portable.zip.
2. Распакуйте его в любую удобную папку (важно: не запускайте программу прямо из окна архиватора).
3. Запустите основной исполняемый файл .exe.`,
    win_smartscreen_attention_note: 'Внимание: При первом запуске Windows SmartScreen может выдать предупреждение — нажмите «Подробнее» → «Выполнить в любом случае».',
    instructions_build_note: 'Инструкция по сборке из исходников и подробная документация доступны в [README]({readme}).',
    next_title: 'Что дальше?',
    next_description: 'Проект уже полностью закрывает базовые сценарии, но в планах есть еще пара идей:',
    next_steps_case: `• [ ] Выпуск версий для macOS и Linux (x64)
• [ ] Оптимизация выполняемого кода
• [ ] Добавление полезных функций`,
    back_to_release: 'Вернуться на страницу релиза',
  },

  de: {
    github_description: 'ist ein quelloffener, lokaler Desktop-Passwort-Manager auf Basis von NW.js (Node.js). Damit speicherst du deine Zugangsdaten sicher in übersichtlichen Service-Karten – komplett ohne Cloud-Server, Tracking oder Telemetrie.',
    screenshots_title: 'Screenshots',
    features_title: 'Funktionen',
    features_section: `* **Kartenbasiertes Layout:** Speichere Dienstnamen, Benutzernamen, Passwörter und optionale Notizen in übersichtlichen Karten.
* **Sofortsuche & eigene Sortierung:** Finde jeden Eintrag direkt beim Tippen oder ordne Karten per Drag-and-Drop nach deinen Wünschen an.
* **100 % Offline:** Keine Netzwerkverbindungen, keine Analysedaten und keine Cloud-Synchronisation – deine Daten verlassen niemals deinen Rechner.
* **Installer- & Portable-Modus:** Nutze die App klassisch installiert (nur Windows) oder packe die Portable-Version auf einen USB-Stick für unterwegs.
* **Portables Backup (\`.cpk\`):** Exportiere und importiere verschlüsselte, geräteunabhängige Backups, um deinen Tresor mühelos umzuziehen.
* **Smarte Zwischenablage & Papierkorb:** Kopierte Zugangsdaten werden nach 15 Sekunden automatisch aus der Zwischenablage gelöscht; gelöschte Einträge bleiben 2 Tage lang sicher im Papierkorb, bevor sie endgültig entfernt werden.`,
    architecture_title: 'Sicherheits- & Speicherarchitektur',
    architecture_section: `**Copirka2** wurde von Grund auf so entwickelt, dass deine Daten sowohl auf der Festplatte als auch im Arbeitsspeicher geschützt bleiben:

* **Authentifizierte Verschlüsselung:** Dienstnamen, Logins, Passwörter und Notizen werden mit **AES-256-GCM** und einem eigenen Initialisierungsvektor (IV) pro Eintrag verschlüsselt.
* **Schlüsselableitung:** Dein Master-Key wird ausschließlich im Arbeitsspeicher mittels **scrypt** aus deinem Master-Passwort, einem profilspezifischen Salt und einem lokalen Installationsschlüssel (\`machine.key\`) abgeleitet. Das Master-Passwort wird nirgendwo gespeichert.
* **Windows Hello / DPAPI-Integration:** Die Windows-Setup-Version unterstützt schnelles Entsperren, indem der Schlüsselschutz über die Windows DPAPI direkt an dein Benutzerkonto gebunden wird.
* **Brute-Force-Schutz:** Wiederholte Fehlversuche beim Login führen zu schrittweise längeren temporären Sperren.
* **Sitzungs-Timeouts:**
  * Nach **3 Minuten** Inaktivität werden sensible Aktionen gesperrt, bis du dich erneut authentifizierst.
  * Nach **5 Minuten** Leerlauf wird die Sitzung automatisch beendet und der Schlüssel aus dem Arbeitsspeicher gelöscht.
* **Isolierte SQLite-Speicherung:** Jedes Profil liegt in einer eigenen, eigenständigen SQLite-Datenbank:
  * *Installierte Version:* Im Benutzerdatenverzeichnis des Betriebssystems (\`AppData\` / \`Application Support\` / \`~/.config\`).
  * *Portable-Version:* Lokal in einem \`appdata\`-Ordner direkt neben der ausführbaren Datei.`,
    audit_title: 'Hinweis zum Sicherheitsaudit',
    audit_section: `Dieses Projekt ist freie Open-Source-Software und wird „WIE BESEHEN“ (AS IS) bereitgestellt. Es hat **kein** formelles externes Sicherheits- oder Kryptografie-Audit durchlaufen. Zwar setzt die App über Standardbibliotheken auf bewährte Verfahren (**AES-256-GCM**, **scrypt**), wird jedoch von einem einzelnen Entwickler gepflegt.

Falls dein Bedrohungsmodell offiziell auditierte Software erfordert, behalte dies bitte im Hinterkopf.

Sicherheitsberichte und Hinweise auf Schwachstellen sind jederzeit willkommen – erstelle dazu einfach ein **[Issue]({github}/issues)**.`,
    supported_platforms_installation_title: 'Unterstützte Plattformen & Installation',
    os_column: 'Betriebssystem',
    distribution_column: 'Bereitstellung',
    support_status_column: 'Support-Status',
    win_distribution: 'Installer (`.exe`) & Portable (`.zip`)',
    win_support_status: '✅ Voller Support (Windows DPAPI nur in der Setup-Version verfügbar)',
    linux_distribution: 'Experimentell',
    linux_support_status: '🚧 In Entwicklung',
    macos_distribution: 'Experimentell',
    macos_support_status: '🚧 In Entwicklung',
    download_title: 'Fertiges Release herunterladen',
    download_section: `1. Öffne die Seite **[Releases]({github}/releases/latest)**.
2. Lade den Installer oder das Portable-Archiv für dein Betriebssystem herunter.
3. Starte die App und erstelle ein neues Profil mit einem starken Master-Passwort.`,
    building_title: 'Aus dem Quellcode kompilieren',
    building_phrase: 'Auf deinem System müssen **Node.js** und **npm** installiert sein.',
    clone_repo: 'Repository klonen',
    install_dependencies: 'Abhängigkeiten installieren (lädt auch NW.js herunter)',
    run_development: 'Im Entwicklungsmodus starten',
    build_app: 'App bauen',
    important_note_title: 'Wichtiger Hinweis',
    important_note_section: 'Wenn du dein Master-Passwort vergisst, gibt es **keine Möglichkeit**, deine Datenbank zu entschlüsseln. Aus Sicherheitsgründen existiert bewusst keine Passwort-Wiederherstellung – bewahre dein Master-Passwort sicher auf und erstelle regelmäßig Backups deines `.cpk`-Profils.',
    bug_reports_feedback_title: 'Fehlerberichte & Feedback',
    bug_reports_feedback_section: `Einen Bug gefunden oder einen Funktionswunsch? Erstelle ein **[Issue]({github}/issues)**!

Schau bitte vorher in die bestehenden Issues, ob das Thema bereits gemeldet wurde. Falls nicht, eröffne gerne ein neues – gib dabei einfach an, was du getan hast, was du erwartet hast, was tatsächlich passiert ist sowie deine Betriebssystem- und App-Version.`,
    license_title: 'Lizenz',
    license_phrase: 'Dieses Projekt ist Open Source und steht unter der **MIT-Lizenz**. Details findest du in der Datei [LICENSE](LICENSE).',
    header_release_title: 'Erste Veröffentlichung von',
    pre_launch_note: 'Bevor du die App startest, wirf unbedingt einen Blick in die [README]({readme}) – dort findest du wichtige Hinweise zur Nutzung und Details zu einem unabhängigen Code-Audit.',
    release_description: 'Hallo! Dies ist die erste öffentliche Veröffentlichung von',
    backstory_title: 'Ein wenig Hintergrundgeschichte',
    backstory_section: 'Dieses Projekt begann als kleines persönliches Werkzeug, das ich für meine eigenen täglichen Aufgaben zusammengebaut habe. Mit der Zeit kamen immer mehr Funktionen hinzu, und als manuelle Builds schließlich zu aufwendig wurden, habe ich die Architektur von Grund auf neu geschrieben – mit Fokus auf eine saubere Benutzeroberfläche und maximale Stabilität. Das Ergebnis geht direkt als v{version} an die Öffentlichkeit – bereits in realen Arbeitsabläufen erprobt.',
    usage_release_title: 'Installation & Nutzung (Windows)',
    usage_release_description: 'Die Release-Dateien findest du im Bereich „Assets“ ganz unten auf dieser Seite. Wähle einfach die für dich passende Variante:',
    usage_release_win_setup_steps: `* Installer (Setup.exe) — empfohlen:
1. Lade Setup.exe herunter.
2. Führe die Datei aus und folge dem Setup-Assistenten.
3. Starte die App über die Desktop-Verknüpfung oder das Startmenü.`,
    usage_release_win_portable_steps: `* Portable-Version (.zip) — keine Installation erforderlich:
1. Lade {app_name}-{version}-win-x64-portable.zip herunter.
2. Entpacke sie in einen beliebigen Ordner (wichtig: starte die App nicht direkt aus deinem Archivprogramm heraus).
3. Führe die Haupt-.exe-Datei aus.`,
    win_smartscreen_attention_note: 'Hinweis: Beim ersten Start zeigt Windows SmartScreen möglicherweise eine Warnung an — klicke auf „Weitere Informationen“ → „Trotzdem ausführen“.',
    instructions_build_note: 'Anweisungen zum Bau aus dem Quellcode sowie die vollständige Dokumentation findest du in der [README]({readme}).',
    next_title: 'Wie geht es weiter?',
    next_description: 'Die App deckt bereits alle zentralen Anwendungsfälle ab, doch für die Zukunft stehen noch einige Punkte auf der Roadmap:',
    next_steps_case: `• [ ] Builds für macOS und Linux (x64)
• [ ] Optimierung von Performance und Codebasis
• [ ] Neue Funktionen für mehr Komfort`,
    back_to_release: 'Zurück zur Release-Seite',
  },

  es: {
    github_description: 'es un gestor de contraseñas de escritorio offline y de código abierto construido con NW.js (Node.js). Te permite guardar tus credenciales de forma segura en tarjetas de servicio limpias y fáciles de consultar, sin servidores en la nube, rastreo ni telemetría.',
    screenshots_title: 'Capturas de pantalla',
    features_title: 'Características',
    features_section: `* **Diseño basado en tarjetas:** Guarda nombres de servicios, usuarios, contraseñas y notas opcionales en tarjetas limpias y organizadas.
* **Búsqueda instantánea y orden personalizado:** Encuentra cualquier entrada al vuelo o arrastra y reordena las tarjetas manualmente para agruparlas a tu gusto.
* **100 % Offline:** Sin peticiones de red, sin analíticas y sin sincronización en la nube: tus datos nunca salen de tu equipo.
* **Modo instalable y portable:** Úsalo como una aplicación instalada tradicional (solo Windows) o lleva la versión portable en una memoria USB a cualquier parte.
* **Copias de seguridad portables (\`.cpk\`):** Exporta e importa respaldos cifrados e independientes del equipo para mover tu bóveda fácilmente entre dispositivos.
* **Portapapeles inteligente y papelera:** Limpia automáticamente los datos copiados del portapapeles tras 15 segundos y conserva las entradas eliminadas en la papelera durante 2 días antes de borrarlas definitivamente.`,
    architecture_title: 'Arquitectura de seguridad y almacenamiento',
    architecture_section: `**Copirka2** está diseñado desde cero para mantener tus datos protegidos tanto en disco como en memoria:

* **Cifrado autenticado:** Los nombres de servicios, usuarios, contraseñas y notas se cifran mediante **AES-256-GCM** con un vector de inicialización (IV) único por entrada.
* **Derivación de claves:** Tu clave maestra se deriva exclusivamente en memoria usando **scrypt**, combinando tu contraseña maestra, un *salt* único por perfil y una clave de instalación local (\`machine.key\`). Tu contraseña maestra nunca se almacena en ningún sitio.
* **Integración con Windows Hello / DPAPI:** La versión instalable de Windows permite el desbloqueo rápido vinculando la protección de la clave directamente a tu cuenta de usuario del sistema mediante Windows DPAPI.
* **Protección contra fuerza bruta:** Los intentos fallidos repetidos de inicio de sesión activan bloqueos temporales progresivos.
* **Tiempos de espera de sesión:**
  * Tras **3 minutos** de inactividad, las acciones sensibles se bloquean hasta que vuelvas a autenticarte.
  * Tras **5 minutos** de inactividad, la sesión se cierra automáticamente y la clave de cifrado se borra de la memoria.
* **Almacenamiento SQLite aislado:** Cada perfil reside en su propia base de datos SQLite independiente:
  * *Versión instalada:* Guardada en el directorio de datos de usuario del sistema (\`AppData\` / \`Application Support\` / \`~/.config\`).
  * *Versión portable:* Guardada localmente en una carpeta \`appdata\` junto al ejecutable.`,
    audit_title: 'Aviso sobre auditoría de seguridad',
    audit_section: `Este proyecto es software libre y de código abierto proporcionado «TAL CUAL» (AS IS). **No** ha sido sometido a una auditoría formal de seguridad o criptografía por terceros. Aunque utiliza primitivas ampliamente probadas (**AES-256-GCM**, **scrypt**) a través de librerías criptográficas estándar, la aplicación es mantenida por un único desarrollador.

Si tu modelo de amenazas exige software auditado formalmente, ten esto en cuenta.

Los reportes de seguridad y avisos de vulnerabilidades siempre son bienvenidos: pásate por **[Issues]({github}/issues)**.`,
    supported_platforms_installation_title: 'Plataformas compatibles e instalación',
    os_column: 'SO',
    distribution_column: 'Distribución',
    support_status_column: 'Estado de soporte',
    win_distribution: 'Instalador (`.exe`) y Portable (`.zip`)',
    win_support_status: '✅ Soporte completo (Windows DPAPI disponible solo en la versión Setup)',
    linux_distribution: 'Experimental',
    linux_support_status: '🚧 En desarrollo',
    macos_distribution: 'Experimental',
    macos_support_status: '🚧 En desarrollo',
    download_title: 'Descargar una versión compilada',
    download_section: `1. Ve a la página de **[Releases]({github}/releases/latest)**.
2. Descarga el instalador o el archivo portable para tu sistema operativo.
3. Abre la aplicación y crea un nuevo perfil con una contraseña maestra robusta.`,
    building_title: 'Compilar desde el código fuente',
    building_phrase: 'Necesitarás tener **Node.js** y **npm** instalados en tu equipo.',
    clone_repo: 'Clona el repositorio',
    install_dependencies: 'Instala las dependencias (esto también descarga NW.js)',
    run_development: 'Ejecuta en modo desarrollo',
    build_app: 'Compila la aplicación',
    important_note_title: 'Nota importante',
    important_note_section: 'Si pierdes tu contraseña maestra, **no hay forma** de descifrar tu base de datos. Por diseño, no existe ningún mecanismo de recuperación de contraseña: guarda tu contraseña maestra en un lugar seguro y haz copias de seguridad periódicas de tu perfil `.cpk`.',
    bug_reports_feedback_title: 'Reporte de errores y sugerencias',
    bug_reports_feedback_section: `¿Encontraste un error o tienes una sugerencia? ¡Abre un **[Issue]({github}/issues)**!

Revisa primero los issues existentes para comprobar si ya se ha reportado. Si no es así, abre uno nuevo indicando qué hiciste, qué esperabas que ocurriera, qué pasó realmente y la versión de tu SO y de la aplicación.`,
    license_title: 'Licencia',
    license_phrase: 'Este proyecto es de código abierto y se distribuye bajo la **Licencia MIT**. Consulta el archivo [LICENSE](LICENSE) para más detalles.',
    header_release_title: 'Primera versión de',
    pre_launch_note: 'Antes de ejecutar la aplicación, asegúrate de consultar el [README]({readme}): incluye notas importantes de uso y detalles sobre una auditoría de código independiente.',
    release_description: '¡Hola! Esta es la primera versión pública de',
    backstory_title: 'Un poco de historia',
    backstory_section: 'Este proyecto comenzó como una pequeña utilidad personal que armé para mis propias tareas diarias. Con el tiempo, el script fue sumando más funciones y, cuando las compilaciones manuales se volvieron demasiado engorrosas, reescribí la arquitectura desde cero con un enfoque en una interfaz limpia y una estabilidad a prueba de balas. Como resultado, sale al público directamente en la v{version}, ya probado en flujos de trabajo reales.',
    usage_release_title: 'Instalación y uso (Windows)',
    usage_release_description: 'Puedes obtener los archivos de la versión desde la sección Assets, al final de esta página. Elige la opción que mejor te venga:',
    usage_release_win_setup_steps: `* Instalador (Setup.exe) — recomendado:
1. Descarga Setup.exe.
2. Ejecútalo y sigue el asistente de instalación.
3. Abre la aplicación desde el acceso directo del escritorio o el menú Inicio.`,
    usage_release_win_portable_steps: `* Versión portable (.zip) — no requiere instalación:
1. Descarga {app_name}-{version}-win-x64-portable.zip.
2. Extráelo en cualquier carpeta que quieras (importante: no ejecutes la app directamente desde el gestor de archivos comprimidos).
3. Ejecuta el archivo .exe principal.`,
    win_smartscreen_attention_note: 'Atención: en el primer inicio, Windows SmartScreen podría mostrar una advertencia; haz clic en «Más información» → «Ejecutar de todas formas».',
    instructions_build_note: 'Las instrucciones de compilación desde el código fuente y la documentación completa están disponibles en el [README]({readme}).',
    next_title: '¿Qué viene después?',
    next_description: 'La aplicación ya cubre todos los casos de uso principales, pero hay algunas cosas en la hoja de ruta:',
    next_steps_case: `• [ ] Versiones para macOS y Linux (x64)
• [ ] Optimización del rendimiento y del código
• [ ] Nuevas funciones para mejorar la experiencia`,
    back_to_release: 'Volver a la página de la versión',
  },

  fr: {
    github_description: 'est un gestionnaire de mots de passe desktop hors ligne et open source basé sur NW.js (Node.js). Il vous permet de stocker vos identifiants en toute sécurité sous forme de cartes de services claires et faciles à parcourir — sans serveur cloud, suivi ni télémétrie.',
    screenshots_title: 'Captures d\'écran',
    features_title: 'Fonctionnalités',
    features_section: `* **Interface par cartes :** Enregistrez noms de services, identifiants, mots de passe et notes optionnelles dans des cartes claires et bien organisées.
* **Recherche instantanée et tri personnalisé :** Trouvez n'importe quelle entrée à la volée ou réorganisez vos cartes par glisser-déposer selon vos préférences.
* **100 % Hors ligne :** Aucune requête réseau, aucune analyse et aucune synchronisation cloud — vos données ne quittent jamais votre machine.
* **Modes installable et portable :** Utilisez l'application installée classiquement (Windows uniquement) ou copiez la version portable sur une clé USB pour l'emporter partout.
* **Sauvegardes portables (\`.cpk\`) :** Exportez et importez des sauvegardes chiffrées et indépendantes de la machine pour transférer facilement votre coffre-fort d'un appareil à l'autre.
* **Presse-papiers intelligent et corbeille :** Efface automatiquement les secrets copiés du presse-papiers après 15 secondes et conserve les entrées supprimées dans la corbeille pendant 2 jours avant suppression définitive.`,
    architecture_title: 'Architecture de sécurité et de stockage',
    architecture_section: `**Copirka2** est conçu dès le départ pour verrouiller vos données aussi bien sur le disque qu'en mémoire :

* **Chiffrement authentifié :** Les noms de services, identifiants, mots de passe et notes sont chiffrés via **AES-256-GCM** avec un vecteur d'initialisation (IV) unique pour chaque entrée.
* **Dérivation de clé :** Votre clé maître est dérivée uniquement en mémoire via **scrypt**, en combinant votre mot de passe maître, un sel unique par profil et une clé d'installation locale (\`machine.key\`). Votre mot de passe maître n'est jamais stocké nulle part.
* **Intégration Windows Hello / DPAPI :** La version installable (Setup) sous Windows prend en charge le déverrouillage rapide en liant la protection de la clé directement à votre compte utilisateur via Windows DPAPI.
* **Protection contre la force brute :** Des tentatives de connexion infructueuses répétées déclenchent des verrouillages temporaires progressifs.
* **Expiration de session :**
  * Après **3 minutes** d'inactivité, les actions sensibles sont verrouillées jusqu'à une nouvelle authentification.
  * Après **5 minutes** d'inactivité totale, la session se ferme automatiquement et la clé de chiffrement est effacée de la mémoire.
* **Stockage SQLite isolé :** Chaque profil dispose de sa propre base de données SQLite autonome :
  * *Version installée :* Stockée dans le répertoire de données utilisateur du système (\`AppData\` / \`Application Support\` / \`~/.config\`).
  * *Version portable :* Stockée localement dans un dossier \`appdata\` juste à côté de l'exécutable.`,
    audit_title: 'Avertissement concernant l\'audit de sécurité',
    audit_section: `Ce projet est un logiciel libre et open source fourni « EN L'ÉTAT » (AS IS). Il n'a **pas** fait l'objet d'un audit formel de sécurité ou de cryptographie par un tiers. Bien qu'il s'appuie sur des primitives éprouvées (**AES-256-GCM**, **scrypt**) via des bibliothèques cryptographiques standard, l'application est maintenue par un développeur indépendant.

Si votre modèle de menace exige un logiciel formellement audité, veuillez en tenir compte.

Les signalements de sécurité et divulgations de vulnérabilités sont toujours les bienvenus — rendez-vous dans l'onglet **[Issues]({github}/issues)**.`,
    supported_platforms_installation_title: 'Plateformes prises en charge et installation',
    os_column: 'OS',
    distribution_column: 'Distribution',
    support_status_column: 'Statut du support',
    win_distribution: 'Installeur (`.exe`) et Portable (`.zip`)',
    win_support_status: '✅ Support complet (Windows DPAPI disponible uniquement dans la version Setup)',
    linux_distribution: 'Expérimental',
    linux_support_status: '🚧 En développement',
    macos_distribution: 'Expérimental',
    macos_support_status: '🚧 En développement',
    download_title: 'Télécharger une version précompilée',
    download_section: `1. Rendez-vous sur la page **[Releases]({github}/releases/latest)**.
2. Téléchargez l'installeur ou l'archive portable correspondant à votre OS.
3. Lancez l'application et créez un nouveau profil avec un mot de passe maître robuste.`,
    building_title: 'Compiler depuis les sources',
    building_phrase: 'Vous aurez besoin de **Node.js** et **npm** installés sur votre machine.',
    clone_repo: 'Cloner le dépôt',
    install_dependencies: 'Installer les dépendances (télécharge également NW.js)',
    run_development: 'Lancer en mode développement',
    build_app: 'Compiler l\'application',
    important_note_title: 'Note importante',
    important_note_section: 'Si vous perdez votre mot de passe maître, il n\'existe **aucun moyen** de déchiffrer votre base de données. Par conception, aucun mécanisme de récupération n\'est prévu — conservez votre mot de passe maître en lieu sûr et sauvegardez régulièrement votre profil `.cpk`.',
    bug_reports_feedback_title: 'Signalement de bugs et retours',
    bug_reports_feedback_section: `Vous avez trouvé un bug ou souhaitez proposer une fonctionnalité ? Ouvrez une **[Issue]({github}/issues)** !

Veuillez d'abord vérifier les issues existantes pour voir si le problème a déjà été signalé. Sinon, n'hésitez pas à en créer une nouvelle en précisant ce que vous avez fait, le comportement attendu, ce qui s'est réellement produit, ainsi que la version de votre OS et de l'application.`,
    license_title: 'Licence',
    license_phrase: 'Ce projet est open source et distribué sous **licence MIT**. Consultez le fichier [LICENSE](LICENSE) pour plus de détails.',
    header_release_title: 'Première version de',
    pre_launch_note: 'Avant de lancer l\'application, pensez à consulter le [README]({readme}) — il contient des notes d\'utilisation importantes et des détails sur un audit de code indépendant.',
    release_description: 'Bonjour ! Voici la première version publique de',
    backstory_title: 'Un peu d\'histoire',
    backstory_section: 'Ce projet a vu le jour comme un petit utilitaire personnel que j\'ai bricolé pour mes propres tâches quotidiennes. Au fil du temps, le script s\'est enrichi de nouvelles fonctionnalités, et lorsque les compilations manuelles sont devenues trop fastidieuses, j\'ai réécrit l\'architecture à partir de zéro en mettant l\'accent sur une interface épurée et une stabilité à toute épreuve. Résultat : il sort publiquement directement en v{version} — déjà éprouvé dans des flux de travail réels.',
    usage_release_title: 'Installation et utilisation (Windows)',
    usage_release_description: 'Vous trouverez les fichiers de la version dans la section Assets, tout en bas de cette page. Choisissez l\'option qui vous convient le mieux :',
    usage_release_win_setup_steps: `* Installeur (Setup.exe) — recommandé :
1. Téléchargez Setup.exe.
2. Exécutez-le et suivez l'assistant d'installation.
3. Lancez l'application via le raccourci du bureau ou le menu Démarrer.`,
    usage_release_win_portable_steps: `* Version portable (.zip) — aucune installation requise :
1. Téléchargez {app_name}-{version}-win-x64-portable.zip.
2. Extrayez-le dans le dossier de votre choix (important : ne lancez pas l'application directement depuis votre gestionnaire d'archives).
3. Exécutez le fichier .exe principal.`,
    win_smartscreen_attention_note: 'Attention : au premier lancement, Windows SmartScreen peut afficher un avertissement — cliquez sur « Informations complémentaires » → « Exécuter quand même ».',
    instructions_build_note: 'Les instructions de compilation depuis les sources et la documentation complète sont disponibles dans le [README]({readme}).',
    next_title: 'Et ensuite ?',
    next_description: 'L\'application couvre déjà tous les cas d\'usage essentiels, mais quelques points figurent encore sur la feuille de route :',
    next_steps_case: `• [ ] Versions pour macOS et Linux (x64)
• [ ] Optimisation des performances et du code
• [ ] Nouvelles fonctionnalités pour plus de confort`,
    back_to_release: 'Retour à la page de la version',
  },

  pt: {
    github_description: 'é um gestor de palavras-passe de ambiente de trabalho, offline e de código aberto, desenvolvido com NW.js (Node.js). Permite guardar as suas credenciais de forma segura em cartões de serviço limpos e fáceis de consultar — sem servidores na nuvem, rastreio ou telemetria.',
    screenshots_title: 'Capturas de ecrã',
    features_title: 'Funcionalidades',
    features_section: `* **Disposição em cartões:** Guarde nomes de serviços, nomes de utilizador, palavras-passe e notas opcionais em cartões limpos e organizados.
* **Pesquisa instantânea e ordenação personalizada:** Encontre qualquer registo de imediato ou arraste e reordene os cartões manualmente para os agrupar à sua maneira.
* **100% Offline:** Sem pedidos de rede, sem analítica e sem sincronização na nuvem — os seus dados nunca saem do seu computador.
* **Modos de instalação e portátil:** Execute como uma aplicação instalada tradicional (apenas Windows) ou coloque a versão portátil numa pen USB para a levar para qualquer lado.
* **Cópias de segurança portáteis (\`.cpk\`):** Exporte e importe cópias de segurança encriptadas e independentes da máquina para transferir facilmente o seu cofre entre dispositivos.
* **Área de transferência inteligente e reciclagem:** Limpa automaticamente os dados copiados da área de transferência após 15 segundos e mantém os registos eliminados na reciclagem durante 2 dias antes de serem apagados definitivamente.`,
    architecture_title: 'Arquitetura de segurança e armazenamento',
    architecture_section: `O **Copirka2** foi concebido de raiz para manter os seus dados protegidos tanto em disco como em memória:

* **Encriptação autenticada:** Nomes de serviços, inícios de sessão, palavras-passe e notas são encriptados com **AES-256-GCM**, utilizando um vetor de inicialização (IV) único por registo.
* **Derivação de chave:** A sua chave mestra é derivada exclusivamente em memória através de **scrypt**, combinando a sua palavra-passe mestra, um *salt* único do perfil e uma chave de instalação local (\`machine.key\`). A sua palavra-passe mestra nunca é guardada em lado nenhum.
* **Integração com Windows Hello / DPAPI:** A versão de instalação (Setup) para Windows suporta desbloqueio rápido ao associar a proteção da chave diretamente à sua conta de utilizador do sistema através da Windows DPAPI.
* **Proteção contra força bruta:** Tentativas falhadas repetidas de início de sessão ativam bloqueios temporários progressivos.
* **Tempos limite de sessão:**
  * Após **3 minutos** de inatividade, as ações sensíveis são bloqueadas até voltar a autenticar-se.
  * Após **5 minutos** de inatividade total, a sessão termina automaticamente e a chave de encriptação é apagada da memória.
* **Armazenamento SQLite isolado:** Cada perfil reside na sua própria base de dados SQLite autónoma:
  * *Versão instalada:* Guardada no diretório de dados de utilizador do sistema operativo (\`AppData\` / \`Application Support\` / \`~/.config\`).
  * *Versão portátil:* Guardada localmente numa pasta \`appdata\` mesmo ao lado do ficheiro executável.`,
    audit_title: 'Aviso sobre auditoria de segurança',
    audit_section: `Este projeto é software livre e de código aberto fornecido «TAL COMO ESTÁ» (AS IS). **Não** foi submetido a uma auditoria formal de segurança ou criptografia por entidades externas. Embora utilize primitivas amplamente testadas (**AES-256-GCM**, **scrypt**) através de bibliotecas criptográficas padrão, a aplicação é mantida por um único programador.

Se o seu modelo de ameaças exigir software formalmente auditado, tenha este aspeto em consideração.

Relatórios de segurança e divulgações de vulnerabilidades são sempre bem-vindos — aceda à secção **[Issues]({github}/issues)**.`,
    supported_platforms_installation_title: 'Plataformas suportadas e instalação',
    os_column: 'SO',
    distribution_column: 'Distribuição',
    support_status_column: 'Estado de suporte',
    win_distribution: 'Instalador (`.exe`) e Portátil (`.zip`)',
    win_support_status: '✅ Suporte total (Windows DPAPI disponível apenas na versão Setup)',
    linux_distribution: 'Experimental',
    linux_support_status: '🚧 Em desenvolvimento',
    macos_distribution: 'Experimental',
    macos_support_status: '🚧 Em desenvolvimento',
    download_title: 'Transferir uma versão compilada',
    download_section: `1. Aceda à página **[Releases]({github}/releases/latest)**.
2. Transfira o instalador ou o arquivo portátil para o seu sistema operativo.
3. Inicie a aplicação e crie um novo perfil com uma palavra-passe mestra forte.`,
    building_title: 'Compilar a partir do código-fonte',
    building_phrase: 'Irá precisar do **Node.js** e do **npm** instalados no seu computador.',
    clone_repo: 'Clonar o repositório',
    install_dependencies: 'Instalar dependências (também transfere o NW.js)',
    run_development: 'Executar em modo de desenvolvimento',
    build_app: 'Compilar a aplicação',
    important_note_title: 'Nota importante',
    important_note_section: 'Se perder a sua palavra-passe mestra, **não existe forma** de desencriptar a base de dados. Por conceção, não existe qualquer mecanismo de recuperação de palavra-passe — guarde a sua palavra-passe mestra num local seguro e faça cópias de segurança regulares do seu perfil `.cpk`.',
    bug_reports_feedback_title: 'Relatórios de erros e sugestões',
    bug_reports_feedback_section: `Encontrou um erro ou tem uma sugestão de funcionalidade? Abra um **[Issue]({github}/issues)**!

Verifique primeiro os issues existentes para saber se o problema já foi reportado. Caso contrário, esteja à vontade para abrir um novo — basta indicar o que fez, o que esperava que acontecesse, o que realmente aconteceu e a versão do seu SO e da aplicação.`,
    license_title: 'Licença',
    license_phrase: 'Este projeto é de código aberto e está licenciado sob a **Licença MIT**. Consulte o ficheiro [LICENSE](LICENSE) para mais detalhes.',
    header_release_title: 'Primeira versão de',
    pre_launch_note: 'Antes de executar a aplicação, não deixe de consultar o [README]({readme}) — contém notas de utilização importantes e detalhes sobre uma auditoria de código independente.',
    release_description: 'Olá! Esta é a primeira versão pública de',
    backstory_title: 'Um pouco de história',
    backstory_section: 'Este projeto começou como um pequeno utilitário pessoal que montei para as minhas tarefas diárias. Com o tempo, o script ganhou mais funcionalidades e, quando as compilações manuais se tornaram demasiado trabalhosas, reescrevi a arquitetura de raiz com foco numa interface limpa e numa estabilidade sólida. Como resultado, sai para o público diretamente na v{version} — já testada em fluxos de trabalho reais.',
    usage_release_title: 'Instalação e utilização (Windows)',
    usage_release_description: 'Pode obter os ficheiros da versão na secção Assets, mesmo no fundo desta página. Escolha a opção que mais lhe convier:',
    usage_release_win_setup_steps: `* Instalador (Setup.exe) — recomendado:
1. Transfira o Setup.exe.
2. Execute-o e siga o assistente de instalação.
3. Inicie a aplicação através do atalho do ambiente de trabalho ou do menu Iniciar.`,
    usage_release_win_portable_steps: `* Versão portátil (.zip) — não requer instalação:
1. Transfira {app_name}-{version}-win-x64-portable.zip.
2. Extraia-o para qualquer pasta que queira (importante: não execute a aplicação diretamente de dentro do gestor de arquivos).
3. Execute o ficheiro .exe principal.`,
    win_smartscreen_attention_note: 'Atenção: no primeiro arranque, o Windows SmartScreen pode mostrar um aviso — clique em «Mais informações» → «Executar mesmo assim».',
    instructions_build_note: 'As instruções de compilação a partir do código-fonte e a documentação completa estão disponíveis no [README]({readme}).',
    next_title: 'O que vem a seguir?',
    next_description: 'A aplicação já cobre todos os casos de uso essenciais, mas há alguns pontos no roteiro:',
    next_steps_case: `• [ ] Versões para macOS e Linux (x64)
• [ ] Otimização de desempenho e do código
• [ ] Novas funcionalidades de conveniência`,
    back_to_release: 'Voltar à página da versão',
  },

  zh: {
    github_description: '是一款基于 NW.js (Node.js) 构建的开源离线桌面密码管理器。它能让你将账号凭据安全地保存在简洁直观的服务卡片中——零云服务器、零追踪、零遥测。',
    screenshots_title: '界面截图',
    features_title: '核心功能',
    features_section: `* **卡片式布局：** 在简洁有序的卡片中保存服务名称、用户名、密码和可选备注。
* **即时搜索与自定义排序：** 实时检索任意条目，或通过拖拽手动调整卡片顺序以按你的习惯分组。
* **100% 纯离线：** 无任何网络请求、无统计分析、无云端同步——你的数据永远不会离开本地设备。
* **安装版与便携版：** 支持常规系统安装（仅限 Windows），也可将便携版放入 U 盘随身携带运行。
* **便携加密备份（\`.cpk\`）：** 导出和导入与设备无关的加密备份文件，轻松在不同设备间迁移密码库。
* **智能剪贴板与回收站：** 复制敏感信息 15 秒后自动清空剪贴板；删除的条目会在回收站中安全保留 2 天后再彻底清除。`,
    architecture_title: '安全与存储架构',
    architecture_section: `**Copirka2** 从底层设计入手，确保存储在磁盘和内存中的数据均处于严密保护之下：

* **认证加密：** 服务名称、登录名、密码和备注均采用 **AES-256-GCM** 算法加密，且每条记录都拥有独立的初始化向量（IV）。
* **密钥派生：** 主密钥完全在内存中通过 **scrypt** 派生，结合你的主密码、配置文件专属盐值（Salt）以及本地安装密钥（\`machine.key\`）生成。主密码绝不会以任何形式保存在本地。
* **Windows Hello / DPAPI 集成：** Windows 安装版支持通过 Windows DPAPI 将密钥保护直接绑定到当前系统用户账户，实现快速解锁。
* **防暴力破解保护：** 连续输错主密码将触发渐进式的临时锁定机制。
* **会话超时机制：**
  * 无操作 **3 分钟** 后，敏感操作将被锁定，需重新验证身份方可继续。
  * 完全闲置 **5 分钟** 后，会话自动结束，加密密钥随即从内存中彻底擦除。
* **隔离的 SQLite 存储：** 每个配置文件都保存在各自独立的 SQLite 数据库中：
  * *安装版：* 存放在操作系统的用户数据目录（\`AppData\` / \`Application Support\` / \`~/.config\`）。
  * *便携版：* 存放在可执行文件同级目录下的 \`appdata\` 文件夹中。`,
    audit_title: '安全审计免责声明',
    audit_section: `本项目为免费开源软件，按“原样”（AS IS）提供，**尚未**经过第三方机构的形式化安全或密码学审计。尽管项目通过标准加密库使用了久经考验的密码学原语（**AES-256-GCM**、**scrypt**），但应用本身由独立开发者维护。

如果你的威胁模型要求使用经过正式审计的软件，请务必留意这一点。

随时欢迎提交安全报告与漏洞披露——请前往 **[Issues]({github}/issues)**。`,
    supported_platforms_installation_title: '支持平台与安装',
    os_column: '操作系统',
    distribution_column: '分发形式',
    support_status_column: '支持状态',
    win_distribution: '安装程序（`.exe`）与便携版（`.zip`）',
    win_support_status: '✅ 完整支持（Windows DPAPI 仅在安装版中可用）',
    linux_distribution: '实验性',
    linux_support_status: '🚧 开发中',
    macos_distribution: '实验性',
    macos_support_status: '🚧 开发中',
    download_title: '下载预编译版本',
    download_section: `1. 前往 **[Releases]({github}/releases/latest)** 页面。
2. 下载适用于你操作系统的安装程序或便携版压缩包。
3. 启动应用并使用高强度主密码创建一个新配置文件。`,
    building_title: '从源码构建',
    building_phrase: '你的电脑上需要先安装 **Node.js** 和 **npm**。',
    clone_repo: '克隆仓库',
    install_dependencies: '安装依赖（同时会自动下载 NW.js）',
    run_development: '以开发模式运行',
    build_app: '构建应用',
    important_note_title: '重要提示',
    important_note_section: '一旦丢失主密码，将**没有任何办法**解密你的数据库。出于安全设计，本应用不提供任何密码找回机制——请妥善保管主密码，并定期备份你的 `.cpk` 配置文件。',
    bug_reports_feedback_title: '问题反馈与建议',
    bug_reports_feedback_section: `发现了 Bug 或有新功能建议？欢迎提交 **[Issue]({github}/issues)**！

提交前请先查看现有 Issues，确认是否已有类似报告。如果没有，请随时新建一个——只需附上你的操作步骤、预期结果、实际结果，以及操作系统和应用版本号即可。`,
    license_title: '开源许可证',
    license_phrase: '本项目基于 **MIT 许可证** 开源。详情请参阅 [LICENSE](LICENSE) 文件。',
    header_release_title: '首个正式版本',
    pre_launch_note: '运行应用前，请务必先阅读 [README]({readme})——其中包含重要的使用说明以及关于独立代码审计的详细信息。',
    release_description: '你好！这是以下应用的首次公开发布：',
    backstory_title: '一点背景故事',
    backstory_section: '这个项目最初只是我为自己日常事务随手编写的一个小工具。随着时间推移，脚本不断增加新功能，当手动构建变得过于繁琐时，我从零重写了整个架构，专注于简洁的界面和极其稳定的表现。因此，它直接以 v{version} 面向公众发布——早已在真实工作流程中经受过考验。',
    usage_release_title: '安装与使用（Windows）',
    usage_release_description: '你可以在本页最下方的 Assets 区域获取发布文件。请选择最适合你的方式：',
    usage_release_win_setup_steps: `* 安装程序（Setup.exe）——推荐：
1. 下载 Setup.exe。
2. 运行它并按照安装向导操作。
3. 通过桌面快捷方式或开始菜单启动应用。`,
    usage_release_win_portable_steps: `* 便携版（.zip）——无需安装：
1. 下载 {app_name}-{version}-win-x64-portable.zip。
2. 解压到你喜欢的任意文件夹（重要：请勿直接从压缩软件中运行程序）。
3. 运行主 .exe 文件。`,
    win_smartscreen_attention_note: '注意：首次启动时，Windows SmartScreen 可能会显示警告——点击「更多信息」→「仍要运行」。',
    instructions_build_note: '从源码构建的说明及完整文档请参阅 [README]({readme})。',
    next_title: '接下来呢？',
    next_description: '应用已经覆盖了所有核心使用场景，但路线图中还有几项计划：',
    next_steps_case: `• [ ] macOS 和 Linux (x64) 版本
• [ ] 性能与代码库优化
• [ ] 更多提升体验的新功能`,
    back_to_release: '返回发布页面',
  },

  ja: {
    github_description: 'は、NW.js (Node.js) で構築されたオープンソースのオフライン向けデスクトップパスワードマネージャーです。クラウドサーバーやトラッキング、テレメトリーを一切排除し、見やすく整理されたサービスカード形式で認証情報を安全にローカル保存できます。',
    screenshots_title: 'スクリーンショット',
    features_title: '主な機能',
    features_section: `* **カードベースのレイアウト：** サービス名、ユーザー名、パスワード、任意のメモをすっきりと整理されたカードに保存できます。
* **即時検索とカスタム並び替え：** 入力と同時に目的の項目を素早く検索したり、カードをドラッグして好みの順序に手動でグループ化したりできます。
* **100% オフライン：** ネットワーク通信、アクセス解析、クラウド同期は一切なし。データが端末の外に出ることはありません。
* **インストーラー版とポータブル版：** 通常のインストール形式（Windows のみ）のほか、ポータブル版を USB メモリに入れてどこへでも持ち運べます。
* **ポータブルバックアップ (\`.cpk\`)：** 環境に依存しない暗号化バックアップをエクスポート・インポートでき、別端末へのデータ移行も簡単です。
* **スマートクリップボードとゴミ箱：** コピーした機密情報は 15 秒後にクリップボードから自動消去され、削除した項目は完全消去されるまで 2 日間ゴミ箱に安全に保管されます。`,
    architecture_title: 'セキュリティとストレージ設計',
    architecture_section: `**Copirka2** は、ディスク上とメモリ上の両方でデータを堅牢に保護するようゼロから設計されています：

* **認証付き暗号化：** サービス名、ログイン ID、パスワード、メモはすべて **AES-256-GCM** で暗号化され、エントリごとに固有の初期化ベクトル（IV）が使用されます。
* **鍵導出：** マスターキーは、マスターパスワード・プロファイル固有のソルト・ローカルのインストールキー（\`machine.key\`）を組み合わせて **scrypt** によりメモリ上のみで導出されます。マスターパスワード自体が保存されることは一切ありません。
* **Windows Hello / DPAPI 連携：** Windows インストーラー版では、Windows DPAPI を介して OS のユーザーアカウントに鍵保護を直接紐付けることで、クイックロック解除に対応しています。
* **ブルートフォース対策：** ログインに連続して失敗すると、段階的に時間が増加する一時ロックが作動します。
* **セッションタイムアウト：**
  * **3 分間** 操作がない場合、再認証を行うまで機密操作がロックされます。
  * **5 分間** アイドル状態が続くとセッションが自動的に終了し、暗号化キーはメモリから消去されます。
* **分離された SQLite ストレージ：** 各プロファイルはそれぞれ独立した SQLite データベースとして保存されます：
  * *インストール版：* OS のユーザーデータディレクトリ（\`AppData\` / \`Application Support\` / \`~/.config\`）に保存。
  * *ポータブル版：* 実行ファイルと同じ階層の \`appdata\` フォルダ内にローカル保存。`,
    audit_title: 'セキュリティ監査に関する免責事項',
    audit_section: `本プロジェクトは「現状有姿（AS IS）」で提供されるフリーのオープンソースソフトウェアであり、第三者機関による公式なセキュリティ監査や暗号監査は**受けていません**。標準的な暗号ライブラリを通じて実績ある暗号プリミティブ（**AES-256-GCM**、**scrypt**）を採用していますが、アプリケーション自体は個人開発者によって保守されています。

正式な監査済みのソフトウェアが求められる脅威モデルの場合は、この点をご留意ください。

セキュリティに関する報告や脆弱性の情報提供はいつでも歓迎しています。**[Issues]({github}/issues)** よりお知らせください。`,
    supported_platforms_installation_title: '対応プラットフォームとインストール',
    os_column: 'OS',
    distribution_column: '配布形式',
    support_status_column: 'サポート状況',
    win_distribution: 'インストーラー (`.exe`) & ポータブル (`.zip`)',
    win_support_status: '✅ 完全サポート（Windows DPAPI はセットアップ版のみ対応）',
    linux_distribution: '実験的',
    linux_support_status: '🚧 開発中',
    macos_distribution: '実験的',
    macos_support_status: '🚧 開発中',
    download_title: 'ビルド済みリリースのダウンロード',
    download_section: `1. **[Releases]({github}/releases/latest)** ページにアクセスします。
2. お使いの OS 向けのインストーラーまたはポータブル版アーカイブをダウンロードします。
3. アプリを起動し、強力なマスターパスワードを設定して新しいプロファイルを作成します。`,
    building_title: 'ソースからのビルド',
    building_phrase: 'ビルドには、あらかじめ **Node.js** と **npm** がインストールされている必要があります。',
    clone_repo: 'リポジトリをクローン',
    install_dependencies: '依存関係をインストール（NW.js も自動的にダウンロードされます）',
    run_development: '開発モードで実行',
    build_app: 'アプリをビルド',
    important_note_title: '重要な注意事項',
    important_note_section: 'マスターパスワードを紛失した場合、データベースを復号する手段は**一切ありません**。設計上、パスワードのリカバリー機能は意図的に省かれています。マスターパスワードは安全な場所に保管し、`.cpk` プロファイルのバックアップを定期的に取得してください。',
    bug_reports_feedback_title: 'バグ報告とフィードバック',
    bug_reports_feedback_section: `バグの発見や機能のリクエストがある場合は、**[Issue]({github}/issues)** を作成してください！

投稿前に既存の Issue を確認し、すでに同じ内容が報告されていないかチェックをお願いします。未報告の場合は、行った操作・期待していた動作・実際に起きた現象、およびお使いの OS とアプリのバージョンを添えて新規作成してください。`,
    license_title: 'ライセンス',
    license_phrase: '本プロジェクトは **MIT ライセンス** のもとで公開されているオープンソースソフトウェアです。詳細は [LICENSE](LICENSE) ファイルをご確認ください。',
    header_release_title: '初回リリース：',
    pre_launch_note: 'アプリを起動する前に、必ず [README]({readme}) をご確認ください。重要な使用上の注意や、独立したコード監査に関する詳細が記載されています。',
    release_description: 'こんにちは！こちらが初の公開リリースです：',
    backstory_title: '開発の経緯',
    backstory_section: 'このプロジェクトは、自分の日々の作業のために手軽に作った小さな個人用ツールとして始まりました。時が経つにつれ機能が増えていき、手動ビルドが煩雑になってきたため、クリーンな UI と堅牢な安定性を重視してアーキテクチャをゼロから書き直しました。その結果、実際のワークフローですでに実戦テスト済みの v{version} として、いきなり一般公開される運びとなりました。',
    usage_release_title: 'インストールと使い方（Windows）',
    usage_release_description: 'リリースファイルは、このページの最下部にある Assets セクションから取得できます。ご都合に合った方法をお選びください：',
    usage_release_win_setup_steps: `* インストーラー（Setup.exe）— 推奨：
1. Setup.exe をダウンロードします。
2. 実行し、セットアップウィザードに従います。
3. デスクトップのショートカットまたはスタートメニューからアプリを起動します。`,
    usage_release_win_portable_steps: `* ポータブル版（.zip）— インストール不要：
1. {app_name}-{version}-win-x64-portable.zip をダウンロードします。
2. 好きなフォルダに解凍します（重要：アーカイブマネージャーの中から直接アプリを実行しないでください）。
3. メインの .exe ファイルを実行します。`,
    win_smartscreen_attention_note: 'ご注意：初回起動時に Windows SmartScreen が警告を表示する場合があります。「詳細情報」→「実行」をクリックしてください。',
    instructions_build_note: 'ソースからのビルド手順と完全なドキュメントは [README]({readme}) で確認できます。',
    next_title: '今後の予定',
    next_description: 'アプリはすでに主要なユースケースを網羅していますが、ロードマップにはいくつかの項目があります：',
    next_steps_case: `• [ ] macOS および Linux (x64) 版
• [ ] パフォーマンスとコードベースの最適化
• [ ] 利便性を高める新機能`,
    back_to_release: 'リリースページに戻る',
  },

  hi: {
    github_description: 'एक ओपन-सोर्स, ऑफ़लाइन डेस्कटॉप पासवर्ड मैनेजर है जिसे NW.js (Node.js) के साथ बनाया गया है। यह आपको बिना किसी क्लाउड सर्वर, ट्रैकिंग या टेलीमेट्री के अपने क्रेडेंशियल्स को साफ़ और आसान सर्विस कार्ड्स के रूप में सुरक्षित रखने की सुविधा देता है।',
    screenshots_title: 'स्क्रीनशॉट्स',
    features_title: 'मुख्य विशेषताएँ',
    features_section: `* **कार्ड-आधारित लेआउट:** सर्विस के नाम, यूज़रनेम, पासवर्ड और वैकल्पिक नोट्स को साफ़ और व्यवस्थित कार्ड्स में सेव करें।
* **तुरंत सर्च और कस्टम सॉर्टिंग:** किसी भी एंट्री को तुरंत खोजें, या अपने हिसाब से ग्रुप बनाने के लिए कार्ड्स को ड्रैग करके मैन्युअली व्यवस्थित करें।
* **100% ऑफ़लाइन:** कोई नेटवर्क रिक्वेस्ट नहीं, कोई एनालिटिक्स नहीं और कोई क्लाउड सिंक नहीं—आपका डेटा कभी भी आपके कंप्यूटर से बाहर नहीं जाता।
* **इंस्टॉलर और पोर्टेबल मोड:** इसे एक सामान्य इंस्टॉल्ड ऐप की तरह चलाएँ (केवल Windows के लिए) या पोर्टेबल बिल्ड को USB ड्राइव में रखकर कहीं भी साथ ले जाएँ।
* **पोर्टेबल बैकअप (\`.cpk\`):** डिवाइस बदलने पर अपने वॉल्ट को आसानी से मूव करने के लिए एन्क्रिप्टेड और मशीन-इंडिपेंडेंट बैकअप एक्सपोर्ट और इम्पोर्ट करें।
* **स्मार्ट क्लिपबोर्ड और ट्रैश:** कॉपी किए गए पासवर्ड या डेटा को 15 सेकंड बाद क्लिपबोर्ड से अपने-आप साफ़ कर देता है, और डिलीट की गई एंट्रीज़ को स्थायी रूप से हटाने से पहले 2 दिनों तक ट्रैश में सुरक्षित रखता है।`,
    architecture_title: 'सुरक्षा और स्टोरेज आर्किटेक्चर',
    architecture_section: `**Copirka2** को शुरुआत से ही इस तरह डिज़ाइन किया गया है कि आपका डेटा डिस्क और मेमोरी दोनों में पूरी तरह सुरक्षित रहे:

* **ऑथेंटिकेटेड एन्क्रिप्शन:** सर्विस के नाम, लॉगिन, पासवर्ड और नोट्स को प्रत्येक एंट्री के लिए एक यूनिक Initialization Vector (IV) के साथ **AES-256-GCM** का उपयोग करके एन्क्रिप्ट किया जाता है।
* **की डेरिवेशन (Key Derivation):** आपकी मास्टर की केवल मेमोरी में **scrypt** के माध्यम से तैयार की जाती है, जिसमें आपका मास्टर पासवर्ड, एक यूनिक प्रोफ़ाइल सॉल्ट और लोकल इंस्टॉलेशन की (\`machine.key\`) शामिल होती है। आपका मास्टर पासवर्ड कहीं भी सेव नहीं होता।
* **Windows Hello / DPAPI इंटीग्रेशन:** Windows सेटअप वर्ज़न Windows DPAPI के ज़रिए की प्रोटेक्शन को सीधे आपके OS यूज़र अकाउंट से जोड़कर क्विक अनलॉक सपोर्ट करता है।
* **ब्रूट-फ़ोर्स सुरक्षा:** बार-बार गलत लॉगिन प्रयास करने पर धीरे-धीरे बढ़ने वाला अस्थायी लॉकआउट सक्रिय हो जाता है।
* **सेशन टाइमआउट:**
  * **3 मिनट** तक कोई गतिविधि न होने पर, दोबारा ऑथेंटिकेशन करने तक संवेदनशील कार्रवाइयाँ लॉक हो जाती हैं।
  * **5 मिनट** तक निष्क्रिय रहने पर, आपका सेशन अपने-आप समाप्त हो जाता है और एन्क्रिप्शन की मेमोरी से मिटा दी जाती है।
* **आइसोलेटेड SQLite स्टोरेज:** प्रत्येक प्रोफ़ाइल अपने अलग SQLite डेटाबेस में सुरक्षित रहती है:
  * *इंस्टॉल्ड वर्ज़न:* आपके OS की यूज़र डेटा डायरेक्टरी (\`AppData\` / \`Application Support\` / \`~/.config\`) में सेव होता है।
  * *पोर्टेबल वर्ज़न:* एग्ज़िक्यूटेबल फ़ाइल के ठीक बगल में लोकल \`appdata\` फ़ोल्डर में सेव होता है।`,
    audit_title: 'सुरक्षा ऑडिट अस्वीकरण',
    audit_section: `यह प्रोजेक्ट एक निःशुल्क, ओपन-सोर्स सॉफ़्टवेयर है जिसे "जैसा है" (AS IS) के आधार पर उपलब्ध कराया गया है। इसका किसी बाहरी संस्था द्वारा औपचारिक सुरक्षा या क्रिप्टोग्राफ़िक ऑडिट **नहीं** किया गया है। हालाँकि यह मानक क्रिप्टो लाइब्रेरीज़ के ज़रिए जाँचे-परखे प्रिमिटिव्स (**AES-256-GCM**, **scrypt**) का उपयोग करता है, लेकिन इस ऐप का रखरखाव एक अकेले डेवलपर द्वारा किया जाता है।

यदि आपके थ्रेट मॉडल के लिए औपचारिक रूप से ऑडिट किए गए सॉफ़्टवेयर की आवश्यकता है, तो कृपया इस बात का ध्यान रखें।

सुरक्षा रिपोर्ट और कमज़ोरियों (vulnerabilities) की जानकारी का हमेशा स्वागत है—इसके लिए **[Issues]({github}/issues)** पर जाएँ।`,
    supported_platforms_installation_title: 'समर्थित प्लेटफ़ॉर्म और इंस्टॉलेशन',
    os_column: 'OS',
    distribution_column: 'वितरण (Distribution)',
    support_status_column: 'सपोर्ट स्थिति',
    win_distribution: 'इंस्टॉलर (`.exe`) और पोर्टेबल (`.zip`)',
    win_support_status: '✅ पूर्ण सपोर्ट (Windows DPAPI केवल Setup वर्ज़न में उपलब्ध)',
    linux_distribution: 'प्रयोगात्मक',
    linux_support_status: '🚧 विकासाधीन',
    macos_distribution: 'प्रयोगात्मक',
    macos_support_status: '🚧 विकासाधीन',
    download_title: 'प्री-बिल्ट रिलीज़ डाउनलोड करें',
    download_section: `1. **[Releases]({github}/releases/latest)** पेज पर जाएँ।
2. अपने OS के लिए इंस्टॉलर या पोर्टेबल आर्काइव डाउनलोड करें।
3. ऐप लॉन्च करें और एक मज़बूत मास्टर पासवर्ड के साथ नई प्रोफ़ाइल बनाएँ।`,
    building_title: 'सोर्स कोड से बिल्ड करें',
    building_phrase: 'इसके लिए आपके सिस्टम पर **Node.js** और **npm** इंस्टॉल होने चाहिए।',
    clone_repo: 'रिपॉज़िटरी क्लोन करें',
    install_dependencies: 'डिपेंडेंसीज़ इंस्टॉल करें (इससे NW.js भी डाउनलोड हो जाएगा)',
    run_development: 'डेवलपमेंट मोड में चलाएँ',
    build_app: 'ऐप बिल्ड करें',
    important_note_title: 'महत्वपूर्ण नोट',
    important_note_section: 'यदि आप अपना मास्टर पासवर्ड भूल जाते हैं या खो देते हैं, तो डेटाबेस को डिक्रिप्ट करने का **कोई तरीका नहीं** है। सुरक्षा डिज़ाइन के तहत इसमें पासवर्ड रिकवरी की कोई सुविधा नहीं रखी गई है—इसलिए अपना मास्टर पासवर्ड किसी सुरक्षित स्थान पर रखें और अपनी `.cpk` प्रोफ़ाइल का नियमित बैकअप लेते रहें।',
    bug_reports_feedback_title: 'बग रिपोर्ट और फ़ीडबैक',
    bug_reports_feedback_section: `कोई बग मिला है या किसी नए फ़ीचर का सुझाव देना चाहते हैं? एक **[Issue]({github}/issues)** खोलें!

कृपया पहले मौजूदा issues देख लें कि कहीं यह समस्या पहले से रिपोर्ट तो नहीं की गई है। यदि नहीं, तो बेझिझक नया issue बनाएँ—बस यह बताएँ कि आपने क्या किया, क्या होने की उम्मीद थी, वास्तव में क्या हुआ, और साथ में अपने OS और ऐप का वर्ज़न ज़रूर लिखें।`,
    license_title: 'लाइसेंस',
    license_phrase: 'यह प्रोजेक्ट ओपन-सोर्स है और **MIT License** के अंतर्गत लाइसेंस प्राप्त है। अधिक जानकारी के लिए [LICENSE](LICENSE) फ़ाइल देखें।',
    header_release_title: 'का पहला रिलीज़',
    pre_launch_note: 'ऐप चलाने से पहले [README]({readme}) ज़रूर देखें — इसमें उपयोग से जुड़े महत्वपूर्ण नोट्स और एक स्वतंत्र कोड ऑडिट के बारे में जानकारी दी गई है।',
    release_description: 'नमस्ते! यह पहला सार्वजनिक रिलीज़ है:',
    backstory_title: 'थोड़ी पृष्ठभूमि',
    backstory_section: 'यह प्रोजेक्ट शुरुआत में एक छोटी निजी उपयोगिता के रूप में शुरू हुआ था, जिसे मैंने अपने रोज़मर्रा के कामों के लिए जल्दी से बनाया था। समय के साथ इसमें कई नई सुविधाएँ जुड़ती गईं, और जब मैन्युअल बिल्ड बहुत झंझट भरे हो गए, तो मैंने एक साफ़-सुथरे UI और पूरी मज़बूती पर ध्यान देते हुए आर्किटेक्चर को शुरू से दोबारा लिखा। नतीजतन, यह सीधे v{version} के रूप में सार्वजनिक हो रहा है — जो वास्तविक कार्यप्रवाह में पहले ही परखा जा चुका है।',
    usage_release_title: 'इंस्टॉलेशन और उपयोग (Windows)',
    usage_release_description: 'इस पेज के सबसे नीचे Assets सेक्शन से आप रिलीज़ फ़ाइलें ले सकते हैं। अपने लिए सबसे उपयुक्त विकल्प चुनें:',
    usage_release_win_setup_steps: `* इंस्टॉलर (Setup.exe) — अनुशंसित:
1. Setup.exe डाउनलोड करें।
2. इसे चलाएँ और सेटअप विज़ार्ड का पालन करें।
3. डेस्कटॉप शॉर्टकट या Start मेन्यू से ऐप लॉन्च करें।`,
    usage_release_win_portable_steps: `* पोर्टेबल वर्ज़न (.zip) — इंस्टॉलेशन की ज़रूरत नहीं:
1. {app_name}-{version}-win-x64-portable.zip डाउनलोड करें।
2. इसे अपनी पसंद के किसी भी फ़ोल्डर में एक्सट्रैक्ट करें (महत्वपूर्ण: ऐप को सीधे आर्काइव मैनेजर के अंदर से न चलाएँ)।
3. मुख्य .exe फ़ाइल चलाएँ।`,
    win_smartscreen_attention_note: 'ध्यान दें: पहली बार चलाने पर Windows SmartScreen चेतावनी दिखा सकता है — "अधिक जानकारी" → "फिर भी चलाएँ" पर क्लिक करें।',
    instructions_build_note: 'सोर्स से बिल्ड करने के निर्देश और पूरा दस्तावेज़ीकरण [README]({readme}) में उपलब्ध है।',
    next_title: 'आगे क्या?',
    next_description: 'ऐप पहले से ही सभी मुख्य उपयोग मामलों को कवर करता है, लेकिन रोडमैप में कुछ चीज़ें अभी बाकी हैं:',
    next_steps_case: `• [ ] macOS और Linux (x64) के लिए बिल्ड
• [ ] परफ़ॉर्मेंस और कोडबेस का ऑप्टिमाइज़ेशन
• [ ] सुविधा बढ़ाने वाले नए फ़ीचर्स`,
    back_to_release: 'रिलीज़ पेज पर वापस जाएँ',
  },

  ar: {
    github_description: 'هو مدير كلمات مرور مكتبي مفتوح المصدر ويعمل دون اتصال بالإنترنت، مبني باستخدام NW.js (Node.js). يتيح لك حفظ بيانات الاعتماد الخاصة بك بأمان في بطاقات خدمات مرتبة وسهلة التصفح — دون أي خوادم سحابية أو تتبع أو جمع بيانات.',
    screenshots_title: 'لقطات الشاشة',
    features_title: 'المميزات',
    features_section: `* **تصميم يعتمد على البطاقات:** احفظ أسماء الخدمات وأسماء المستخدمين وكلمات المرور والملاحظات الاختيارية في بطاقات منظمة وواضحة.
* **بحث فوري وترتيب مخصص:** اعثر على أي إدخال أثناء الكتابة، أو اسحب البطاقات وأعد ترتيبها يدوياً لتجميعها بالطريقة التي تناسبك.
* **يعمل دون إنترنت بنسبة 100%:** لا توجد طلبات شبكة أو تحليلات أو مزامنة سحابية — بياناتك لا تغادر جهازك أبداً.
* **وضع التثبيت والوضع المحمول (Portable):** شغّله كتطبيق مثبت بالطريقة التقليدية (على نظام Windows فقط) أو ضع النسخة المحمولة على ذاكرة USB وخذها معك إلى أي مكان.
* **نسخ احتياطية محمولة (\`.cpk\`):** صدّر واستورد نسخاً احتياطية مشفرة ومستقلة عن الجهاز لنقل خزنتك بسهولة بين أجهزتك المختلفة.
* **حافظة ذكية وسلة مهملات:** مسح تلقائي للبيانات الحساسة المنسوخة من الحافظة بعد 15 ثانية، والاحتفاظ بالعناصر المحذوفة بأمان في سلة المهملات لمدة يومين قبل حذفها نهائياً.`,
    architecture_title: 'بنية الأمان والتخزين',
    architecture_section: `تم بناء **Copirka2** من الصفر لإبقاء بياناتك محمية ومغلقة بإحكام سواء على القرص أو في الذاكرة:

* **تشفير موثّق:** يتم تشفير أسماء الخدمات وبيانات الدخول وكلمات المرور والملاحظات باستخدام خوارزمية **AES-256-GCM** مع متجه تهيئة (IV) فريد لكل إدخال.
* **اشتقاق المفاتيح:** يتم اشتقاق مفتاحك الرئيسي في الذاكرة حصرياً باستخدام **scrypt**، وذلك بدمج كلمة المرور الرئيسية مع قيمة Salt فريدة للملف الشخصي ومفتاح تثبيت محلي (\`machine.key\`). لا يتم تخزين كلمة المرور الرئيسية في أي مكان على الإطلاق.
* **التكامل مع Windows Hello / DPAPI:** تدعم نسخة التثبيت (Setup) على نظام Windows الفتح السريع عن طريق ربط حماية المفتاح مباشرة بحساب المستخدم الخاص بك عبر Windows DPAPI.
* **الحماية من هجمات التخمين (Brute-Force):** تؤدي محاولات تسجيل الدخول الفاشلة المتكررة إلى حظر مؤقت تتزايد مدته تدريجياً.
* **مهلة الجلسة:**
  * بعد **3 دقائق** من عدم النشاط، يتم قفل الإجراءات الحساسة حتى تعيد المصادقة.
  * بعد **5 دقائق** من الخمول التام، تنتهي جلستك تلقائياً ويتم مسح مفتاح التشفير من الذاكرة.
* **تخزين SQLite معزول:** يُحفظ كل ملف شخصي في قاعدة بيانات SQLite مستقلة خاصة به:
  * *النسخة المثبتة:* تُحفظ في مجلد بيانات المستخدم الخاص بنظام التشغيل (\`AppData\` / \`Application Support\` / \`~/.config\`).
  * *النسخة المحمولة (Portable):* تُحفظ محلياً في مجلد \`appdata\` بجانب الملف التنفيذي مباشرة.`,
    audit_title: 'إخلاء مسؤولية حول التدقيق الأمني',
    audit_section: `هذا المشروع هو برنامج مجاني ومفتوح المصدر يُقدّم «كما هو» (AS IS). **لم** يخضع التطبيق لتدقيق أمني أو تشفيري رسمي من قبل جهة خارجية. ورغم اعتماده على خوارزميات موثوقة ومختبرة (**AES-256-GCM**، **scrypt**) عبر مكتبات تشفير قياسية، إلا أن التطبيق يُدار ويُطوّر من قبل مطور واحد.

إذا كان نموذج التهديد الخاص بك يتطلب برامج خضعت لتدقيق رسمي، فيُرجى أخذ ذلك بعين الاعتبار.

نرحب دائماً بالتقارير الأمنية والإبلاغ عن الثغرات — تفضل بزيارة قسم **[Issues]({github}/issues)**.`,
    supported_platforms_installation_title: 'المنصات المدعومة والتثبيت',
    os_column: 'نظام التشغيل',
    distribution_column: 'صيغة التوزيع',
    support_status_column: 'حالة الدعم',
    win_distribution: 'مثبّت (`.exe`) ونسخة محمولة (`.zip`)',
    win_support_status: '✅ دعم كامل (ميزة Windows DPAPI متوفرة في نسخة Setup فقط)',
    linux_distribution: 'تجريبي',
    linux_support_status: '🚧 قيد التطوير',
    macos_distribution: 'تجريبي',
    macos_support_status: '🚧 قيد التطوير',
    download_title: 'تنزيل إصدار جاهز',
    download_section: `1. انتقل إلى صفحة **[Releases]({github}/releases/latest)**.
2. حمّل المثبّت أو الأرشيف المحمول المتوافق مع نظام التشغيل لديك.
3. شغّل التطبيق وأنشئ ملفاً شخصياً جديداً بكلمة مرور رئيسية قوية.`,
    building_title: 'البناء من الكود المصدري',
    building_phrase: 'ستحتاج إلى وجود **Node.js** و **npm** مثبتين على جهازك.',
    clone_repo: 'استنساخ المستودع (Clone)',
    install_dependencies: 'تثبيت الاعتماديات (سيقوم هذا أيضاً بتنزيل NW.js)',
    run_development: 'التشغيل في وضع التطوير',
    build_app: 'بناء التطبيق',
    important_note_title: 'ملاحظة مهمة',
    important_note_section: 'إذا فقدت كلمة المرور الرئيسية، فلن تكون هناك **أي طريقة** لفك تشفير قاعدة بياناتك. لا يتضمن التطبيق أي آلية لاستعادة كلمة المرور وذلك حفاظاً على الأمان — احفظ كلمة المرور الرئيسية في مكان آمن وقم بعمل نسخ احتياطية لملفك الشخصي `.cpk` بانتظام.',
    bug_reports_feedback_title: 'الإبلاغ عن الأخطاء والملاحظات',
    bug_reports_feedback_section: `هل وجدت خطأً برمجياً أو لديك اقتراح لميزة جديدة؟ افتح **[Issue]({github}/issues)**!

يُرجى التحقق أولاً من البلاغات (Issues) الحالية للتأكد من عدم الإبلاغ عن المشكلة مسبقاً. وإذا لم تكن موجودة، فلا تتردد في فتح بلاغ جديد — فقط اذكر ما قمت به، وما كنت تتوقع حدوثه، وما حدث بالفعل، بالإضافة إلى إصدار نظام التشغيل وإصدار التطبيق لديك.`,
    license_title: 'الترخيص',
    license_phrase: 'هذا المشروع مفتوح المصدر ومرخّص بموجب **رخصة MIT**. راجع ملف [LICENSE](LICENSE) لمزيد من التفاصيل.',
    header_release_title: 'أول إصدار من',
    pre_launch_note: 'قبل تشغيل التطبيق، تأكد من الاطلاع على [README]({readme}) — فهو يتضمن ملاحظات استخدام مهمة وتفاصيل حول تدقيق مستقل للكود.',
    release_description: 'مرحباً! هذا هو أول إصدار عام من',
    backstory_title: 'لمحة عن الخلفية',
    backstory_section: 'بدأ هذا المشروع كأداة شخصية صغيرة جمعتها بنفسي لمهامي اليومية. مع مرور الوقت، اكتسب السكربت المزيد من الميزات، وعندما أصبحت عمليات البناء اليدوية مرهقة للغاية، أعدت كتابة البنية من الصفر مع التركيز على واجهة نظيفة واستقرار متين. ونتيجة لذلك، يظهر للعموم مباشرةً بإصدار v{version} — وقد خضع بالفعل للتجربة في سير عمل حقيقي.',
    usage_release_title: 'التثبيت والاستخدام (Windows)',
    usage_release_description: 'يمكنك الحصول على ملفات الإصدار من قسم Assets في أسفل هذه الصفحة. اختر الخيار الأنسب لك:',
    usage_release_win_setup_steps: `* المثبّت (Setup.exe) — موصى به:
1. نزّل ملف Setup.exe.
2. شغّله واتبع معالج الإعداد.
3. افتح التطبيق من اختصار سطح المكتب أو قائمة ابدأ.`,
    usage_release_win_portable_steps: `* النسخة المحمولة (.zip) — لا تتطلب تثبيتاً:
1. نزّل الملف {app_name}-{version}-win-x64-portable.zip.
2. استخرجه في أي مجلد تريده (مهم: لا تشغّل التطبيق مباشرة من داخل برنامج ضغط الملفات).
3. شغّل ملف .exe الرئيسي.`,
    win_smartscreen_attention_note: 'تنبيه: عند التشغيل الأول، قد يعرض Windows SmartScreen تحذيراً — انقر على «مزيد من المعلومات» ← «التشغيل على أي حال».',
    instructions_build_note: 'تتوفر تعليمات البناء من الكود المصدري والوثائق الكاملة في [README]({readme}).',
    next_title: 'ما التالي؟',
    next_description: 'يغطي التطبيق بالفعل جميع حالات الاستخدام الأساسية، لكن تبقى بعض النقاط على خارطة الطريق:',
    next_steps_case: `• [ ] إصدارات لنظامي macOS و Linux (x64)
• [ ] تحسين الأداء وقاعدة الكود
• [ ] ميزات جديدة لتحسين التجربة`,
    back_to_release: 'العودة إلى صفحة الإصدار',
  }

};
