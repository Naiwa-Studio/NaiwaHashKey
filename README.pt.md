<div align="center">

<img src="public/logo.png" alt="NaiwaHashKey Logo" width="112" />

# NaiwaHashKey

**Esqueceu-se da password do seu próprio ficheiro ZIP / RAR / 7z? Esta ferramenta gratuita ajuda a recuperá-la.**

[![License](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-v0.3.0-111827.svg)](CHANGELOG.md)
[![npm](https://img.shields.io/npm/v/naiwahashkey-mcp.svg?label=naiwahashkey-mcp)](https://www.npmjs.com/package/naiwahashkey-mcp)

[English](README.md) · [简体中文](README.zh-CN.md) · Português · [日本語](README.ja.md) · [Русский](README.ru.md) · [Español](README.es.md)

</div>

---

## O que é isto?

NaiwaHashKey é uma ferramenta gratuita e de código aberto que tenta recuperar ("quebrar") a password de um ficheiro **ZIP**, **RAR** ou **7z** encriptado — um ficheiro que é seu, mas cuja password já não se lembra.

- Tudo corre **no seu próprio computador**. Nada é enviado para lado nenhum.
- Sem conta, sem registo, sem subscrição, sem anúncios.
- 100% gratuito, para sempre.

⚠️ Use isto apenas nos seus próprios ficheiros, ou em ficheiros que tenha autorização para abrir.

## Instalação (3 passos)

1. Vá à **[página de Releases](https://github.com/Naiwa-Studio/NaiwaHashKey/releases)**.
2. Descarregue o ficheiro certo para o seu computador (ver tabela abaixo).
3. Abra o ficheiro descarregado e instale-o, como qualquer outra aplicação.

| O seu computador | Descarregue isto | Notas |
|---|---|---|
| **Windows** (a maioria das pessoas) | `NaiwaHashKey_*_x64-setup.exe` | Basta executá-lo — tudo o que é necessário já vem incluído |
| Mac (Apple Silicon: M1/M2/M3/M4) | `*_aarch64.dmg` | Funciona, mas veja a nota "Utilizadores de Mac" abaixo |
| Mac (Intel) | `*_x64.dmg` | Funciona, mas veja a nota "Utilizadores de Mac" abaixo |
| Linux (Ubuntu / Debian) | `*_amd64.deb` | Clique duas vezes para instalar, ou `sudo apt install ./NaiwaHashKey_*_amd64.deb` |

Não tem a certeza de qual escolher? **Se estiver no Windows, basta escolher o primeiro da tabela.** É só isso — não precisa de mais nenhuma configuração.

### Como usar

1. Abra o NaiwaHashKey.
2. Arraste o seu ficheiro ZIP / RAR / 7z bloqueado para dentro da janela.
3. Escolha uma forma de procurar a password — por exemplo "Dicionário" se quiser experimentar as suas próprias tentativas, ou "Máscara" / "Força bruta" para que a aplicação experimente combinações automaticamente.
4. Clique em **Start** e aguarde. Se a password for encontrada, ela aparece no ecrã. Nada sai nunca do seu computador.

### Nota para utilizadores de Mac

O motor de recuperação de passwords usado por esta aplicação (Hashcat) não tem versão para Mac. Por isso, no Mac, o NaiwaHashKey ainda consegue abrir e inspecionar o seu arquivo, mas para de facto procurar a password à velocidade máxima (usando a GPU), precisa de apontar a aplicação para **um computador Linux com placa gráfica** — pode ser o seu próprio PC, o de um amigo, ou uma GPU na cloud a baixo custo. Veja "Avançado" abaixo para o comando de uma linha que configura isto.

## Deixe uma IA fazer isto por si (um comando)

Se usa um assistente de IA para programação como o **Claude Code** ou o **Codex CLI**, pode deixar que ele abra arquivos e recupere passwords por si diretamente no terminal — sem precisar de abrir a aplicação. Basta colar uma destas linhas e premir enter:

```bash
# Claude Code
claude mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/your/files -- npx -y naiwahashkey-mcp@latest

# Codex CLI
codex mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/your/files -- npx -y naiwahashkey-mcp@latest
```

Substitua `/path/to/your/files` pela pasta que contém o seu arquivo bloqueado. É toda a configuração necessária — nada para descarregar à mão, nada para compilar. Agora basta pedir ao seu assistente de IA algo como:

> "Tenta recuperar a password do `backup.zip` na minha pasta de Downloads."

Por padrão, isto só executa tentativas seguras e limitadas na sua CPU. Se também quiser usar uma GPU real para quebrar passwords muito mais rápido (a sua própria ou uma remota), veja "Avançado" abaixo.

<details>
<summary><b>Avançado: lista completa de funcionalidades, detalhes de GPU, configuração de worker remoto, compilação a partir do código-fonte, opções de MCP</b></summary>

### Funcionalidades

- **Formatos de Arquivo**: ZIP (ZipCrypto, WinZip AES-128/192/256, ZIP64), RAR5 (modo Hashcat `13000`) e 7z (modo Hashcat `11600`, incluindo cabeçalhos encriptados). Os arquivos são inspecionados através de blocos de bytes limitados em vez de serem carregados por completo para a memória.
- **Modos de Ataque**: Dicionário, Máscara (`?d`, `?l`, `?u`, `?s`, `?a`, conjuntos de caracteres personalizados), Força bruta, e Regras (transformações de maiúsculas/minúsculas, inversão, duplicação, sufixos de números/anos/símbolos, leet speak).
- **Motores de Recuperação**:
  - **GPU / CPU local (Desktop)**: A aplicação desktop Tauri descobre automaticamente o `hashcat` a partir do `PATH` do sistema, de uma pasta `hashcat/` portátil junto do executável, ou de um sidecar incluído (predefinido para GPU `-D 2 -w 3`, com reserva para CPU configurável e níveis de carga de `1–4`).
  - **Worker offline no navegador**: O motor Web Worker incorporado funciona diretamente no navegador, sem dependências adicionais.
  - **Worker GPU Linux auto-hospedado (SSH)**: Worker opcional em Node.js sem dependências (`remote-worker/start.sh`) associado a `127.0.0.1` através de reencaminhamento de porta SSH, com autenticação por token Bearer aleatório. Apenas as strings de hash extraídas e os parâmetros de ataque são enviados; os arquivos originais ficam sempre no computador local.
- **Exportação de Hash e Comandos**: Copie ou descarregue ficheiros `.hash` e comandos `hashcat` (`17200`, `17210`, `13600`, `13000`, `11600`) / `john` já prontos a executar.
- **Listas de Palavras e Controlo de Histórico**: Importe listas de palavras `.txt`, cole candidatos, use listas de palavras comuns incluídas, ou gere combinações a partir de pistas. O histórico local permite desativar o armazenamento em texto simples e limpar tudo com um clique.
- **Servidor MCP para Agentes de IA**: Servidor MCP exclusivamente `stdio`, instalável com um único comando (`claude mcp add` / `codex mcp add`) como o pacote npm [`naiwahashkey-mcp`](https://www.npmjs.com/package/naiwahashkey-mcp). Por padrão usa um motor de CPU isolado (sandboxed); opcionalmente pode executar trabalhos reais de GPU através de um `hashcat` local ou de um worker remoto ligado (`detect_engine`, `engine: "cpu" | "gpu-local" | "gpu-remote"`), com um limite `--limit` rígido aplicado do lado do servidor.
- **Verificação de Atualizações Opcional**: Verificação apenas de leitura contra as GitHub Releases públicas (pode ser desativada nas Definições).

### Tabela completa de downloads para desktop

| O seu sistema | Download | Hashcat |
|---|---|---|
| **Windows (recomendado)** | `NaiwaHashKey_*_x64-setup.exe` | Incluído, funciona logo de início |
| Windows (MSI) | `NaiwaHashKey_*_x64_en-US.msi` | Incluído |
| Windows (portátil `.zip`, sem Hashcat) | `NaiwaHashKey_*_x64-portable.zip` | Não incluído — extraia onde quiser e coloque o Hashcat na pasta `hashcat/` |
| macOS Apple Silicon / Intel | `*_aarch64.dmg` / `*_x64.dmg` | Não disponível (use um worker GPU remoto) |
| Linux (Debian / Ubuntu) | `*_amd64.deb` | Incluído, funciona logo de início* |
| Servidor GPU Linux | `naiwahashkey-remote-worker-*.tar.gz` | Instalar no servidor |

O único programa externo que o NaiwaHashKey usa é o **[Hashcat](https://hashcat.net/hashcat/)** (a leitura de arquivos já vem incorporada; não é preciso 7-Zip nem John). Também precisa de um driver de GPU funcional com OpenCL/CUDA para aceleração por GPU. No arranque, a aplicação procura o Hashcat nesta ordem: sidecar incluído → uma pasta `hashcat/` junto da aplicação (contendo `hashcat.exe` / `hashcat`) → `hashcat` no `PATH` do sistema.

\* O Linux inclui o binário oficial do Hashcat, mas a aceleração por GPU continua a precisar que a biblioteca de runtime OpenCL/CUDA da sua distribuição, para a sua placa, já esteja instalada (a aplicação não inclui drivers de GPU); confirme com `hashcat -I`.

**macOS**: os lançamentos oficiais do Hashcat não incluem um binário para macOS, por isso a aplicação desktop não consegue executar quebra de passwords por GPU localmente — use um **Worker GPU Linux auto-hospedado** (configure-o em **Definições → Nó GPU Linux Remoto**). Se já tiver um binário do Hashcat no seu próprio `PATH` (por exemplo, compilado por si), a aplicação deteta-o e usa-o automaticamente.

**Configurar o Hashcat você mesmo** (versão portátil `-portable.zip` para Windows):

- **Windows**: descarregue o lançamento oficial do site hashcat.net, extraia-o com o 7-Zip, mude o nome da pasta **completa** para `hashcat` e coloque-a junto do `NaiwaHashKey.exe` (de forma a que exista `hashcat\hashcat.exe`), ou adicione essa pasta ao `PATH`. Não copie apenas o `.exe`; são também necessárias as pastas `OpenCL` e `modules` ao lado.

Reinicie a aplicação; a versão detetada do Hashcat aparece no estado do motor. Os instaladores não têm assinatura de código, por isso o SmartScreen do Windows pode mostrar um aviso (Mais informações → Executar mesmo assim).

### Worker GPU Linux auto-hospedado (SSH)

Numa máquina Linux com GPU, execute o instalador de um comando (instala automaticamente Node.js, Hashcat v8.1.0 fixo com verificação SHA-256 e inicia o worker):

```bash
curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash -s -- --port 8787
```

Ou, se já tiver o repositório/pacote com `hashcat` e **Node.js 18+**:

```bash
bash remote-worker/start.sh --port 8787
```

Reencaminhe a porta a partir do seu computador local via SSH:

```bash
ssh -N -L 8787:127.0.0.1:8787 user@your-linux-host
```

Introduza `8787` (ou `127.0.0.1:8787`) e o token Bearer gerado em **Definições → Nó GPU Linux Remoto**. Endpoints que não sejam loopback exigem `https://`. A página de definições também mostra, em tempo real, a temperatura / utilização da GPU e a memória do sistema desse nó remoto.

### Compilar a partir do código-fonte

Requer **Node.js 20+** para compilações web (**Node.js 22+** para executar os testes, o `worker` ou o `mcp` diretamente a partir do TypeScript) e **Rust >= 1.92** para compilações desktop.

```bash
npm install
npm run dev           # Aplicação web (http://localhost:1420)
npm test              # Executar a suite de testes
npm run build         # Compilação de produção para web
npm run build:worker  # Empacotar o worker remoto sem dependências
npm run mcp           # Iniciar o servidor MCP stdio offline
```

Pacote para desktop:

```bash
npx @tauri-apps/cli@2 build
```

### MCP: configuração manual e opções de GPU

Configuração manual em JSON, caso prefira não usar `claude mcp add` / `codex mcp add`:

```json
{
  "mcpServers": {
    "naiwahashkey": {
      "command": "npx",
      "args": ["-y", "naiwahashkey-mcp@latest"],
      "env": {
        "NAIWAHASHKEY_MCP_ROOT": "/path/to/archives"
      }
    }
  }
}
```

A ferramenta `crack` usa por padrão um motor de CPU isolado (`engine: "cpu"`). Para usar trabalhos reais de GPU, defina `engine` como `"gpu-local"` (executa o `hashcat` nesta máquina; defina também `NAIWAHASHKEY_MCP_HASHCAT_BIN` se não estiver no `PATH`) ou `"gpu-remote"` (encaminha para um [worker GPU Linux auto-hospedado](#self-hosted-linux-gpu-worker-ssh) através de `NAIWAHASHKEY_MCP_REMOTE_ENDPOINT` / `NAIWAHASHKEY_MCP_REMOTE_TOKEN`). Os motores de GPU exigem `max_attempts` ou um espaço de chaves limitado. Use primeiro a ferramenta `detect_engine` para verificar a disponibilidade.

**Modo de programador** — executar a partir do código-fonte em vez do pacote publicado:

```json
{
  "mcpServers": {
    "naiwahashkey": {
      "command": "node",
      "args": ["src/mcp/server.ts"],
      "env": {
        "NAIWAHASHKEY_MCP_ROOT": "/path/to/archives"
      }
    }
  }
}
```

</details>

## Privacidade e Aviso Legal

- Os arquivos são processados localmente e nunca são enviados para a internet.
- Ao usar um worker GPU Linux auto-hospedado, apenas as strings de hash extraídas e os parâmetros de ataque são transmitidos para a sua própria máquina.
- As verificações de atualização opcionais fazem um pedido GET apenas de leitura à API pública das GitHub Releases, sem enviar identificadores locais ou dados de ficheiros.
- **Aviso Legal**: O NaiwaHashKey destina-se exclusivamente a recuperar passwords de arquivos encriptados **que lhe pertençam ou para os quais tenha autorização de acesso**. Não o use para acesso não autorizado. Os utilizadores são os únicos responsáveis pelo cumprimento das leis aplicáveis.

## Patrocínio

O NaiwaHashKey é completamente gratuito e de código aberto. Doações voluntárias não desbloqueiam nem condicionam qualquer funcionalidade:

- Ko-fi: [ko-fi.com/naiwalol](https://ko-fi.com/naiwalol)
- Afdian: [ifdian.net/a/naiwalol](https://ifdian.net/a/naiwalol)

## Licença

[Apache-2.0](LICENSE)
