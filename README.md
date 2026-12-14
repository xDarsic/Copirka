<p align="center">
    <img src="assets/gitImages/copirka2-banner.png" alt="Copirka2 logo" />
</p>

<p align="center"><font size="6">Copirka2</font></p>


---

<p align="center"><font size="5"><b>English</b></font>&ensp;&bull;&ensp;<a href="docs/readme-locales/README.RU.md">Русский</a>&ensp;&bull;&ensp;<a href="docs/readme-locales/README.ES.md">Español</a>&ensp;&bull;&ensp;<a href="docs/readme-locales/README.PT.md">Português</a>&ensp;&bull;&ensp;<a href="docs/readme-locales/README.DE.md">Deutsch</a>&ensp;&bull;&ensp;<a href="docs/readme-locales/README.FR.md">Français</a>&ensp;&bull;&ensp;<a href="docs/readme-locales/README.ZH.md">中文</a>&ensp;&bull;&ensp;<a href="docs/readme-locales/README.HI.md">हिन्दी</a>&ensp;&bull;&ensp;<a href="docs/readme-locales/README.AR.md">العربية</a>&ensp;&bull;&ensp;<a href="docs/readme-locales/README.JA.md">日本語</a></p>

---


**Copirka2** is an open-source, offline desktop password manager built with NW.js (Node.js). It lets you store your credentials securely as clean, easy-to-browse service cards—with zero cloud servers, tracking, or telemetry.


![Release](https://img.shields.io/github/v/release/xDarsic/Copirka)
![License](https://img.shields.io/badge/license-MIT-blue)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)
![Downloads](https://img.shields.io/github/downloads/xDarsic/Copirka/total)
![Stars](https://img.shields.io/github/stars/xDarsic/Copirka?style=social)


## 📸 Screenshots

<p align="center">
    <img src="assets/gitImages/app-signIn.png" alt="Sign-in screen" width="240" />
    <img src="assets/gitImages/app-newProfile.png" alt="New profile screen" width="240" />
    <img src="assets/gitImages/app-list.png" alt="Main entry list" width="240" />
    <img src="assets/gitImages/app-newEntry.png" alt="New entry form" width="240" />
</p>


## ✨ Features

* **Card-Based Layout:** Store service names, usernames, passwords, and optional notes in clean, organized cards.
* **Instant Search & Custom Sorting:** Find any entry on the fly, or drag and reorder cards manually to group things your way.
* **100% Offline:** No network requests, no analytics, and no cloud sync—your data never leaves your machine.
* **Installer & Portable Modes:** Run it as a standard installed app (Windows only) or drop the portable build onto a USB drive and take it anywhere.
* **Portable Backups (`.cpk`):** Export and import encrypted, machine-independent backups to easily move your vault between devices.
* **Smart Clipboard & Trash:** Automatically clears copied secrets from your clipboard after 15 seconds, and keeps deleted entries safely in the trash for 2 days before purging.


## 🛡️ Security & Storage Architecture

**Copirka2** is built from the ground up to keep your data locked down both on disk and in memory:

* **Authenticated Encryption:** Service names, logins, passwords, and notes are encrypted using **AES-256-GCM** with a unique Initialization Vector (IV) per entry.
* **Key Derivation:** Your master key is derived purely in memory using **scrypt**, combining your master password, a unique profile salt, and a local installation key (`machine.key`). Your master password is never stored anywhere.
* **Windows Hello / DPAPI Integration:** The Windows Setup version supports quick unlock by binding key protection directly to your OS user account via Windows DPAPI.
* **Brute-Force Protection:** Repeated failed login attempts trigger progressive temporary lockouts.
* **Session Timeouts:**
  * After **3 minutes** of inactivity, sensitive actions are locked until you re-authenticate.
  * After **5 minutes** of idle time, your session automatically ends and the encryption key is wiped from memory.
* **Isolated SQLite Storage:** Each profile lives in its own standalone SQLite database:
  * *Installed version:* Stored in your OS user data directory (`AppData` / `Application Support` / `~/.config`).
  * *Portable version:* Stored locally in an `appdata` folder right next to the executable.


## 🧪 Security Audit Disclaimer

This project is free, open-source software provided "AS IS." It has **not** undergone a formal third-party security or cryptographic audit. While it relies on battle-tested primitives (**AES-256-GCM**, **scrypt**) via standard crypto libraries, the app itself is maintained by a solo developer.

If your threat model requires formally audited software, please keep this in mind.

Security reports and vulnerability disclosures are always welcome—head over to **[Issues](https://github.com/xDarsic/Copirka/issues)**.


## 💻 Supported Platforms & Installation

| OS | Distribution | Support Status |
| :--- | :--- | :--- |
| **Windows (x64)** | Installer (`.exe`) & Portable (`.zip`) | ✅ Full support (Windows DPAPI available in Setup version only) |
| **Linux (x64)** | Experimental | 🚧 In development |
| **macOS** | Experimental | 🚧 In development |

### Download a Prebuilt Release
1. Go to the **[Releases](https://github.com/xDarsic/Copirka/releases/latest)** page.
2. Grab the installer or portable archive for your OS.
3. Launch the app and create a new profile with a strong master password.


## 🛠️ Building from Source

You'll need **Node.js** and **npm** installed on your machine.

```bash
# 1. Clone the repo
git clone https://github.com/xDarsic/Copirka.git
cd Copirka

# 2. Install dependencies (this also pulls down NW.js)
npm install

# 3. Run in development mode
npm run dev

# 4. Build the app
npm run build
```


## ⚠️ Important Note

If you lose your master password, there is **no way** to decrypt your database. By design, there is no password recovery mechanism—store your master password somewhere safe and back up your `.cpk` profile regularly.


## 🐛 Bug Reports & Feedback

Found a bug or have a feature request? Open an **[Issue](https://github.com/xDarsic/Copirka/issues)**!

Please check existing issues first to see if it's already been reported. If not, feel free to open a new one—just include what you did, what you expected to happen, what actually happened, and your OS and app version.


## 📄 License

This project is open-source and licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.
