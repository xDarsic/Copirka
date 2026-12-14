<p align="center">
    <img src="../../assets/gitImages/copirka2-banner.png" alt="Copirka2 logo" />
</p>

<p align="center"><font size="6">Copirka2</font></p>


---

<p align="center"><a href="../../README.md">English</a>&ensp;&bull;&ensp;<a href="README.RU.md">Русский</a>&ensp;&bull;&ensp;<a href="README.ES.md">Español</a>&ensp;&bull;&ensp;<font size="5"><b>Português</b></font>&ensp;&bull;&ensp;<a href="README.DE.md">Deutsch</a>&ensp;&bull;&ensp;<a href="README.FR.md">Français</a>&ensp;&bull;&ensp;<a href="README.ZH.md">中文</a>&ensp;&bull;&ensp;<a href="README.HI.md">हिन्दी</a>&ensp;&bull;&ensp;<a href="README.AR.md">العربية</a>&ensp;&bull;&ensp;<a href="README.JA.md">日本語</a></p>

---


**Copirka2** é um gestor de palavras-passe de ambiente de trabalho, offline e de código aberto, desenvolvido com NW.js (Node.js). Permite guardar as suas credenciais de forma segura em cartões de serviço limpos e fáceis de consultar — sem servidores na nuvem, rastreio ou telemetria.


![Release](https://img.shields.io/github/v/release/xDarsic/Copirka)
![License](https://img.shields.io/badge/license-MIT-blue)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)
![Downloads](https://img.shields.io/github/downloads/xDarsic/Copirka/total)
![Stars](https://img.shields.io/github/stars/xDarsic/Copirka?style=social)


## 📸 Capturas de ecrã

<p align="center">
    <img src="../../assets/gitImages/app-signIn.png" alt="Sign-in screen" width="240" />
    <img src="../../assets/gitImages/app-newProfile.png" alt="New profile screen" width="240" />
    <img src="../../assets/gitImages/app-list.png" alt="Main entry list" width="240" />
    <img src="../../assets/gitImages/app-newEntry.png" alt="New entry form" width="240" />
</p>


## ✨ Funcionalidades

* **Disposição em cartões:** Guarde nomes de serviços, nomes de utilizador, palavras-passe e notas opcionais em cartões limpos e organizados.
* **Pesquisa instantânea e ordenação personalizada:** Encontre qualquer registo de imediato ou arraste e reordene os cartões manualmente para os agrupar à sua maneira.
* **100% Offline:** Sem pedidos de rede, sem analítica e sem sincronização na nuvem — os seus dados nunca saem do seu computador.
* **Modos de instalação e portátil:** Execute como uma aplicação instalada tradicional (apenas Windows) ou coloque a versão portátil numa pen USB para a levar para qualquer lado.
* **Cópias de segurança portáteis (`.cpk`):** Exporte e importe cópias de segurança encriptadas e independentes da máquina para transferir facilmente o seu cofre entre dispositivos.
* **Área de transferência inteligente e reciclagem:** Limpa automaticamente os dados copiados da área de transferência após 15 segundos e mantém os registos eliminados na reciclagem durante 2 dias antes de serem apagados definitivamente.


## 🛡️ Arquitetura de segurança e armazenamento

O **Copirka2** foi concebido de raiz para manter os seus dados protegidos tanto em disco como em memória:

* **Encriptação autenticada:** Nomes de serviços, inícios de sessão, palavras-passe e notas são encriptados com **AES-256-GCM**, utilizando um vetor de inicialização (IV) único por registo.
* **Derivação de chave:** A sua chave mestra é derivada exclusivamente em memória através de **scrypt**, combinando a sua palavra-passe mestra, um *salt* único do perfil e uma chave de instalação local (`machine.key`). A sua palavra-passe mestra nunca é guardada em lado nenhum.
* **Integração com Windows Hello / DPAPI:** A versão de instalação (Setup) para Windows suporta desbloqueio rápido ao associar a proteção da chave diretamente à sua conta de utilizador do sistema através da Windows DPAPI.
* **Proteção contra força bruta:** Tentativas falhadas repetidas de início de sessão ativam bloqueios temporários progressivos.
* **Tempos limite de sessão:**
  * Após **3 minutos** de inatividade, as ações sensíveis são bloqueadas até voltar a autenticar-se.
  * Após **5 minutos** de inatividade total, a sessão termina automaticamente e a chave de encriptação é apagada da memória.
* **Armazenamento SQLite isolado:** Cada perfil reside na sua própria base de dados SQLite autónoma:
  * *Versão instalada:* Guardada no diretório de dados de utilizador do sistema operativo (`AppData` / `Application Support` / `~/.config`).
  * *Versão portátil:* Guardada localmente numa pasta `appdata` mesmo ao lado do ficheiro executável.


## 🧪 Aviso sobre auditoria de segurança

Este projeto é software livre e de código aberto fornecido «TAL COMO ESTÁ» (AS IS). **Não** foi submetido a uma auditoria formal de segurança ou criptografia por entidades externas. Embora utilize primitivas amplamente testadas (**AES-256-GCM**, **scrypt**) através de bibliotecas criptográficas padrão, a aplicação é mantida por um único programador.

Se o seu modelo de ameaças exigir software formalmente auditado, tenha este aspeto em consideração.

Relatórios de segurança e divulgações de vulnerabilidades são sempre bem-vindos — aceda à secção **[Issues](https://github.com/xDarsic/Copirka/issues)**.


## 💻 Plataformas suportadas e instalação

| SO | Distribuição | Estado de suporte |
| :--- | :--- | :--- |
| **Windows (x64)** | Instalador (`.exe`) e Portátil (`.zip`) | ✅ Suporte total (Windows DPAPI disponível apenas na versão Setup) |
| **Linux (x64)** | Experimental | 🚧 Em desenvolvimento |
| **macOS** | Experimental | 🚧 Em desenvolvimento |

### Transferir uma versão compilada
1. Aceda à página **[Releases](https://github.com/xDarsic/Copirka/releases/latest)**.
2. Transfira o instalador ou o arquivo portátil para o seu sistema operativo.
3. Inicie a aplicação e crie um novo perfil com uma palavra-passe mestra forte.


## 🛠️ Compilar a partir do código-fonte

Irá precisar do **Node.js** e do **npm** instalados no seu computador.

```bash
# 1. Clonar o repositório
git clone https://github.com/xDarsic/Copirka.git
cd Copirka

# 2. Instalar dependências (também transfere o NW.js)
npm install

# 3. Executar em modo de desenvolvimento
npm run dev

# 4. Compilar a aplicação
npm run build
```


## ⚠️ Nota importante

Se perder a sua palavra-passe mestra, **não existe forma** de desencriptar a base de dados. Por conceção, não existe qualquer mecanismo de recuperação de palavra-passe — guarde a sua palavra-passe mestra num local seguro e faça cópias de segurança regulares do seu perfil `.cpk`.


## 🐛 Relatórios de erros e sugestões

Encontrou um erro ou tem uma sugestão de funcionalidade? Abra um **[Issue](https://github.com/xDarsic/Copirka/issues)**!

Verifique primeiro os issues existentes para saber se o problema já foi reportado. Caso contrário, esteja à vontade para abrir um novo — basta indicar o que fez, o que esperava que acontecesse, o que realmente aconteceu e a versão do seu SO e da aplicação.


## 📄 Licença

Este projeto é de código aberto e está licenciado sob a **Licença MIT**. Consulte o ficheiro [LICENSE](LICENSE) para mais detalhes.
