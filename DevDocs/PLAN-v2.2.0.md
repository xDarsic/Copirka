# Copirka2 — План-кейсы релиза v2.2.0

> Рабочий документ. Составлен по итогам разбора кодовой базы и запроса на релиз.
> Формат кейса: **Симптом → Гипотеза/Причина → Предлагаемое решение → Критерии приёмки**.

---

## 0. Решение по версии

Текущая версия — **2.1.1** ([`src/package.json`](src/package.json:3), [`package.json`](package.json:3)).

Набор задач выходит за рамки патча: добавление генератора паролей, замена иконочного слоя на SVG,
доведение кросс-платформенных сборок — это **минорный релиз**.

**Решение: поднять версию до `2.2.0`.**

Файлы, где правится версия:
- [`src/package.json`](src/package.json:3) — `version`
- [`src/package.json`](src/package.json:4) — `version_date` (обновить на дату релиза)
- [`package.json`](package.json:3) — `version` (builder)
- EULA-тексты подставляют `{version}` автоматически ([`scripts/build.js`](scripts/build.js:219)) — проверять не нужно.

**Критерий приёмки:** `node scripts/build.js win portable` собирает артефакт с `2.2.0` в имени и в метаданных exe.

---

## 1. Легенда приоритетов

| Приоритет | Значение |
|-----------|----------|
| `P0` | Блокер релиза (сборка/критичный баг) |
| `P1` | Обязательно к релизу (функционал/UX) |
| `P2` | Желательно, можно отложить на 2.2.x |

---

## Workstream A. Кросс-платформенные сборки (mac / linux)

**Цель:** довести сборки для macOS и Linux до рабочего состояния и «погонять» приложения на этих ОС.

### A0. Общий контекст сборки
- Точка входа: [`scripts/build.js`](scripts/build.js:488) (`main()`), таски `winPortable/winSetup/linuxPortable/macPortable` ([`scripts/build.js`](scripts/build.js:434)).
- Загрузка движка: [`scripts/install_nw.js`](scripts/install_nw.js:172) (`ensureEngine`).
- Платформы движка: [`build.config.json`](build.config.json:9) (`nw.platforms`).
- Интерактивное меню: [`scripts/build.js`](scripts/build.js:439).

### A1. macOS: сборка возможна только на macOS (P0)
**Симптом:** на Windows сборка `mac` падает с честной ошибкой ([`scripts/build.js`](scripts/build.js:371)); при `--allow-broken-mac` движок распаковывается без симлинков и `.app` не запускается.

**Причина:** `.app`-бандл NW.js содержит симлинки (`Versions/Current`, `Resources`), которые распаковщик Windows не создаёт. Проверка целостности движка — [`scripts/install_nw.js`](scripts/install_nw.js:117) (`getCriticalPaths`) / [`verifyEngine`](scripts/install_nw.js:131).

**Решение:**
1. Основной путь — сборка на macOS-хосте (локально или CI-runner).
2. Рассмотреть CI-workflow (GitHub Actions `macos-latest`) для артефакта mac, чтобы не зависеть от локальной машины.
3. `--allow-broken-mac` оставить только как эксперимент.

**Критерии приёмки:** `node scripts/build.js mac` на macOS создаёт `Copirka2-2.2.0-macos-arm64-portable.zip`, `.app` запускается.

### A2. macOS: отсутствует иконка `.icns` (P1)
**Симптом:** сборка логирует `⚠️ macOS .icns icon not found` ([`scripts/build.js`](scripts/build.js:405)).

**Причина:** в [`build.config.json`](build.config.json:79) путь `icons.mac = ./assets/icons/icon.icns`, но в `assets/icons/` есть только `icon.ico` и `icon.png` — `.icns` отсутствует.

**Решение:** сгенерировать `icon.icns` из `icon.png` (набор размеров 16…1024) и положить в `assets/icons/`.

**Критерии приёмки:** в `.app` `Contents/Resources/app.icns` — кастомная иконка; в Dock отображается логотип Copirka2.

### A3. macOS: проверить патч Info.plist и переименование бинаря (P1)
**Контекст:** [`scripts/build.js`](scripts/build.js:394) — переименование `Contents/MacOS/nwjs`; [`scripts/build.js`](scripts/build.js:408) — патч `Info.plist` (`CFBundleExecutable/Name/DisplayName/Identifier/ShortVersionString`).

**Задача:** на реальном macOS прогнать приложение, проверить:
- запуск двойным кликом;
- корректное имя процесса и версию в «О программе»;
- интеграцию `nw.App.dataPath` / portable-режим ([`VaultStorage.js`](src/app/modules/VaultStorage.js:10)).

**Критерий приёмки:** чек-лист ручного прогона на macOS пройден (см. раздел 7).

### A4. macOS: quarantine / подпись (P2)
**Контекст:** артефакт не подписан → Gatekeeper может блокировать запуск («не удаётся проверить разработчика»).

**Решение:** задокументировать в README способ обхода (правый клик → «Открыть»); на перспективу — ad-hoc/developer-подпись и нотаризация.

### A5. Linux: проверить portable-архив end-to-end (P0)
**Контекст:** [`scripts/build.js`](scripts/build.js:324) (`linuxPortable`): копирование движка, `pruneEngine`, переименование `nw` → `Copirka2`, `.desktop`, PNG-иконка, zip с exec-правами ([`createZipArchive`](scripts/build.js:125)).

**Задача:** распаковать zip на чистой Linux-машине/VM и проверить:
1. `chmod +x Copirka2` — бинарь исполнимым (permissions в архиве, [`scripts/build.js`](scripts/build.js:150)).
2. Запуск `./Copirka2 --no-sandbox` (см. `Exec` в `.desktop`, [`scripts/build.js`](scripts/build.js:350)).
3. Отображение иконки и записи в меню приложений.
4. portable-режим: данные в `appdata/` рядом с бинарём ([`VaultStorage.js`](src/app/modules/VaultStorage.js:13)).

**Критерий приёмки:** приложение стартует, создаётся/открывается профиль, данные пишутся в `appdata/copirka_vault`.

### A6. Linux: неполный `pruneEngine` (P2)
**Симптом:** список `unusedEngineFiles` ([`build.config.json`](build.config.json:105)) содержит Windows-специфичные (`nwjc.exe`, `payload.exe`) и общие (`nacl_irt_x86_64.nexe`, `minidump_stackwalk`) — часть отсутствует в Linux-движке, часть может оставаться.

**Решение:** проверить фактическое содержимое linux-движка, уточнить/разнести список по платформам (напр. `unusedEngineFiles` + `unusedEngineFilesByPlatform`).

### A7. Единый smoke-скрипт проверки сборок (P1)
**Решение:** добавить в `scripts/` задачу вида `node scripts/verify_dist.js`, которая проверяет наличие ожидаемых артефактов, размеров и структуры (`dist/*.zip`, `.exe`) — чтобы не проверять вручную.

**Критерий приёмки:** `npm run verify:dist` возвращает ненулевой код при отсутствии/битом артефакте.

---

## Workstream B. Исправления багов и мелкие доработки

### B1. Экспорт профиля выбрасывает на экран `welcome` (P1)
**Симптом:** при экспорте профиля после ввода мастер-пароля пользователя выбрасывает на экран `welcome`, хотя он должен оставаться внутри профиля.

**Контекст кода:**
- Обработчик экспорта: [`app.js`](src/app/app.js:409) (`act-export-profile`) → `ui.askPassword('verify_export')` → `pickFile` → `storage.exportProfile` → `session.touch()`.
- Экран `welcome` показывается только в `logout()` ([`app.js`](src/app/app.js:81)), `refreshProfilesList()` ([`app.js`](src/app/app.js:91)) и при удалении профиля ([`app.js`](src/app/app.js:431)).
- `logout()` дёргается авто-разлогином: `session.onAutoLogout` ([`app.js`](src/app/app.js:74)) ← таймер простоя `IDLE_LOGOUT_MS = 5 мин` ([`SessionManager.js`](src/app/modules/SessionManager.js:22), [`touch()`](src/app/modules/SessionManager.js:44)).

**Гипотеза (проверить):** во время показа модалки ввода пароля и/или нативного диалога сохранения таймер простоя не сбрасывается, срабатывает `onAutoLogout` → `logout()` → `showSection('welcome')`. Дополнительно экспорт не обёрнут в `ensureAuthorized()` (в отличие от копирования/редактирования), т.е. не продлевает токен.

**Предлагаемое решение:**
1. Обернуть экспорт в `await this.session.ensureAuthorized()` (как в [`app.js`](src/app/app.js:335)).
2. Сбрасывать таймер простоя (`touch`) при открытии/закрытии модалки верификации — например, в [`UIController.askPassword`](src/app/modules/UIController.js:103) прокидывать колбэк активности, либо ввести `session.pauseIdle()`/`resumeIdle()` на время модалки.
3. После успешного экспорта не менять секцию (гарантировать, что экран остаётся `vault`).

**Критерии приёмки:**
- Экспорт из меню профиля не покидает экран `vault` (в т.ч. если диалог открыт долго).
- При истёкшем токене сначала запрашивается пароль (поведение `ensureAuthorized`), затем экспорт.

### B2. Кнопка заметки с эмодзи `📑` (P1)
**Симптом:** кнопка заметки рендерится эмодзи `📑` ([`UIController.js`](src/app/modules/UIController.js:188)) — не выглядит как часть UI, зависит от системного эмодзи-шрифта.

**Решение:** заменить на inline-SVG иконку (см. Workstream C). Эмодзи `📑` вставить как SVG «заметка/документ».

**Критерий приёмки:** кнопка заметки — SVG, корректно масштабируется и наследует `currentColor`.

### B3. Поиск карточек «съедает» перемещение (P1)
**Симптом:** при активном поиске функция перемещения карточек пропадает/ломается.

**Причина (подтверждено кодом):**
- В поиске рендерится отфильтрованный список ([`app.js`](src/app/app.js:322) `renderFilteredEntries`).
- Кнопки вверх/вниз показываются по индексу внутри переданного массива: `${index > 0}` / `${index < entries.length - 1}` ([`UIController.js`](src/app/modules/UIController.js:201)).
- `moveEntry` же меняет порядок по **полному** списку `this.cachedEntries` ([`app.js`](src/app/app.js:368)).
- Итог: при фильтре из 1 элемента кнопки исчезают; при 2+ — перемещают не те элементы (рассинхрон индексов).

**Предлагаемое решение (вариант A, рекомендуется):**
- При активном поиске **скрывать/дизейблить** перемещение и показывать подсказку («очистите поиск для сортировки»). Перемещение имеет смысл только в полном списке.

**Вариант B:** оставить перемещение, но маппить позицию отфильтрованного элемента на индексы полного списка и менять местами соседей в `cachedEntries`.

**Критерий приёмки:**
- При пустом поиске перемещение работает как раньше.
- При непустом поиске поведение однозначно и не «прыгает» (вариант A: кнопки скрыты; вариант B: соседи меняются корректно).

### B4. Генератор пароля при создании карточки (P1)
**Задача:** добавить генератор пароля в форму новой/редактируемой карточки ([`index.html`](src/app/index.html:180) — блок «Пароль», [`openEntryForm`](src/app/app.js:479)).

**Требования:**
- Кнопка «сгенерировать» рядом с полем пароля и кнопкой «показать» ([`index.html`](src/app/index.html:184)).
- Настройки: длина, набор символов (строчные/прописные/цифры/спецсимволы), исключение похожих символов (`O0Il1`).
- Генерация через `crypto.getRandomValues` / [`CryptoService`](src/app/modules/CryptoService.js) — без `Math.random`.
- UI: поповер/инлайн-панель с ползунком длины и чекбоксами.

**Критерии приёмки:**
- Пароль генерируется криптографически стойко.
- Пользователь видит сгенерированный пароль (переключатель «показать»), значение попадает в поле при сохранении.
- Строки настроек локализованы во всех 10 языках ([`translations.mjs`](src/app/locales/translations.mjs)).

### B5. Ретроспективно проверить смежные флоу (P2)
Проверить, что те же проблемы таймера/сессии (B1) не проявляются в:
- смене пароля ([`app.js`](src/app/app.js:425));
- открытии корзины ([`app.js`](src/app/app.js:452));
- удалении профиля ([`app.js`](src/app/app.js:431)).

---

## Workstream C. SVG-иконки (вместо эмодзи/текстовых глифов)

**Цель:** заменить эмодзи и типографские символы на единый SVG-набор.

**Инвентаризация текущих эмодзи/глифов:**

| Элемент | Текущее | Где |
|---|---|---|
| Кнопка заметки | `📑` | [`UIController.js`](src/app/modules/UIController.js:188) |
| Меню карточки | `⋮` | [`UIController.js`](src/app/modules/UIController.js:197) |
| Показать пароль | `👁` | [`index.html`](src/app/index.html:68), 109, 118, 184, 208, 216, 224, 256 |
| Очистить поиск | `✕` | [`index.html`](src/app/index.html:155) |
| Удалить навсегда (корзина) | `✕` | [`UIController.js`](src/app/modules/UIController.js:290) |
| Закрыть окно | `✕` | [`index.html`](src/app/index.html:38) |
| Свернуть окно | `—` | [`index.html`](src/app/index.html:37) |
| Меню профиля (vault) | `⋮` | [`index.html`](src/app/index.html:139) |
| Меню welcome | `⋮` | [`index.html`](src/app/index.html:50) |
| Язык | `RU ▾` | [`index.html`](src/app/index.html:34) |
| Добавить запись | `+` | [`index.html`](src/app/index.html:157) |

**Предлагаемое решение:**
1. Создать переиспользуемый инлайн-набор SVG (например, `src/app/icons/icons.js` с функцией `icon(name)`), либо CSS-маску (`mask-image` с `background: currentColor`).
2. Заменить глифы на SVG в [`index.html`](src/app/index.html) и генераторах разметки в [`UIController.js`](src/app/modules/UIController.js).
3. Все иконки — `currentColor`, размеры через `em`, чтобы наследовать цвет/масштаб темы.
4. Не забыть про кнопки, вставляемые через `innerHTML` (карточки, корзина) — экранирование/сборка строк.

**Критерии приёмки:**
- В UI не остаётся эмодзи/глифов, зависящих от системного шрифта.
- Иконки консистентны по стилю (единый stroke/fill), корректны на всех 10 языках и в RTL (ar).
- Файл [`style.css`](src/app/style.css) содержит стили для `.icon` (размер/выравнивание).

---

## Workstream D. Оптимизация кода приложения

**Цель:** снизить дублирование, упростить сопровождение, не ломая функционал.

**Кандидаты:**
1. **Дублирование в `storageError`** — повторяющиеся ключи в объекте `map` ([`SessionManager.js`](src/app/modules/SessionManager.js:94) — `PROFILE_NOT_FOUND/INVALID_PASSWORD/FILE_CORRUPTED/BAD_SIGNATURE/CHECKSUM_MISMATCH` идут дважды). Убрать дубли.
2. **`UIController` как «god-object»** — вынести генерацию разметки карточек/корзины в отдельные шаблоны/функции (сейчас всё в одном классе, [`UIController.js`](src/app/modules/UIController.js:174)).
3. **Магические числа** — вынести таймауты/пороги (`3` попытки, `TOKEN_TTL_MS`, `IDLE_LOGOUT_MS`) в единый конфиг ([`SessionManager.js`](src/app/modules/SessionManager.js:21)).
4. **Обработчики событий** — часть действий дублирует `ensureAuthorized` ([`app.js`](src/app/app.js:330)); вынести в обёртку `guarded(handler)`.
5. **Мертвый/неиспользуемый код** — `ensureAuthorized` содержит закомментированную строку ([`SessionManager.js`](src/app/modules/SessionManager.js:256)); проверить `popup.html` ([`src/app/popup.html`](src/app/popup.html)).
6. **Консистентность i18n** — ключи генерируются по строкам; проверить отсутствие «висящих» ключей во всех языках.

**Критерии приёмки:** приложение проходит smoke-тест, поведение не изменилось; уменьшилось дублирование; добавлены комментарии к неочевидным местам.

---

## Workstream E. Оптимизация скриптов репозитория

**Файлы:** [`scripts/build.js`](scripts/build.js), [`scripts/config.js`](scripts/config.js), [`scripts/dev.js`](scripts/dev.js), [`scripts/install_nw.js`](scripts/install_nw.js), [`scripts/publish.js`](scripts/publish.js), [`scripts/readme_gen.js`](scripts/readme_gen.js).

**Кандидаты:**
1. **Дублирование кода копирования/архивации** — [`copyDir`](scripts/build.js:81)/[`createZipArchive`](scripts/build.js:125) используются во всех тасках; можно вынести в общий модуль `scripts/lib/fs-utils.js`.
2. **Повторяющиеся `prompt*` функции** — `promptBuildSelection` ([`build.js`](scripts/build.js:439)), `promptForMode` ([`dev.js`](scripts/dev.js:31)), `promptToInstallEngine` ([`dev.js`](scripts/dev.js:49)), `runInteractiveSetup` ([`install_nw.js`](scripts/install_nw.js:265)) — унифицировать в `scripts/lib/prompt.js`.
3. **Хардкод путей/URL** — `issuesUrl`/`author` в [`build.js`](scripts/build.js:51) дублируют `build.config.json`; вынести в конфиг.
4. **`config.js`** — `getEngineSpec` ([`config.js`](scripts/config.js:49)) и `paths` ([`config.js`](scripts/config.js:18)) можно типизировать/валидировать (JSDoc/схема) с понятными ошибками.
5. **Единый логгер** — `log()` есть только в [`build.js`](scripts/build.js:54); в остальных скриптах — `console.log`. Вынести в общий модуль.
6. **README/релиз-генерация** — проверить [`readme_gen.js`](scripts/readme_gen.js) и [`publish.js`](scripts/publish.js) на дубли и аккуратность.
7. **`package.json` scripts** — добавить удобные алиасы (`lint`, `verify:dist`, `clean`), см. A7.

**Критерии приёмки:** `npm run build`/`npm run dev`/`npm run release` работают как прежде; общий код вынесен в `scripts/lib/`; меньше дублей и магических строк.

---

## Workstream F. Релизный чек-лист (Definition of Done)

- [ ] Версия поднята до `2.2.0` (см. раздел 0).
- [ ] Все P0/P1 кейсы закрыты.
- [ ] Сборки: `win portable`, `win setup`, `linux portable` собраны и проверены; `mac` собран на macOS.
- [ ] Smoke-прогон на Windows, Linux, macOS (см. раздел 7).
- [ ] Иконка `.icns` добавлена (A2).
- [ ] UI без эмодзи, SVG-набор внедрён (Workstream C).
- [ ] Генератор паролей работает и локализован (B4).
- [ ] README и release-notes обновлены ([`scripts/readme_gen.js`](scripts/readme_gen.js)).
- [ ] Проверка по [`docs/GIT_PUBLISH_CHECKLIST.md`](docs/GIT_PUBLISH_CHECKLIST.md).

---

## 7. Ручной smoke-чеклист (прогон приложения)

| # | Сценарий | Win | Linux | mac |
|---|----------|-----|-------|-----|
| 1 | Первый запуск, показ EULA ([`app.js`](src/app/app.js:48)) | ☐ | ☐ | ☐ |
| 2 | Создание профиля | ☐ | ☐ | ☐ |
| 3 | Вход по мастер-паролю | ☐ | ☐ | ☐ |
| 4 | Windows Hello (только Win setup) | ☐ | — | — |
| 5 | Добавление карточки + **генератор пароля** (B4) | ☐ | ☐ | ☐ |
| 6 | Копирование логина/пароля + авто-очистка буфера | ☐ | ☐ | ☐ |
| 7 | Поиск + перемещение карточек (B3) | ☐ | ☐ | ☐ |
| 8 | Заметка по SVG-кнопке (B2) | ☐ | ☐ | ☐ |
| 9 | Экспорт профиля — **не выбрасывает на welcome** (B1) | ☐ | ☐ | ☐ |
| 10 | Импорт профиля | ☐ | ☐ | ☐ |
| 11 | Смена мастер-пароля | ☐ | ☐ | ☐ |
| 12 | Корзина: восстановление/очистка | ☐ | ☐ | ☐ |
| 13 | Авто-разлогин по простою (5 мин) | ☐ | ☐ | ☐ |
| 14 | portable-режим (данные рядом с бинарём) | ☐ | ☐ | ☐ |
| 15 | Смена языка (все 10) + RTL (ar) | ☐ | ☐ | ☐ |

---

## 8. Открытые вопросы

1. **B1:** нужен точный шаг воспроизведения — выбрасывает сразу после ввода пароля или после нативного диалога сохранения? (влияет на выбор фикса: таймер vs. guard).
2. **B3:** выбираем вариант A (скрывать перемещение при поиске) или B (перемещение по полному списку)?
3. **A2:** источник `.icns` — генерировать из PNG или у вас есть готовый файл?
4. **A7:** нужен ли CI (GitHub Actions) для сборки mac/linux, или достаточно локальных сборок?
5. **B4:** дефолтная длина и набор символов генератора?

---

*Документ-черновик. После закрытия открытых вопросов кейсы можно переводить в issues и оценивать.*
