忘记压缩包密码？NaiwaHashKey 帮你免费找回 ZIP / RAR / 7z 密码，全程本机运行，不联网上传。/ Forgot your archive password? NaiwaHashKey helps you get it back — free, runs locally, nothing uploaded.

点击下面你的语言展开说明 / Click your language below to expand instructions:

<details>
<summary><b>🇨🇳 中文说明</b>（点击展开）</summary>

### 下载哪个？

| 你的系统 | 下载 | Hashcat |
|---|---|---|
| **Windows（推荐）** | `NaiwaHashKey_*_x64-setup.exe` | ✅ 已内置，装完即用 |
| Windows（企业部署 / MSI） | `NaiwaHashKey_*_x64_en-US.msi` | ✅ 已内置 |
| Windows（绿色便携版 `.zip`） | `NaiwaHashKey_*_x64-portable.zip` | ❌ 免安装解压即用，自行把 Hashcat 放进同级 `hashcat/` 目录 |
| macOS Apple 芯片 (M1/M2/M3/M4) | `NaiwaHashKey_*_aarch64.dmg` | ❌ 不支持本机运行，请用远程 GPU 节点 |
| macOS Intel | `NaiwaHashKey_*_x64.dmg` | ❌ 不支持本机运行，请用远程 GPU 节点 |
| Linux (Debian / Ubuntu) | `NaiwaHashKey_*_amd64.deb` | ✅ 已内置，装完即用* |
| Linux GPU 服务器（远程算力） | `naiwahashkey-remote-worker-*.tar.gz` 或下方一键命令 | ✅ 一键脚本自动安装锁定版 v8.1.0 + Node.js |

不确定选哪个？**Windows 用户直接下载第一行的 `-setup.exe`**，装完直接用，不用再配置任何东西。

\* Linux 已内置官方 Hashcat 二进制，但 GPU 加速仍需系统已装好对应显卡的 OpenCL / CUDA 运行库。

### Linux GPU 远程服务器一键安装并启动

在你的 Linux GPU 服务器上贴入下面一行即可自动装好 Node.js、锁定版 Hashcat v8.1.0（SHA-256 校验）并启动算力端：

```bash
curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash -s -- --port 8787
```

然后按终端打印的 `ssh -N -L ...` 命令在本机建立隧道，在应用「设置 → 远程 Linux GPU 节点」填入端口 `8787` 与密钥即可。

### Mac 用户

Hashcat 官方不提供 macOS 版本，所以 Mac 上不能本机跑 GPU 破解。请改用远程 Linux GPU 节点（用 SSH 连一台有显卡的 Linux 机器），具体命令看仓库 README 里的「自建 Linux GPU 节点」一节。如果你自己在 `PATH` 里装了 Hashcat，本机检测仍能自动找到并使用它。

### 给 AI 用：MCP 一键安装

如果你用 Claude Code 或 Codex CLI，复制下面这行到终端，回车就配置好了：

```bash
# Claude Code
claude mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/archives -- npx -y naiwahashkey-mcp@latest

# Codex CLI
codex mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/archives -- npx -y naiwahashkey-mcp@latest
```

把 `/path/to/archives` 换成你压缩包所在的文件夹，然后跟 AI 说"帮我找回这个压缩包的密码"就行。更多选项（本机/远程真实 GPU 任务）见仓库 README。

### 注意事项

- 安装包**没有做代码签名**：Windows 可能弹出 SmartScreen 提示（点"更多信息" → "仍要运行"），macOS 需要右键点开。
- Windows / Linux 内置的是官方 Hashcat v8.1.0（MIT 协议），已校验 SHA-256。
- 只能用来找回**你自己拥有或已获授权**的压缩包密码。

</details>

<details>
<summary><b>🇬🇧 English</b> (click to expand)</summary>

### Which file should I download?

| Your system | Download | Hashcat |
|---|---|---|
| **Windows (recommended)** | `NaiwaHashKey_*_x64-setup.exe` | ✅ Bundled, works out of the box |
| Windows (MSI, enterprise deployment) | `NaiwaHashKey_*_x64_en-US.msi` | ✅ Bundled |
| Windows (portable `.zip`) | `NaiwaHashKey_*_x64-portable.zip` | ❌ No install needed — unzip anywhere & place Hashcat in `hashcat/` |
| macOS Apple Silicon (M1/M2/M3/M4) | `NaiwaHashKey_*_aarch64.dmg` | ❌ Not supported locally, use a remote GPU node |
| macOS Intel | `NaiwaHashKey_*_x64.dmg` | ❌ Not supported locally, use a remote GPU node |
| Linux (Debian / Ubuntu) | `NaiwaHashKey_*_amd64.deb` | ✅ Bundled, works out of the box* |
| Linux GPU server (remote compute) | `naiwahashkey-remote-worker-*.tar.gz` or one-liner below | ✅ Installer sets up pinned v8.1.0 + Node.js |

Not sure what to pick? **On Windows, just grab the first row (`-setup.exe`)** — nothing else to set up.

\* Linux bundles the official Hashcat binary, but GPU acceleration still needs your distro's OpenCL/CUDA runtime library already installed.

### One-command Linux GPU remote worker install

Run this on your Linux GPU server to automatically install Node.js, pinned Hashcat v8.1.0 (SHA-256 verified), and start the worker:

```bash
curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash -s -- --port 8787
```

Then run the printed `ssh -N -L ...` tunnel command on your local computer and enter port `8787` + token in **Settings → Remote Linux GPU Node**.

### Mac users

Hashcat doesn't ship an official macOS build, so the desktop app can't run GPU cracking locally on a Mac. Use a remote Linux GPU node instead (SSH into any Linux machine with a graphics card) — see "Self-hosted Linux GPU node" in the README for the exact commands. If you already have Hashcat on your `PATH` yourself, local detection will still find and use it automatically.

### For AI agents: one-click MCP install

If you use Claude Code or Codex CLI, paste this into your terminal and press Enter:

```bash
# Claude Code
claude mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/archives -- npx -y naiwahashkey-mcp@latest

# Codex CLI
codex mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/archives -- npx -y naiwahashkey-mcp@latest
```

Swap `/path/to/archives` for the folder your archive is in, then just ask the AI to "recover the password for this archive." See the README for more options (real GPU jobs, local or remote).

### Notes

- Installers are **not code-signed**: Windows may show a SmartScreen warning (More info → Run anyway), macOS needs right-click → Open.
- The Windows/Linux bundled Hashcat is the official v8.1.0 release (MIT license), SHA-256 verified.
- For recovering passwords on archives **you own or are authorized to access** only.

</details>

<details>
<summary><b>🇵🇹 Português</b> (clique para expandir)</summary>

### Qual arquivo baixar?

| Seu sistema | Download | Hashcat |
|---|---|---|
| **Windows (recomendado)** | `NaiwaHashKey_*_x64-setup.exe` | ✅ Incluso, já funciona ao instalar |
| Windows (MSI, implantação empresarial) | `NaiwaHashKey_*_x64_en-US.msi` | ✅ Incluso |
| Windows (portátil `.zip`) | `NaiwaHashKey_*_x64-portable.zip` | ❌ Sem instalação — extraia e coloque o Hashcat em `hashcat/` |
| macOS Apple Silicon (M1/M2/M3/M4) | `NaiwaHashKey_*_aarch64.dmg` | ❌ Não suportado localmente, use um nó GPU remoto |
| macOS Intel | `NaiwaHashKey_*_x64.dmg` | ❌ Não suportado localmente, use um nó GPU remoto |
| Linux (Debian / Ubuntu) | `NaiwaHashKey_*_amd64.deb` | ✅ Incluso, já funciona ao instalar* |
| Servidor GPU Linux (computação remota) | `naiwahashkey-remote-worker-*.tar.gz` ou comando único abaixo | ✅ Instalador configura v8.1.0 fixo + Node.js |

Não sabe qual escolher? **No Windows, baixe só a primeira linha (`-setup.exe`)** — não precisa configurar mais nada.

\* O Linux já vem com o binário oficial do Hashcat, mas a aceleração por GPU ainda precisa da biblioteca OpenCL/CUDA da sua distribuição já instalada.

### Instalação em um comando (servidor GPU Linux remoto)

Execute no seu servidor Linux com GPU para instalar automaticamente Node.js, Hashcat v8.1.0 fixo (SHA-256 verificado) e iniciar o worker:

```bash
curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash -s -- --port 8787
```

### Usuários de Mac

O Hashcat não tem uma versão oficial para macOS, então o app não consegue rodar quebra de senha por GPU localmente num Mac. Use um nó GPU Linux remoto (conecte via SSH a qualquer máquina Linux com placa de vídeo) — veja "Self-hosted Linux GPU node" no README para os comandos exatos. Se você já tiver o Hashcat no seu `PATH`, a detecção local ainda vai encontrá-lo e usá-lo automaticamente.

### Para agentes de IA: instalação do MCP em um comando

Se você usa Claude Code ou Codex CLI, cole isto no terminal e aperte Enter:

```bash
# Claude Code
claude mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/archives -- npx -y naiwahashkey-mcp@latest

# Codex CLI
codex mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/archives -- npx -y naiwahashkey-mcp@latest
```

Troque `/path/to/archives` pela pasta onde está seu arquivo compactado, depois é só pedir para a IA "recuperar a senha deste arquivo". Veja o README para mais opções (tarefas reais de GPU, local ou remoto).

### Observações

- Os instaladores **não são assinados digitalmente**: o Windows pode mostrar um aviso do SmartScreen (Mais informações → Executar assim mesmo), o macOS exige clique direito → Abrir.
- O Hashcat incluso no Windows/Linux é a versão oficial v8.1.0 (licença MIT), com SHA-256 verificado.
- Use apenas para recuperar senhas de arquivos **seus ou que você tenha autorização para acessar**.

</details>

<details>
<summary><b>🇯🇵 日本語</b>（クリックで展開）</summary>

### どのファイルをダウンロードすればいい？

| お使いのシステム | ダウンロード | Hashcat |
|---|---|---|
| **Windows（推奨）** | `NaiwaHashKey_*_x64-setup.exe` | ✅ 同梱済み、インストールしてすぐ使える |
| Windows（MSI、企業導入向け） | `NaiwaHashKey_*_x64_en-US.msi` | ✅ 同梱済み |
| Windows（ポータブル版 `.zip`） | `NaiwaHashKey_*_x64-portable.zip` | ❌ インストール不要・展開して同階層の `hashcat/` に配置 |
| macOS Apple Silicon (M1/M2/M3/M4) | `NaiwaHashKey_*_aarch64.dmg` | ❌ ローカル実行不可、リモートGPUノードを使用 |
| macOS Intel | `NaiwaHashKey_*_x64.dmg` | ❌ ローカル実行不可、リモートGPUノードを使用 |
| Linux (Debian / Ubuntu) | `NaiwaHashKey_*_amd64.deb` | ✅ 同梱済み、インストールしてすぐ使える* |
| Linux GPUサーバー（リモート計算） | `naiwahashkey-remote-worker-*.tar.gz` または下の1行コマンド | ✅ 固定版 v8.1.0 + Node.js を自動導入 |

どれを選べばいいか分からない場合は、**Windowsなら一番上の行（`-setup.exe`）をダウンロード**すればOK、他の設定は不要です。

\* Linux版は公式Hashcatバイナリを同梱していますが、GPUアクセラレーションにはお使いのディストリビューションにOpenCL/CUDAランタイムが別途必要です。

### Linux GPUサーバー ワンコマンド導入

Linux GPUサーバー上で以下を実行すると、Node.js・SHA-256検証済みの固定版 Hashcat v8.1.0・ワーカーが自動でインストール＆起動されます：

```bash
curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash -s -- --port 8787
```

### Macユーザーの方へ

Hashcatは公式のmacOS版を提供していないため、Mac上ではGPUを使ったローカルでのパスワード解析ができません。代わりにリモートのLinux GPUノードを使ってください（グラフィックカードを搭載したLinuxマシンにSSH接続します）。具体的なコマンドはREADMEの「Self-hosted Linux GPU node」の節を参照してください。もし自分で `PATH` にHashcatを入れている場合は、自動検出でそれを見つけて使用します。

### AIエージェント向け：MCPワンコマンド導入

Claude CodeやCodex CLIを使っている場合は、ターミナルに以下を貼り付けてEnterを押すだけです。

```bash
# Claude Code
claude mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/archives -- npx -y naiwahashkey-mcp@latest

# Codex CLI
codex mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/archives -- npx -y naiwahashkey-mcp@latest
```

`/path/to/archives` の部分を自分の圧縮ファイルがあるフォルダに置き換えてから、AIに「このファイルのパスワードを復元して」と頼むだけです。その他のオプション（ローカル／リモートでの本物のGPUジョブ）はREADMEをご覧ください。

### 注意事項

- インストーラーには**コード署名がありません**：Windowsでは SmartScreen の警告が出る場合があります（「詳細情報」→「実行」）、macOSでは右クリック→「開く」が必要です。
- Windows/Linuxに同梱されているHashcatは公式のv8.1.0版（MITライセンス）で、SHA-256を検証済みです。
- このツールは**自分が所有している、またはアクセスを許可されている**アーカイブのパスワード復元のみに使用してください。

</details>

<details>
<summary><b>🇷🇺 Русский</b> (нажмите, чтобы развернуть)</summary>

### Какой файл скачать?

| Ваша система | Скачать | Hashcat |
|---|---|---|
| **Windows (рекомендуется)** | `NaiwaHashKey_*_x64-setup.exe` | ✅ Встроен, работает сразу после установки |
| Windows (MSI, для развёртывания в компаниях) | `NaiwaHashKey_*_x64_en-US.msi` | ✅ Встроен |
| Windows (портативная `.zip`) | `NaiwaHashKey_*_x64-portable.zip` | ❌ Без установки — распакуйте и положите Hashcat в `hashcat/` |
| macOS Apple Silicon (M1/M2/M3/M4) | `NaiwaHashKey_*_aarch64.dmg` | ❌ Локально не поддерживается, используйте удалённый GPU-узел |
| macOS Intel | `NaiwaHashKey_*_x64.dmg` | ❌ Локально не поддерживается, используйте удалённый GPU-узел |
| Linux (Debian / Ubuntu) | `NaiwaHashKey_*_amd64.deb` | ✅ Встроен, работает сразу после установки* |
| Linux GPU-сервер (удалённые вычисления) | `naiwahashkey-remote-worker-*.tar.gz` или команда ниже | ✅ Скрипт сам ставит v8.1.0 + Node.js |

Не знаете, что выбрать? **На Windows просто скачайте первую строку (`-setup.exe`)** — больше ничего настраивать не нужно.

\* В Linux-версии уже встроен официальный бинарник Hashcat, но для ускорения на GPU всё равно нужна установленная в системе библиотека OpenCL/CUDA для вашей видеокарты.

### Установка удалённого Linux GPU-узла одной командой

Выполните на Linux-сервере с GPU (автоматически установит Node.js, зафиксированный Hashcat v8.1.0 с проверкой SHA-256 и запустит воркер):

```bash
curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash -s -- --port 8787
```

### Пользователям Mac

У Hashcat нет официальной сборки для macOS, поэтому приложение не может локально подбирать пароль через GPU на Mac. Вместо этого используйте удалённый Linux GPU-узел (подключение по SSH к любой Linux-машине с видеокартой) — точные команды смотрите в README, раздел «Self-hosted Linux GPU node». Если у вас уже установлен Hashcat в `PATH`, локальное определение всё равно найдёт и будет использовать его автоматически.

### Для AI-агентов: установка MCP одной командой

Если вы используете Claude Code или Codex CLI, вставьте это в терминал и нажмите Enter:

```bash
# Claude Code
claude mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/archives -- npx -y naiwahashkey-mcp@latest

# Codex CLI
codex mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/archives -- npx -y naiwahashkey-mcp@latest
```

Замените `/path/to/archives` на папку, где лежит ваш архив, а затем просто попросите AI «восстановить пароль для этого архива». Другие варианты (настоящие задачи на GPU, локально или удалённо) описаны в README.

### Примечания

- Установщики **не подписаны цифровой подписью**: Windows может показать предупреждение SmartScreen («Подробнее» → «Выполнить в любом случае»), на macOS нужно открывать через правый клик → «Открыть».
- Встроенный в Windows/Linux Hashcat — это официальный релиз v8.1.0 (лицензия MIT), с проверенной SHA-256.
- Используйте только для восстановления паролей архивов, которые **принадлежат вам или к которым у вас есть разрешённый доступ**.

</details>

<details>
<summary><b>🇪🇸 Español</b> (haz clic para expandir)</summary>

### ¿Qué archivo debo descargar?

| Tu sistema | Descarga | Hashcat |
|---|---|---|
| **Windows (recomendado)** | `NaiwaHashKey_*_x64-setup.exe` | ✅ Incluido, funciona al instalarlo |
| Windows (MSI, despliegue empresarial) | `NaiwaHashKey_*_x64_en-US.msi` | ✅ Incluido |
| Windows (portable `.zip`) | `NaiwaHashKey_*_x64-portable.zip` | ❌ Sin instalación — descomprime y pon Hashcat en `hashcat/` |
| macOS Apple Silicon (M1/M2/M3/M4) | `NaiwaHashKey_*_aarch64.dmg` | ❌ No compatible localmente, usa un nodo GPU remoto |
| macOS Intel | `NaiwaHashKey_*_x64.dmg` | ❌ No compatible localmente, usa un nodo GPU remoto |
| Linux (Debian / Ubuntu) | `NaiwaHashKey_*_amd64.deb` | ✅ Incluido, funciona al instalarlo* |
| Servidor GPU Linux (cómputo remoto) | `naiwahashkey-remote-worker-*.tar.gz` o el comando de abajo | ✅ El script instala v8.1.0 fijado + Node.js |

¿No sabes cuál elegir? **En Windows, descarga solo la primera fila (`-setup.exe`)** — no hay nada más que configurar.

\* La versión de Linux ya incluye el binario oficial de Hashcat, pero la aceleración por GPU igual necesita la librería OpenCL/CUDA de tu distribución ya instalada.

### Instalación en un solo comando (servidor GPU Linux remoto)

Ejecuta esto en tu servidor Linux con GPU para instalar automáticamente Node.js, Hashcat v8.1.0 fijado (verificado con SHA-256) e iniciar el worker:

```bash
curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash -s -- --port 8787
```

### Usuarios de Mac

Hashcat no tiene una versión oficial para macOS, así que la app no puede ejecutar la búsqueda de contraseñas por GPU de forma local en un Mac. Usa en su lugar un nodo GPU Linux remoto (conéctate por SSH a cualquier máquina Linux con tarjeta gráfica) — mira la sección "Self-hosted Linux GPU node" del README para los comandos exactos. Si ya tienes Hashcat en tu `PATH`, la detección local lo encontrará y usará de todos modos.

### Para agentes de IA: instalación de MCP en un solo comando

Si usas Claude Code o Codex CLI, pega esto en tu terminal y presiona Enter:

```bash
# Claude Code
claude mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/archives -- npx -y naiwahashkey-mcp@latest

# Codex CLI
codex mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/archives -- npx -y naiwahashkey-mcp@latest
```

Cambia `/path/to/archives` por la carpeta donde está tu archivo comprimido, y luego solo pídele a la IA que "recupere la contraseña de este archivo". Consulta el README para más opciones (tareas reales de GPU, locales o remotas).

### Notas

- Los instaladores **no están firmados digitalmente**: Windows puede mostrar una advertencia de SmartScreen (Más información → Ejecutar de todos modos), macOS requiere clic derecho → Abrir.
- El Hashcat incluido en Windows/Linux es la versión oficial v8.1.0 (licencia MIT), verificado con SHA-256.
- Solo para recuperar contraseñas de archivos que **sean tuyos o para los que tengas autorización de acceso**.

</details>
