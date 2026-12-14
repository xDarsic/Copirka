<p align="center">
    <img src="../../assets/gitImages/copirka2-banner.png" alt="Copirka2 logo" />
</p>

<p align="center"><font size="6">Copirka2</font></p>


---

<p align="center"><a href="../../README.md">English</a>&ensp;&bull;&ensp;<a href="README.RU.md">Русский</a>&ensp;&bull;&ensp;<font size="5"><b>Español</b></font>&ensp;&bull;&ensp;<a href="README.PT.md">Português</a>&ensp;&bull;&ensp;<a href="README.DE.md">Deutsch</a>&ensp;&bull;&ensp;<a href="README.FR.md">Français</a>&ensp;&bull;&ensp;<a href="README.ZH.md">中文</a>&ensp;&bull;&ensp;<a href="README.HI.md">हिन्दी</a>&ensp;&bull;&ensp;<a href="README.AR.md">العربية</a>&ensp;&bull;&ensp;<a href="README.JA.md">日本語</a></p>

---


**Copirka2** es un gestor de contraseñas de escritorio offline y de código abierto construido con NW.js (Node.js). Te permite guardar tus credenciales de forma segura en tarjetas de servicio limpias y fáciles de consultar, sin servidores en la nube, rastreo ni telemetría.


![Release](https://img.shields.io/github/v/release/xDarsic/Copirka)
![License](https://img.shields.io/badge/license-MIT-blue)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)
![Downloads](https://img.shields.io/github/downloads/xDarsic/Copirka/total)
![Stars](https://img.shields.io/github/stars/xDarsic/Copirka?style=social)


## 📸 Capturas de pantalla

<p align="center">
    <img src="../../assets/gitImages/app-signIn.png" alt="Sign-in screen" width="240" />
    <img src="../../assets/gitImages/app-newProfile.png" alt="New profile screen" width="240" />
    <img src="../../assets/gitImages/app-list.png" alt="Main entry list" width="240" />
    <img src="../../assets/gitImages/app-newEntry.png" alt="New entry form" width="240" />
</p>


## ✨ Características

* **Diseño basado en tarjetas:** Guarda nombres de servicios, usuarios, contraseñas y notas opcionales en tarjetas limpias y organizadas.
* **Búsqueda instantánea y orden personalizado:** Encuentra cualquier entrada al vuelo o arrastra y reordena las tarjetas manualmente para agruparlas a tu gusto.
* **100 % Offline:** Sin peticiones de red, sin analíticas y sin sincronización en la nube: tus datos nunca salen de tu equipo.
* **Modo instalable y portable:** Úsalo como una aplicación instalada tradicional (solo Windows) o lleva la versión portable en una memoria USB a cualquier parte.
* **Copias de seguridad portables (`.cpk`):** Exporta e importa respaldos cifrados e independientes del equipo para mover tu bóveda fácilmente entre dispositivos.
* **Portapapeles inteligente y papelera:** Limpia automáticamente los datos copiados del portapapeles tras 15 segundos y conserva las entradas eliminadas en la papelera durante 2 días antes de borrarlas definitivamente.


## 🛡️ Arquitectura de seguridad y almacenamiento

**Copirka2** está diseñado desde cero para mantener tus datos protegidos tanto en disco como en memoria:

* **Cifrado autenticado:** Los nombres de servicios, usuarios, contraseñas y notas se cifran mediante **AES-256-GCM** con un vector de inicialización (IV) único por entrada.
* **Derivación de claves:** Tu clave maestra se deriva exclusivamente en memoria usando **scrypt**, combinando tu contraseña maestra, un *salt* único por perfil y una clave de instalación local (`machine.key`). Tu contraseña maestra nunca se almacena en ningún sitio.
* **Integración con Windows Hello / DPAPI:** La versión instalable de Windows permite el desbloqueo rápido vinculando la protección de la clave directamente a tu cuenta de usuario del sistema mediante Windows DPAPI.
* **Protección contra fuerza bruta:** Los intentos fallidos repetidos de inicio de sesión activan bloqueos temporales progresivos.
* **Tiempos de espera de sesión:**
  * Tras **3 minutos** de inactividad, las acciones sensibles se bloquean hasta que vuelvas a autenticarte.
  * Tras **5 minutos** de inactividad, la sesión se cierra automáticamente y la clave de cifrado se borra de la memoria.
* **Almacenamiento SQLite aislado:** Cada perfil reside en su propia base de datos SQLite independiente:
  * *Versión instalada:* Guardada en el directorio de datos de usuario del sistema (`AppData` / `Application Support` / `~/.config`).
  * *Versión portable:* Guardada localmente en una carpeta `appdata` junto al ejecutable.


## 🧪 Aviso sobre auditoría de seguridad

Este proyecto es software libre y de código abierto proporcionado «TAL CUAL» (AS IS). **No** ha sido sometido a una auditoría formal de seguridad o criptografía por terceros. Aunque utiliza primitivas ampliamente probadas (**AES-256-GCM**, **scrypt**) a través de librerías criptográficas estándar, la aplicación es mantenida por un único desarrollador.

Si tu modelo de amenazas exige software auditado formalmente, ten esto en cuenta.

Los reportes de seguridad y avisos de vulnerabilidades siempre son bienvenidos: pásate por **[Issues](https://github.com/xDarsic/Copirka/issues)**.


## 💻 Plataformas compatibles e instalación

| SO | Distribución | Estado de soporte |
| :--- | :--- | :--- |
| **Windows (x64)** | Instalador (`.exe`) y Portable (`.zip`) | ✅ Soporte completo (Windows DPAPI disponible solo en la versión Setup) |
| **Linux (x64)** | Experimental | 🚧 En desarrollo |
| **macOS** | Experimental | 🚧 En desarrollo |

### Descargar una versión compilada
1. Ve a la página de **[Releases](https://github.com/xDarsic/Copirka/releases/latest)**.
2. Descarga el instalador o el archivo portable para tu sistema operativo.
3. Abre la aplicación y crea un nuevo perfil con una contraseña maestra robusta.


## 🛠️ Compilar desde el código fuente

Necesitarás tener **Node.js** y **npm** instalados en tu equipo.

```bash
# 1. Clona el repositorio
git clone https://github.com/xDarsic/Copirka.git
cd Copirka

# 2. Instala las dependencias (esto también descarga NW.js)
npm install

# 3. Ejecuta en modo desarrollo
npm run dev

# 4. Compila la aplicación
npm run build
```


## ⚠️ Nota importante

Si pierdes tu contraseña maestra, **no hay forma** de descifrar tu base de datos. Por diseño, no existe ningún mecanismo de recuperación de contraseña: guarda tu contraseña maestra en un lugar seguro y haz copias de seguridad periódicas de tu perfil `.cpk`.


## 🐛 Reporte de errores y sugerencias

¿Encontraste un error o tienes una sugerencia? ¡Abre un **[Issue](https://github.com/xDarsic/Copirka/issues)**!

Revisa primero los issues existentes para comprobar si ya se ha reportado. Si no es así, abre uno nuevo indicando qué hiciste, qué esperabas que ocurriera, qué pasó realmente y la versión de tu SO y de la aplicación.


## 📄 Licencia

Este proyecto es de código abierto y se distribuye bajo la **Licencia MIT**. Consulta el archivo [LICENSE](LICENSE) para más detalles.
