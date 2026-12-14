<p align="center">
    <img src="../../assets/gitImages/copirka2-banner.png" alt="Copirka2 logo" />
</p>

<p align="center"><font size="6">Copirka2</font></p>


---

<p align="center"><a href="../../README.md">English</a>&ensp;&bull;&ensp;<a href="README.RU.md">Русский</a>&ensp;&bull;&ensp;<a href="README.ES.md">Español</a>&ensp;&bull;&ensp;<a href="README.PT.md">Português</a>&ensp;&bull;&ensp;<a href="README.DE.md">Deutsch</a>&ensp;&bull;&ensp;<font size="5"><b>Français</b></font>&ensp;&bull;&ensp;<a href="README.ZH.md">中文</a>&ensp;&bull;&ensp;<a href="README.HI.md">हिन्दी</a>&ensp;&bull;&ensp;<a href="README.AR.md">العربية</a>&ensp;&bull;&ensp;<a href="README.JA.md">日本語</a></p>

---


**Copirka2** est un gestionnaire de mots de passe desktop hors ligne et open source basé sur NW.js (Node.js). Il vous permet de stocker vos identifiants en toute sécurité sous forme de cartes de services claires et faciles à parcourir — sans serveur cloud, suivi ni télémétrie.


![Release](https://img.shields.io/github/v/release/xDarsic/Copirka)
![License](https://img.shields.io/badge/license-MIT-blue)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)
![Downloads](https://img.shields.io/github/downloads/xDarsic/Copirka/total)
![Stars](https://img.shields.io/github/stars/xDarsic/Copirka?style=social)


## 📸 Captures d'écran

<p align="center">
    <img src="../../assets/gitImages/app-signIn.png" alt="Sign-in screen" width="240" />
    <img src="../../assets/gitImages/app-newProfile.png" alt="New profile screen" width="240" />
    <img src="../../assets/gitImages/app-list.png" alt="Main entry list" width="240" />
    <img src="../../assets/gitImages/app-newEntry.png" alt="New entry form" width="240" />
</p>


## ✨ Fonctionnalités

* **Interface par cartes :** Enregistrez noms de services, identifiants, mots de passe et notes optionnelles dans des cartes claires et bien organisées.
* **Recherche instantanée et tri personnalisé :** Trouvez n'importe quelle entrée à la volée ou réorganisez vos cartes par glisser-déposer selon vos préférences.
* **100 % Hors ligne :** Aucune requête réseau, aucune analyse et aucune synchronisation cloud — vos données ne quittent jamais votre machine.
* **Modes installable et portable :** Utilisez l'application installée classiquement (Windows uniquement) ou copiez la version portable sur une clé USB pour l'emporter partout.
* **Sauvegardes portables (`.cpk`) :** Exportez et importez des sauvegardes chiffrées et indépendantes de la machine pour transférer facilement votre coffre-fort d'un appareil à l'autre.
* **Presse-papiers intelligent et corbeille :** Efface automatiquement les secrets copiés du presse-papiers après 15 secondes et conserve les entrées supprimées dans la corbeille pendant 2 jours avant suppression définitive.


## 🛡️ Architecture de sécurité et de stockage

**Copirka2** est conçu dès le départ pour verrouiller vos données aussi bien sur le disque qu'en mémoire :

* **Chiffrement authentifié :** Les noms de services, identifiants, mots de passe et notes sont chiffrés via **AES-256-GCM** avec un vecteur d'initialisation (IV) unique pour chaque entrée.
* **Dérivation de clé :** Votre clé maître est dérivée uniquement en mémoire via **scrypt**, en combinant votre mot de passe maître, un sel unique par profil et une clé d'installation locale (`machine.key`). Votre mot de passe maître n'est jamais stocké nulle part.
* **Intégration Windows Hello / DPAPI :** La version installable (Setup) sous Windows prend en charge le déverrouillage rapide en liant la protection de la clé directement à votre compte utilisateur via Windows DPAPI.
* **Protection contre la force brute :** Des tentatives de connexion infructueuses répétées déclenchent des verrouillages temporaires progressifs.
* **Expiration de session :**
  * Après **3 minutes** d'inactivité, les actions sensibles sont verrouillées jusqu'à une nouvelle authentification.
  * Après **5 minutes** d'inactivité totale, la session se ferme automatiquement et la clé de chiffrement est effacée de la mémoire.
* **Stockage SQLite isolé :** Chaque profil dispose de sa propre base de données SQLite autonome :
  * *Version installée :* Stockée dans le répertoire de données utilisateur du système (`AppData` / `Application Support` / `~/.config`).
  * *Version portable :* Stockée localement dans un dossier `appdata` juste à côté de l'exécutable.


## 🧪 Avertissement concernant l'audit de sécurité

Ce projet est un logiciel libre et open source fourni « EN L'ÉTAT » (AS IS). Il n'a **pas** fait l'objet d'un audit formel de sécurité ou de cryptographie par un tiers. Bien qu'il s'appuie sur des primitives éprouvées (**AES-256-GCM**, **scrypt**) via des bibliothèques cryptographiques standard, l'application est maintenue par un développeur indépendant.

Si votre modèle de menace exige un logiciel formellement audité, veuillez en tenir compte.

Les signalements de sécurité et divulgations de vulnérabilités sont toujours les bienvenus — rendez-vous dans l'onglet **[Issues](https://github.com/xDarsic/Copirka/issues)**.


## 💻 Plateformes prises en charge et installation

| OS | Distribution | Statut du support |
| :--- | :--- | :--- |
| **Windows (x64)** | Installeur (`.exe`) et Portable (`.zip`) | ✅ Support complet (Windows DPAPI disponible uniquement dans la version Setup) |
| **Linux (x64)** | Expérimental | 🚧 En développement |
| **macOS** | Expérimental | 🚧 En développement |

### Télécharger une version précompilée
1. Rendez-vous sur la page **[Releases](https://github.com/xDarsic/Copirka/releases/latest)**.
2. Téléchargez l'installeur ou l'archive portable correspondant à votre OS.
3. Lancez l'application et créez un nouveau profil avec un mot de passe maître robuste.


## 🛠️ Compiler depuis les sources

Vous aurez besoin de **Node.js** et **npm** installés sur votre machine.

```bash
# 1. Cloner le dépôt
git clone https://github.com/xDarsic/Copirka.git
cd Copirka

# 2. Installer les dépendances (télécharge également NW.js)
npm install

# 3. Lancer en mode développement
npm run dev

# 4. Compiler l'application
npm run build
```


## ⚠️ Note importante

Si vous perdez votre mot de passe maître, il n'existe **aucun moyen** de déchiffrer votre base de données. Par conception, aucun mécanisme de récupération n'est prévu — conservez votre mot de passe maître en lieu sûr et sauvegardez régulièrement votre profil `.cpk`.


## 🐛 Signalement de bugs et retours

Vous avez trouvé un bug ou souhaitez proposer une fonctionnalité ? Ouvrez une **[Issue](https://github.com/xDarsic/Copirka/issues)** !

Veuillez d'abord vérifier les issues existantes pour voir si le problème a déjà été signalé. Sinon, n'hésitez pas à en créer une nouvelle en précisant ce que vous avez fait, le comportement attendu, ce qui s'est réellement produit, ainsi que la version de votre OS et de l'application.


## 📄 Licence

Ce projet est open source et distribué sous **licence MIT**. Consultez le fichier [LICENSE](LICENSE) pour plus de détails.
