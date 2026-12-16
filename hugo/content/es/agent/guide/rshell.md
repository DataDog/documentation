---
description: Aprenda cómo el Agent Restricted Shell (rshell) ejecuta comandos seguros
  y de solo lectura en servidores a través del Datadog MCP Server.
further_reading:
- link: mcp_server/tools/#remote-actions
  tag: Documentación
  text: Conjunto de herramientas Remote Actions
- link: mcp_server/setup
  tag: Documentación
  text: Configuración del Datadog MCP Server
- link: actions/private_actions
  tag: Documentación
  text: Private Action Runner
- link: https://www.datadoghq.com/blog/investigate-hosts-without-ssh-datadog-agent-mcp/
  tag: Blog
  text: Investigue servidores sin SSH usando Datadog Agent MCP
title: Shell restringida del Agent (rshell)
---
## Descripción general {#overview}

El Agent Restricted Shell (rshell) es la capa de ejecución de comandos detrás del conjunto de herramientas [`remote-actions`][1] en el Datadog MCP Server. Cuando un sistema de IA o una CLI de desarrollador llama a [`datadog_remote_action_restricted_shell_run_command`][1], rshell es lo que se ejecuta en el servidor.

rshell es un intérprete de shell de código abierto compatible con POSIX, escrito en Go e integrado en el proceso Private Action Runner (PAR). No es un shell real del servidor. No se genera ningún proceso `bash`, `sh` o `zsh`. Cada comando es una implementación de Go diseñada específicamente con restricciones de seguridad explícitas. Puede ver el código fuente en [GitHub][2].

## Cómo funciona {#how-it-works}

Cuando se invoca un comando:

1. El backend de Datadog recibe la solicitud del cliente MCP.
2. La solicitud se reenvía al PAR que se ejecuta en el servidor de destino.
3. rshell, integrado en el proceso PAR, ejecuta el comando como una función integrada de Go.
4. La salida se devuelve al backend y se muestra al cliente MCP.

El PAR es un proceso instalado por el cliente. Gestiona el canal seguro entre el backend de Datadog y el servidor. rshell se ejecuta dentro de él y nunca abre un proceso de shell independiente en el servidor.

## Por qué es seguro {#why-it-is-safe}

rshell aplica las siguientes restricciones por diseño:

- **Sin acceso de escritura.** rshell no tiene comandos que escriban en el sistema de archivos. La única redirección de salida permitida es `>/dev/null`. No se pueden crear, modificar ni eliminar archivos.
- **Sin ejecución de binarios externos.** rshell no puede llamar a binarios en el servidor. Cada comando es un comando integrado de Go dentro del proceso PAR. Los comandos externos están bloqueados a menos que se configure un ExecHandler explícito.
- **Sin salida de red.** Los comandos de diagnóstico de red (`ping`, `ss`, `ip`) son de solo lectura. `ping` bloquea el modo de inundación y las direcciones de difusión y multidifusión. La ejecución en segundo plano (`cmd &`) no es compatible.
- **Lista de rutas permitidas.** Todo acceso a archivos está restringido a los directorios configurados en `AllowedPaths`. Puede restringir esto aún más en la configuración de su Agent.
- **Lista de comandos permitidos controlada por el backend.** El conjunto de comandos permitidos se controla por versión del Agent desde el backend de Datadog, utilizando un prefijo de espacio de nombres `rshell:` (por ejemplo, `rshell:cat`). Cada comando tiene un interruptor de seguridad que permite desactivarlo de inmediato si se descubre un problema de seguridad.
- **Entorno vacío por defecto.** No se heredan variables de entorno del proceso principal. rshell comienza con un entorno vacío a menos que el llamador pase variables explícitamente.

## Comandos admitidos {#supported-commands}

Los siguientes comandos y funciones de shell están disponibles a partir de Agent 7.86.

### Inspección de archivos {#file-inspection}

| Comando | Descripción |
|---------|-------------|
| `cat` | Imprime el contenido del archivo; admite numeración de líneas y visualización de caracteres no imprimibles |
| `ls` | Enumera el contenido del directorio; admite paginación usando `--offset` y `--limit` |
| `head` | Imprime las primeras N líneas o bytes de un archivo (predeterminado: 10 líneas) |
| `tail` | Imprime las últimas N líneas o bytes de un archivo (predeterminado: 10 líneas); admite el modo de desplazamiento `+N`; `-f` (seguimiento) está bloqueado |
| `find` | Busca archivos por nombre, tipo, tamaño, permisos y hora de modificación; `-exec` y `-execdir` solo ejecutan comandos rshell permitidos; `-delete` y `-regex` están bloqueados |
| `strings` | Imprime secuencias de caracteres imprimibles en archivos (longitud mínima predeterminada: 4) |
| `stat -f` | Informa el estado del sistema de archivos (tipo, tamaños de bloque, bloques libres y disponibles, inodos) para una ruta |
| `du` | Estima el uso de espacio de archivos; `--exclude`, `--exclude-from` y `--files0-from` están bloqueados |
| `sha256sum` | Calcula resúmenes SHA-256 de archivos o verifica archivos de suma de comprobación con `-c` |

### Procesamiento de texto {#text-processing}

| Comando | Descripción |
|---------|-------------|
| `grep` | Busca patrones; utiliza el motor de expresiones regulares RE2 (tiempo lineal, sin retroceso) |
| `awk` | Procesa texto con programas awk orientados a POSIX; `system()`, `getline`, las tuberías de comandos y la salida a archivos están bloqueadas |
| `jq` | Filtra y transforma JSON con un subconjunto de jq 1.8 (campos, índices, iteración, tuberías, `select`, `map` y más) |
| `sed` | Filtra y transforma texto; utiliza el motor de expresiones regulares RE2; `-i` (edición en el lugar) y `-f` (archivo de script) están bloqueados |
| `cut` | Extrae campos o rangos de bytes de las líneas |
| `tr` | Traduce, reduce los caracteres repetidos o elimina caracteres |
| `sort` | Ordena líneas; admite ordenamiento numérico, por valores legibles para humanos y en orden inverso; `-o` (salida a archivo) está bloqueada |
| `uniq` | Filtra o muestra las líneas duplicadas |
| `wc` | Cuenta líneas, palabras, bytes, caracteres o la longitud máxima de línea |
| `printf` | Formatea e imprime datos en stdout |

### Inspección de procesos y del sistema {#process-and-system-inspection}

| Comando | Descripción |
|---------|-------------|
| `ps` | Informa el estado del proceso; `-e`/`-A` muestra todos los procesos; `-f` añade UID/PPID/hora de inicio; `-p` selecciona por PID; `-o` y `--sort` seleccionan y ordenan los campos de salida; los argumentos del proceso y el entorno nunca se leen |
| `uname` | Imprime información del sistema (solo Linux) |
| `uptime` | Muestra cuánto tiempo ha estado ejecutándose el sistema y los promedios de carga |
| `free` | Informa el uso de memoria y swap (solo Linux) |
| `vmstat` | Informa estadísticas de memoria virtual, swap, E/S y CPU (Linux y macOS) |
| `df` | Informa el uso de espacio en disco de los sistemas de archivos (Linux y macOS) |
| `lsof` | Lista los archivos abiertos, incluidos los archivos que siguen abiertos después de su eliminación (solo Linux); las rutas fuera de las rutas permitidas se muestran como `(restricted)` |
| `pmap` | Informa los mapeos de memoria de un proceso |

### Diagnóstico de red (solo lectura) {#network-diagnostics-read-only}

| Comando | Descripción |
|---------|-------------|
| `ss` | Muestra estadísticas de sockets de red; `-p` (divulgación de información de procesos) y `-K` (cierre de sockets) están bloqueados |
| `ip addr` / `ip link` | Muestra las direcciones de la interfaz de red y la información de la capa de enlace |
| `ip route` | Muestra la tabla de enrutamiento IPv4 o resuelve una ruta para una dirección determinada (solo Linux) |

### Utilidades de shell {#shell-utilities}

| Comando | Descripción |
|---------|-------------|
| `echo` | Escribe argumentos en stdout |
| `cd` / `pwd` | Cambia o imprime el directorio de trabajo; los destinos deben estar dentro de las rutas permitidas |
| `read` | Lee una línea de stdin en variables de shell |
| `xargs` | Construye y ejecuta comandos a partir de stdin; ejecuta solo comandos rshell permitidos |
| `test` / `[ ]` | Evalúa expresiones condicionales (pruebas de archivos, comparación de cadenas y enteros, operadores lógicos) |
| `help` | Muestra las características admitidas y los comandos disponibles |
| `true` / `false` | Devuelve el código de salida 0 o 1 |
| `exit` | Sale del shell con un código de estado determinado |

## Características admitidas del shell {#supported-shell-features}

### Flujo de control {#control-flow}

- `for VAR in WORDS; do CMDS; done`
- `if` / `elif` / `else`
- `break` y `continue` para el control de bucles
- `&&` y `||` listas con evaluación de cortocircuito
- `!` negación
- `{ CMDS; }` grupos de llaves
- `( CMDS )` subshells (los cambios en las variables no se propagan al shell principal)

### Canalizaciones y redirecciones {#pipes-and-redirections}

- `|` canaliza stdout entre comandos
- `<` redirección de entrada (solo lectura, dentro de `AllowedPaths`)
- `>/dev/null`, `2>/dev/null`, `&>/dev/null` descartan la salida
- `2>&1`, `>&2` duplicación de descriptor de archivo entre stdout y stderr
- `<<DELIM` y `<<-DELIM` heredocs

Las redirecciones de escritura a cualquier destino que no sea `/dev/null` están bloqueadas.

### Variables y expansión {#variables-and-expansion}

- Asignación de variables: `VAR=value`
- Expansión de variables: `$VAR`, `${VAR}`
- `$?` último código de salida
- Asignación en línea: `VAR=value command` (con alcance limitado a ese comando)
- Sustitución de comandos: `$(cmd)` y `` `cmd` ``; salida limitada a 1 MiB
- Comillas simples y dobles
- Globbing: `*`, `?`, `[abc]`, `[a-z]`, `[!a]`
- Continuación de línea: `\` al final de la línea
- Comentarios: `# text`

No se admiten la expansión aritmética `$(( ))`, la asignación de arreglos, la asignación por adición (`+=`) ni las operaciones de expansión de parámetros como `${var:-default}`.

## Restringir el acceso a archivos {#restrict-file-access}

De forma predeterminada, los comandos de lectura de archivos están restringidos por una lista de rutas permitidas administrada desde el backend de Datadog. Puede restringir aún más a qué rutas y comandos puede acceder rshell en la configuración de su Agent.

```yaml
# datadog.yaml
private_action_runner:
  restricted_shell:
    allowed_paths:
      - /etc/datadog-agent/
      - /var/log/datadog/
    allowed_commands:
      - rshell:cat
      - rshell:grep
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/mcp_server/tools/#remote-actions
[2]: https://github.com/DataDog/datadog-agent/tree/main/pkg/rshell