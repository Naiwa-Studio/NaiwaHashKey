<div align="center">

<img src="public/logo.png" alt="Logotipo de NaiwaHashKey" width="112" />

# NaiwaHashKey

**¿Olvidaste la contraseña de tu propio archivo ZIP / RAR / 7z? Esta herramienta gratuita te ayuda a recuperarla.**

[![License](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-v0.3.0-111827.svg)](CHANGELOG.md)
[![npm](https://img.shields.io/npm/v/naiwahashkey-mcp.svg?label=naiwahashkey-mcp)](https://www.npmjs.com/package/naiwahashkey-mcp)

[English](README.md) · [简体中文](README.zh-CN.md) · [Português](README.pt.md) · [日本語](README.ja.md) · [Русский](README.ru.md) · Español

</div>

---

## ¿Qué es esto?

NaiwaHashKey es una herramienta gratuita y de código abierto que intenta recuperar ("descifrar") la contraseña de un archivo **ZIP**, **RAR** o **7z** cifrado — un archivo que es tuyo, pero cuya contraseña has olvidado.

- Todo se ejecuta **en tu propio ordenador**. No se sube nada a ningún lado.
- Sin cuenta, sin registro, sin suscripción, sin anuncios.
- 100% gratis, para siempre.

⚠️ Úsala solo con tus propios archivos, o archivos que tengas permiso para abrir.

## Instálala (3 pasos)

1. Ve a la página de **[Releases](https://github.com/Naiwa-Studio/NaiwaHashKey/releases)**.
2. Descarga el archivo correcto para tu ordenador (consulta la tabla de abajo).
3. Abre el archivo descargado e instálalo, como cualquier otra aplicación.

| Tu ordenador | Descarga esto | Notas |
|---|---|---|
| **Windows** (la mayoría) | `NaiwaHashKey_*_x64-setup.exe` | Solo ejecútalo — todo lo necesario ya está incluido |
| Mac (Apple Silicon: M1/M2/M3/M4) | `*_aarch64.dmg` | Funciona, pero lee la nota "Usuarios de Mac" más abajo |
| Mac (Intel) | `*_x64.dmg` | Funciona, pero lee la nota "Usuarios de Mac" más abajo |
| Linux (Ubuntu / Debian) | `*_amd64.deb` | Haz doble clic para instalar, o usa `sudo apt install ./NaiwaHashKey_*_amd64.deb` |

¿No sabes cuál elegir? **Si usas Windows, descarga simplemente el primero de la tabla.** Ya está — no necesitas configurar nada más.

### Cómo usarla

1. Abre NaiwaHashKey.
2. Arrastra tu archivo ZIP / RAR / 7z bloqueado a la ventana.
3. Elige una forma de buscar la contraseña — por ejemplo "Diccionario" si quieres probar tus propias ideas, o "Máscara" / "Fuerza bruta" para que pruebe combinaciones automáticamente.
4. Haz clic en **Iniciar** y espera. Si se encuentra una contraseña, aparecerá en la pantalla. Nada sale nunca de tu ordenador.

### Una nota para usuarios de Mac

El motor de descifrado de contraseñas que usa esta aplicación (Hashcat) no tiene versión para Mac. Así que en un Mac, NaiwaHashKey puede abrir e inspeccionar tu archivo comprimido, pero para buscar realmente la contraseña a toda velocidad (con GPU), necesitas conectarla a **un ordenador Linux con tarjeta gráfica** — puede ser tu propio PC, el de un amigo, o una GPU en la nube barata. Consulta "Avanzado" más abajo para ver el comando de una línea que configura esto.

## Deja que una IA lo haga por ti (un solo comando)

Si usas un asistente de IA para programar como **Claude Code** o **Codex CLI**, puedes dejar que abra archivos comprimidos y recupere contraseñas por ti directamente en la terminal — sin necesidad de abrir la aplicación. Solo pega una de estas líneas y presiona enter:

```bash
# Claude Code
claude mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/your/files -- npx -y naiwahashkey-mcp@latest

# Codex CLI
codex mcp add naiwahashkey --env NAIWAHASHKEY_MCP_ROOT=/path/to/your/files -- npx -y naiwahashkey-mcp@latest
```

Sustituye `/path/to/your/files` por la carpeta que contiene tu archivo bloqueado. Esa es toda la configuración — no hay nada que descargar a mano, nada que compilar. Ahora solo pídele a tu asistente de IA algo como:

> "Intenta recuperar la contraseña de `backup.zip` en mi carpeta de Descargas."

Por defecto, esto solo ejecuta intentos seguros y limitados en tu CPU. Si además quieres que use una GPU real para un descifrado mucho más rápido (la tuya o una remota), consulta "Avanzado" más abajo.

<details>
<summary><b>Avanzado: lista completa de funciones, detalles de GPU, configuración de nodo remoto, compilación desde el código fuente, opciones de MCP</b></summary>

### Funciones

- **Formatos de archivo comprimido**: ZIP (ZipCrypto, WinZip AES-128/192/256, ZIP64), RAR5 (modo Hashcat `13000`) y 7z (modo Hashcat `11600`, incluidas cabeceras cifradas). Los archivos se inspeccionan mediante fragmentos de bytes limitados, en lugar de cargarse por completo en memoria.
- **Modos de ataque**: Diccionario, Máscara (`?d`, `?l`, `?u`, `?s`, `?a`, conjuntos de caracteres personalizados), Fuerza bruta y Reglas (transformaciones de mayúsculas/minúsculas, inversión, duplicación, sufijos de dígitos/años/símbolos, leet).
- **Motores de recuperación**:
  - **GPU / CPU local (Escritorio)**: la aplicación de escritorio Tauri descubre automáticamente `hashcat` en el `PATH` del sistema, en una carpeta `hashcat/` portátil junto al ejecutable, o en un sidecar incluido (por defecto usa GPU `-D 2 -w 3`, con alternativa a CPU configurable y niveles de carga de trabajo `1–4`).
  - **Worker de navegador sin conexión**: un motor Web Worker integrado funciona directamente en el navegador sin dependencias adicionales.
  - **Worker de GPU Linux autoalojado (SSH)**: un worker opcional de Node.js sin dependencias (`remote-worker/start.sh`), vinculado a `127.0.0.1` mediante redirección de puertos SSH, con autenticación por token Bearer aleatorio. Solo se envían las cadenas de hash extraídas y los parámetros del ataque; los archivos originales permanecen en tu ordenador.
- **Exportación de hash y comandos**: copia o descarga archivos `.hash` y comandos listos para ejecutar de `hashcat` (`17200`, `17210`, `13600`, `13000`, `11600`) / `john`.
- **Listas de palabras e historial**: importa listas de palabras `.txt`, pega candidatas, usa listas de palabras comunes integradas, o genera combinaciones basadas en pistas. El historial local permite desactivar el almacenamiento en texto plano y borrarlo con un clic.
- **Servidor MCP para agentes de IA**: un servidor MCP que solo usa `stdio`, instalable con un solo comando (`claude mcp add` / `codex mcp add`) como el paquete npm [`naiwahashkey-mcp`](https://www.npmjs.com/package/naiwahashkey-mcp). Por defecto usa un motor de CPU en entorno aislado; opcionalmente ejecuta trabajos reales de GPU mediante `hashcat` local o un worker remoto conectado (`detect_engine`, `engine: "cpu" | "gpu-local" | "gpu-remote"`), con un límite estricto `--limit` aplicado en el servidor.
- **Comprobación opcional de actualizaciones**: una comprobación de solo lectura contra los Releases públicos de GitHub (se puede desactivar en Ajustes).

### Tabla completa de descargas de escritorio

| Tu sistema | Descarga | Hashcat |
|---|---|---|
| **Windows (recomendado)** | `NaiwaHashKey_*_x64-setup.exe` | Incluido, funciona desde el primer momento |
| Windows (MSI) | `NaiwaHashKey_*_x64_en-US.msi` | Incluido |
| Windows (portable `.zip`, sin Hashcat) | `NaiwaHashKey_*_x64-portable.zip` | No incluido — descomprime donde quieras y coloca Hashcat en `hashcat/` |
| macOS Apple Silicon / Intel | `*_aarch64.dmg` / `*_x64.dmg` | No disponible (usa un worker de GPU remoto) |
| Linux (Debian / Ubuntu) | `*_amd64.deb` | Incluido, funciona desde el primer momento* |
| Servidor Linux con GPU | `naiwahashkey-remote-worker-*.tar.gz` | Instálalo en el servidor |

El único programa externo que usa NaiwaHashKey es **[Hashcat](https://hashcat.net/hashcat/)** (el análisis de archivos comprimidos está integrado; no se necesita 7-Zip ni John). También necesita un controlador de GPU funcional con OpenCL/CUDA para la aceleración por GPU. Al iniciar, busca Hashcat en este orden: sidecar incluido → una carpeta `hashcat/` junto a la aplicación (que contenga `hashcat.exe` / `hashcat`) → `hashcat` en el `PATH` del sistema.

\* La versión de Linux incluye el binario oficial de Hashcat, pero la aceleración por GPU sigue necesitando que la biblioteca de tiempo de ejecución OpenCL/CUDA de tu distribución para tu tarjeta ya esté instalada (la aplicación no incluye controladores de GPU); compruébalo con `hashcat -I`.

**macOS**: las versiones oficiales de Hashcat no incluyen un binario para macOS, así que la aplicación de escritorio no puede ejecutar el descifrado por GPU localmente — usa en su lugar un **worker de GPU Linux autoalojado** (configúralo en **Ajustes → Nodo GPU Linux remoto**). Si ya tienes un binario de Hashcat en tu `PATH` (por ejemplo, uno compilado por ti), la aplicación lo detectará y usará automáticamente.

**Configurar Hashcat tú mismo** (versión portable `-portable.zip` de Windows):

- **Windows**: descarga la versión oficial desde hashcat.net, descomprímela con 7-Zip, renombra la carpeta **completa** a `hashcat` y colócala junto a `NaiwaHashKey.exe` (de modo que exista `hashcat\hashcat.exe`), o añade esa carpeta al `PATH`. No copies solo el `.exe`; necesita las carpetas `OpenCL` y `modules` junto a él.

Reinicia la aplicación; la versión de Hashcat detectada aparecerá en el estado del motor. Los instaladores no están firmados digitalmente, así que Windows SmartScreen puede mostrar una advertencia (Más información → Ejecutar de todas formas).

### Worker de GPU Linux autoalojado (SSH)

En un servidor Linux con GPU, ejecuta el instalador de un solo comando (instala automáticamente Node.js, Hashcat v8.1.0 fijado con verificación SHA-256 e inicia el worker):

```bash
curl -fsSL https://raw.githubusercontent.com/Naiwa-Studio/NaiwaHashKey/main/remote-worker/install.sh | bash -s -- --port 8787
```

O si ya tienes `hashcat`, **Node.js 18+** y el repositorio/paquete:

```bash
bash remote-worker/start.sh --port 8787
```

Redirige el puerto desde tu ordenador local mediante SSH:

```bash
ssh -N -L 8787:127.0.0.1:8787 user@your-linux-host
```

Introduce `8787` (o `127.0.0.1:8787`) y el token Bearer generado en **Ajustes → Nodo GPU Linux remoto**. Los endpoints que no son loopback requieren `https://`. La página de ajustes también muestra en tiempo real la temperatura, el uso de GPU y la memoria del sistema de ese nodo remoto.

### Compilar desde el código fuente

Requiere **Node.js 20+** para compilaciones web (**Node.js 22+** para ejecutar las pruebas, `worker` o `mcp` directamente desde TypeScript) y **Rust >= 1.92** para compilaciones de escritorio.

```bash
npm install
npm run dev           # Web app (http://localhost:1420)
npm test              # Run test suite
npm run build         # Production web build
npm run build:worker  # Bundle zero-dependency remote worker
npm run mcp           # Start offline stdio MCP server
```

Paquete de escritorio:

```bash
npx @tauri-apps/cli@2 build
```

### MCP: configuración manual y opciones de GPU

Configuración manual en JSON, si prefieres no usar `claude mcp add` / `codex mcp add`:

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

La herramienta `crack` usa por defecto un motor de CPU en entorno aislado (`engine: "cpu"`). Para usar trabajos reales de GPU, cambia `engine` a `"gpu-local"` (ejecuta `hashcat` en esta máquina; define también `NAIWAHASHKEY_MCP_HASHCAT_BIN` si no está en el `PATH`) o a `"gpu-remote"` (actúa como proxy hacia un [worker de GPU Linux autoalojado](#self-hosted-linux-gpu-worker-ssh) mediante `NAIWAHASHKEY_MCP_REMOTE_ENDPOINT` / `NAIWAHASHKEY_MCP_REMOTE_TOKEN`). Los motores de GPU requieren `max_attempts` o un espacio de claves limitado. Usa primero la herramienta `detect_engine` para comprobar la disponibilidad.

**Modo desarrollador** — ejecuta desde el código fuente en lugar del paquete publicado:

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

## Privacidad y aviso legal

- Los archivos comprimidos se procesan localmente y nunca se suben a ningún lado.
- Al usar un worker de GPU Linux autoalojado, solo se transmiten a tu propia máquina las cadenas de hash extraídas y los parámetros del ataque.
- Las comprobaciones opcionales de actualización realizan una solicitud GET de solo lectura a la API pública de GitHub Releases, sin enviar identificadores locales ni datos de archivos.
- **Aviso legal**: NaiwaHashKey sirve exclusivamente para recuperar contraseñas de archivos comprimidos cifrados **que te pertenecen o para los que tienes autorización de acceso**. No la uses para accesos no autorizados. Los usuarios son los únicos responsables de cumplir con las leyes aplicables.

## Patrocinio

NaiwaHashKey es completamente gratuita y de código abierto. Las donaciones voluntarias no desbloquean ni condicionan ninguna función:

- Ko-fi: [ko-fi.com/naiwalol](https://ko-fi.com/naiwalol)
- Afdian: [ifdian.net/a/naiwalol](https://ifdian.net/a/naiwalol)

## Licencia

[Apache-2.0](LICENSE)
