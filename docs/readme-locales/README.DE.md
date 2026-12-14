<p align="center">
    <img src="../../assets/gitImages/copirka2-banner.png" alt="Copirka2 logo" />
</p>

<p align="center"><font size="6">Copirka2</font></p>


---

<p align="center"><a href="../../README.md">English</a>&ensp;&bull;&ensp;<a href="README.RU.md">Русский</a>&ensp;&bull;&ensp;<a href="README.ES.md">Español</a>&ensp;&bull;&ensp;<a href="README.PT.md">Português</a>&ensp;&bull;&ensp;<font size="5"><b>Deutsch</b></font>&ensp;&bull;&ensp;<a href="README.FR.md">Français</a>&ensp;&bull;&ensp;<a href="README.ZH.md">中文</a>&ensp;&bull;&ensp;<a href="README.HI.md">हिन्दी</a>&ensp;&bull;&ensp;<a href="README.AR.md">العربية</a>&ensp;&bull;&ensp;<a href="README.JA.md">日本語</a></p>

---


**Copirka2** ist ein quelloffener, lokaler Desktop-Passwort-Manager auf Basis von NW.js (Node.js). Damit speicherst du deine Zugangsdaten sicher in übersichtlichen Service-Karten – komplett ohne Cloud-Server, Tracking oder Telemetrie.


![Release](https://img.shields.io/github/v/release/xDarsic/Copirka)
![License](https://img.shields.io/badge/license-MIT-blue)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)
![Downloads](https://img.shields.io/github/downloads/xDarsic/Copirka/total)
![Stars](https://img.shields.io/github/stars/xDarsic/Copirka?style=social)


## 📸 Screenshots

<p align="center">
    <img src="../../assets/gitImages/app-signIn.png" alt="Sign-in screen" width="240" />
    <img src="../../assets/gitImages/app-newProfile.png" alt="New profile screen" width="240" />
    <img src="../../assets/gitImages/app-list.png" alt="Main entry list" width="240" />
    <img src="../../assets/gitImages/app-newEntry.png" alt="New entry form" width="240" />
</p>


## ✨ Funktionen

* **Kartenbasiertes Layout:** Speichere Dienstnamen, Benutzernamen, Passwörter und optionale Notizen in übersichtlichen Karten.
* **Sofortsuche & eigene Sortierung:** Finde jeden Eintrag direkt beim Tippen oder ordne Karten per Drag-and-Drop nach deinen Wünschen an.
* **100 % Offline:** Keine Netzwerkverbindungen, keine Analysedaten und keine Cloud-Synchronisation – deine Daten verlassen niemals deinen Rechner.
* **Installer- & Portable-Modus:** Nutze die App klassisch installiert (nur Windows) oder packe die Portable-Version auf einen USB-Stick für unterwegs.
* **Portables Backup (`.cpk`):** Exportiere und importiere verschlüsselte, geräteunabhängige Backups, um deinen Tresor mühelos umzuziehen.
* **Smarte Zwischenablage & Papierkorb:** Kopierte Zugangsdaten werden nach 15 Sekunden automatisch aus der Zwischenablage gelöscht; gelöschte Einträge bleiben 2 Tage lang sicher im Papierkorb, bevor sie endgültig entfernt werden.


## 🛡️ Sicherheits- & Speicherarchitektur

**Copirka2** wurde von Grund auf so entwickelt, dass deine Daten sowohl auf der Festplatte als auch im Arbeitsspeicher geschützt bleiben:

* **Authentifizierte Verschlüsselung:** Dienstnamen, Logins, Passwörter und Notizen werden mit **AES-256-GCM** und einem eigenen Initialisierungsvektor (IV) pro Eintrag verschlüsselt.
* **Schlüsselableitung:** Dein Master-Key wird ausschließlich im Arbeitsspeicher mittels **scrypt** aus deinem Master-Passwort, einem profilspezifischen Salt und einem lokalen Installationsschlüssel (`machine.key`) abgeleitet. Das Master-Passwort wird nirgendwo gespeichert.
* **Windows Hello / DPAPI-Integration:** Die Windows-Setup-Version unterstützt schnelles Entsperren, indem der Schlüsselschutz über die Windows DPAPI direkt an dein Benutzerkonto gebunden wird.
* **Brute-Force-Schutz:** Wiederholte Fehlversuche beim Login führen zu schrittweise längeren temporären Sperren.
* **Sitzungs-Timeouts:**
  * Nach **3 Minuten** Inaktivität werden sensible Aktionen gesperrt, bis du dich erneut authentifizierst.
  * Nach **5 Minuten** Leerlauf wird die Sitzung automatisch beendet und der Schlüssel aus dem Arbeitsspeicher gelöscht.
* **Isolierte SQLite-Speicherung:** Jedes Profil liegt in einer eigenen, eigenständigen SQLite-Datenbank:
  * *Installierte Version:* Im Benutzerdatenverzeichnis des Betriebssystems (`AppData` / `Application Support` / `~/.config`).
  * *Portable-Version:* Lokal in einem `appdata`-Ordner direkt neben der ausführbaren Datei.


## 🧪 Hinweis zum Sicherheitsaudit

Dieses Projekt ist freie Open-Source-Software und wird „WIE BESEHEN“ (AS IS) bereitgestellt. Es hat **kein** formelles externes Sicherheits- oder Kryptografie-Audit durchlaufen. Zwar setzt die App über Standardbibliotheken auf bewährte Verfahren (**AES-256-GCM**, **scrypt**), wird jedoch von einem einzelnen Entwickler gepflegt.

Falls dein Bedrohungsmodell offiziell auditierte Software erfordert, behalte dies bitte im Hinterkopf.

Sicherheitsberichte und Hinweise auf Schwachstellen sind jederzeit willkommen – erstelle dazu einfach ein **[Issue](https://github.com/xDarsic/Copirka/issues)**.


## 💻 Unterstützte Plattformen & Installation

| Betriebssystem | Bereitstellung | Support-Status |
| :--- | :--- | :--- |
| **Windows (x64)** | Installer (`.exe`) & Portable (`.zip`) | ✅ Voller Support (Windows DPAPI nur in der Setup-Version verfügbar) |
| **Linux (x64)** | Experimentell | 🚧 In Entwicklung |
| **macOS** | Experimentell | 🚧 In Entwicklung |

### Fertiges Release herunterladen
1. Öffne die Seite **[Releases](https://github.com/xDarsic/Copirka/releases/latest)**.
2. Lade den Installer oder das Portable-Archiv für dein Betriebssystem herunter.
3. Starte die App und erstelle ein neues Profil mit einem starken Master-Passwort.


## 🛠️ Aus dem Quellcode kompilieren

Auf deinem System müssen **Node.js** und **npm** installiert sein.

```bash
# 1. Repository klonen
git clone https://github.com/xDarsic/Copirka.git
cd Copirka

# 2. Abhängigkeiten installieren (lädt auch NW.js herunter)
npm install

# 3. Im Entwicklungsmodus starten
npm run dev

# 4. App bauen
npm run build
```


## ⚠️ Wichtiger Hinweis

Wenn du dein Master-Passwort vergisst, gibt es **keine Möglichkeit**, deine Datenbank zu entschlüsseln. Aus Sicherheitsgründen existiert bewusst keine Passwort-Wiederherstellung – bewahre dein Master-Passwort sicher auf und erstelle regelmäßig Backups deines `.cpk`-Profils.


## 🐛 Fehlerberichte & Feedback

Einen Bug gefunden oder einen Funktionswunsch? Erstelle ein **[Issue](https://github.com/xDarsic/Copirka/issues)**!

Schau bitte vorher in die bestehenden Issues, ob das Thema bereits gemeldet wurde. Falls nicht, eröffne gerne ein neues – gib dabei einfach an, was du getan hast, was du erwartet hast, was tatsächlich passiert ist sowie deine Betriebssystem- und App-Version.


## 📄 Lizenz

Dieses Projekt ist Open Source und steht unter der **MIT-Lizenz**. Details findest du in der Datei [LICENSE](LICENSE).
