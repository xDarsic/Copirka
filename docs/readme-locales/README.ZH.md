<p align="center">
    <img src="../../assets/gitImages/copirka2-banner.png" alt="Copirka2 logo" />
</p>

<p align="center"><font size="6">Copirka2</font></p>


---

<p align="center"><a href="../../README.md">English</a>&ensp;&bull;&ensp;<a href="README.RU.md">Русский</a>&ensp;&bull;&ensp;<a href="README.ES.md">Español</a>&ensp;&bull;&ensp;<a href="README.PT.md">Português</a>&ensp;&bull;&ensp;<a href="README.DE.md">Deutsch</a>&ensp;&bull;&ensp;<a href="README.FR.md">Français</a>&ensp;&bull;&ensp;<font size="5"><b>中文</b></font>&ensp;&bull;&ensp;<a href="README.HI.md">हिन्दी</a>&ensp;&bull;&ensp;<a href="README.AR.md">العربية</a>&ensp;&bull;&ensp;<a href="README.JA.md">日本語</a></p>

---


**Copirka2** 是一款基于 NW.js (Node.js) 构建的开源离线桌面密码管理器。它能让你将账号凭据安全地保存在简洁直观的服务卡片中——零云服务器、零追踪、零遥测。


![Release](https://img.shields.io/github/v/release/xDarsic/Copirka)
![License](https://img.shields.io/badge/license-MIT-blue)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey)
![Downloads](https://img.shields.io/github/downloads/xDarsic/Copirka/total)
![Stars](https://img.shields.io/github/stars/xDarsic/Copirka?style=social)


## 📸 界面截图

<p align="center">
    <img src="../../assets/gitImages/app-signIn.png" alt="Sign-in screen" width="240" />
    <img src="../../assets/gitImages/app-newProfile.png" alt="New profile screen" width="240" />
    <img src="../../assets/gitImages/app-list.png" alt="Main entry list" width="240" />
    <img src="../../assets/gitImages/app-newEntry.png" alt="New entry form" width="240" />
</p>


## ✨ 核心功能

* **卡片式布局：** 在简洁有序的卡片中保存服务名称、用户名、密码和可选备注。
* **即时搜索与自定义排序：** 实时检索任意条目，或通过拖拽手动调整卡片顺序以按你的习惯分组。
* **100% 纯离线：** 无任何网络请求、无统计分析、无云端同步——你的数据永远不会离开本地设备。
* **安装版与便携版：** 支持常规系统安装（仅限 Windows），也可将便携版放入 U 盘随身携带运行。
* **便携加密备份（`.cpk`）：** 导出和导入与设备无关的加密备份文件，轻松在不同设备间迁移密码库。
* **智能剪贴板与回收站：** 复制敏感信息 15 秒后自动清空剪贴板；删除的条目会在回收站中安全保留 2 天后再彻底清除。


## 🛡️ 安全与存储架构

**Copirka2** 从底层设计入手，确保存储在磁盘和内存中的数据均处于严密保护之下：

* **认证加密：** 服务名称、登录名、密码和备注均采用 **AES-256-GCM** 算法加密，且每条记录都拥有独立的初始化向量（IV）。
* **密钥派生：** 主密钥完全在内存中通过 **scrypt** 派生，结合你的主密码、配置文件专属盐值（Salt）以及本地安装密钥（`machine.key`）生成。主密码绝不会以任何形式保存在本地。
* **Windows Hello / DPAPI 集成：** Windows 安装版支持通过 Windows DPAPI 将密钥保护直接绑定到当前系统用户账户，实现快速解锁。
* **防暴力破解保护：** 连续输错主密码将触发渐进式的临时锁定机制。
* **会话超时机制：**
  * 无操作 **3 分钟** 后，敏感操作将被锁定，需重新验证身份方可继续。
  * 完全闲置 **5 分钟** 后，会话自动结束，加密密钥随即从内存中彻底擦除。
* **隔离的 SQLite 存储：** 每个配置文件都保存在各自独立的 SQLite 数据库中：
  * *安装版：* 存放在操作系统的用户数据目录（`AppData` / `Application Support` / `~/.config`）。
  * *便携版：* 存放在可执行文件同级目录下的 `appdata` 文件夹中。


## 🧪 安全审计免责声明

本项目为免费开源软件，按“原样”（AS IS）提供，**尚未**经过第三方机构的形式化安全或密码学审计。尽管项目通过标准加密库使用了久经考验的密码学原语（**AES-256-GCM**、**scrypt**），但应用本身由独立开发者维护。

如果你的威胁模型要求使用经过正式审计的软件，请务必留意这一点。

随时欢迎提交安全报告与漏洞披露——请前往 **[Issues](https://github.com/xDarsic/Copirka/issues)**。


## 💻 支持平台与安装

| 操作系统 | 分发形式 | 支持状态 |
| :--- | :--- | :--- |
| **Windows (x64)** | 安装程序（`.exe`）与便携版（`.zip`） | ✅ 完整支持（Windows DPAPI 仅在安装版中可用） |
| **Linux (x64)** | 实验性 | 🚧 开发中 |
| **macOS** | 实验性 | 🚧 开发中 |

### 下载预编译版本
1. 前往 **[Releases](https://github.com/xDarsic/Copirka/releases/latest)** 页面。
2. 下载适用于你操作系统的安装程序或便携版压缩包。
3. 启动应用并使用高强度主密码创建一个新配置文件。


## 🛠️ 从源码构建

你的电脑上需要先安装 **Node.js** 和 **npm**。

```bash
# 1. 克隆仓库
git clone https://github.com/xDarsic/Copirka.git
cd Copirka

# 2. 安装依赖（同时会自动下载 NW.js）
npm install

# 3. 以开发模式运行
npm run dev

# 4. 构建应用
npm run build
```


## ⚠️ 重要提示

一旦丢失主密码，将**没有任何办法**解密你的数据库。出于安全设计，本应用不提供任何密码找回机制——请妥善保管主密码，并定期备份你的 `.cpk` 配置文件。


## 🐛 问题反馈与建议

发现了 Bug 或有新功能建议？欢迎提交 **[Issue](https://github.com/xDarsic/Copirka/issues)**！

提交前请先查看现有 Issues，确认是否已有类似报告。如果没有，请随时新建一个——只需附上你的操作步骤、预期结果、实际结果，以及操作系统和应用版本号即可。


## 📄 开源许可证

本项目基于 **MIT 许可证** 开源。详情请参阅 [LICENSE](LICENSE) 文件。
