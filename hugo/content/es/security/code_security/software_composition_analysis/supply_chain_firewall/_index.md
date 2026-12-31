---
description: Bloquee paquetes de código abierto maliciosos y publicados recientemente
  durante la instalación con Supply Chain Firewall de Datadog.
disable_toc: false
further_reading:
- link: https://securitylabs.datadoghq.com/articles/introducing-supply-chain-firewall/
  tag: Blog
  text: 'Presentamos Supply Chain Firewall de Datadog: Protegiendo a los desarrolladores
    de paquetes de código abierto maliciosos.'
title: Supply Chain Firewall
---
{{< callout url=https://docs.google.com/forms/d/1Xqh5h1n3-jC7au2t30fdTq732dkTJqt_cb7C7T-AkPc/viewform?edit_requested=true
 btn_hidden="false" header="¡Únase a la vista previa!">}}
Supply Chain Firewall está en vista previa. Se requiere acceso de vista previa para usar la CLI de SCFW, Explorer y las políticas de la organización.
{{< /callout >}}

Supply Chain Firewall (SCFW) evita que paquetes de código abierto maliciosos entren en sus entornos de desarrollo en el momento de la instalación, antes de que lleguen a los repositorios o a las canalizaciones de CI/CD.

SCFW envuelve los comandos del administrador de paquetes compatibles (`npm`, `pip` y `poetry`). SCFW evalúa cada paquete en un comando de instalación en este orden:

1. Las [políticas personalizadas de autorización y bloqueo](#organization-policies) que configure para su organización.
1. La [fuente de inteligencia de amenazas][1] de Datadog Security Research sobre paquetes de código abierto maliciosos conocidos y paquetes comprometidos.
1. Avisos de vulnerabilidad, como los avisos de seguridad de GitHub. Los avisos de vulnerabilidad solo generan advertencias.

Basado en estas verificaciones, SCFW produce uno de tres resultados para el comando:

- **Permitir**: No se encuentran problemas y la instalación continúa normalmente.
- **Advertir**: Informa hallazgos no críticos y le solicita confirmar si desea continuar.
- **Bloquear**: Informa un hallazgo crítico, generalmente indicando que se sabe que un paquete es malicioso, y bloquea la instalación con un mensaje accionable que explica el motivo.

## Instale la CLI {#install-the-cli}

Instale la CLI de SCFW localmente para que los comandos del administrador de paquetes puedan ser inspeccionados antes de que se instalen los paquetes. 

SCFW se distribuye como un único binario de Go sin dependencias de tiempo de ejecución, y se ejecuta en macOS y distribuciones comunes de Linux. Windows no es compatible.

Puede instalar SCFW 4.0.0 y versiones posteriores con Go o con una versión de GitHub. 

Para inspeccionar los comandos del administrador de paquetes en CI en lugar de localmente, consulte la [Acción de GitHub de Supply Chain Firewall][3].

### Instale con Go {#install-with-go}

Use `go install` si tiene Go 1.26 y desea la ruta más rápida hacia una CLI funcional.

```bash
go install github.com/DataDog/supply-chain-firewall/v4/scfw@latest
```

Esto instala el binario `scfw` en `$(go env GOPATH)/bin`. Agregue ese directorio a su `PATH` si aún no está allí.

### Instale con un lanzamiento de GitHub {#install-with-a-github-release}

Instale con una versión de GitHub si no tiene Go instalado, o si desea fijar y verificar una versión específica.

Descargue el binario para su sistema operativo y arquitectura desde el [lanzamiento más reciente de GitHub][2]. Antes de ejecutar estos comandos, reemplace el valor de `scfw_expected_checksum` con la suma de verificación publicada para ese binario en la página del lanzamiento.

```bash
# Replace this placeholder with the checksum from the release page.
scfw_expected_checksum="<expected-sha256-checksum>"

# Detect the operating system used in the release artifact name.
case "$(uname -s)" in
    Darwin) scfw_os=darwin ;;
    Linux)  scfw_os=linux ;;
    *) echo "Unsupported operating system: $(uname -s)" >&2; exit 1 ;;
esac

# Detect the CPU architecture used in the release artifact name.
case "$(uname -m)" in
    x86_64)        scfw_arch=amd64 ;;
    arm64|aarch64) scfw_arch=arm64 ;;
    *) echo "Unsupported architecture: $(uname -m)" >&2; exit 1 ;;
esac

# Download the binary for the detected platform.
scfw_binary="scfw-${scfw_os}-${scfw_arch}"
curl -fLO "https://github.com/DataDog/supply-chain-firewall/releases/latest/download/${scfw_binary}"

# Calculate the downloaded binary's checksum and compare it against the published value.
scfw_actual_checksum=$(sha256sum "${scfw_binary}" | awk '{print $1}')
if [ "${scfw_actual_checksum}" != "${scfw_expected_checksum}" ]; then
    echo "Checksum verification failed" >&2
    exit 1
fi

# Install the verified binary in a directory on PATH.
chmod +x "${scfw_binary}"
sudo install "${scfw_binary}" /usr/local/bin/scfw
```

## Configure su entorno {#configure-your-environment}

Configure SCFW para almacenar sus credenciales de Datadog y configurar alias de shell para que los comandos del administrador de paquetes compatibles se enruten automáticamente a través de SCFW.

```bash
scfw configure \
    --dd-api-key=<DD_API_KEY> \
    --dd-app-key=<DD_APP_KEY> \
    --dd-site=<DD_SITE> \
    --alias-npm \
    --alias-pip \
    --alias-poetry
```

El comando de configuración realiza varios pasos distintos:

- Almacena sus claves de API y de aplicación de forma segura en el llavero de su sistema.

   <div class="alert alert-tip">Puede proporcionar sus credenciales y sitio de Datadog con las <code>DD_API_KEY</code>, <code>DD_APP_KEY</code>, y <code>DD_SITE</code> variables de entorno en lugar de pasarlas como flags. Las variables de entorno tienen prioridad sobre las credenciales almacenadas en el llavero del sistema.</div>

- Agrega la configuración de alias de SCFW a los archivos rc de su shell (cualquiera de `.bashrc`, `.bash_profile`, `.zshrc` y `.zprofile` que ya existan). Reinicie su shell, o aplique el archivo rc correspondiente, para que los alias surtan efecto.

   <div class="alert alert-tip">Las opciones de alias son aditivas: los alias agregados por una ejecución anterior permanecen vigentes a menos que pase la opción <code>--remove-alias-*</code> opción. El comando administra un bloque claramente delimitado y gestionado por SCFW en sus archivos rc de shell, y no toca nada más en esos archivos.</div>

- Habilita el reenvío de registro a Datadog. Consulte [Integración de Supply Chain Firewall][4] para obtener más detalles.

El comando de configuración acepta estas opciones:

| Opción | Descripción |
| --- | --- |
| `--dd-api-key` | Clave de API de Datadog utilizada para la evaluación y generación de informes de políticas. |
| `--dd-app-key` | Clave de aplicación de Datadog utilizada para la evaluación y generación de informes de políticas. |
| `--dd-site` | Parámetro de sitio de Datadog utilizado para la evaluación y generación de informes de políticas (predeterminado: `datadoghq.com`). |
| `--alias-npm` | Agregue un alias de shell para ejecutar todos los comandos npm a través de SCFW. |
| `--remove-alias-npm` | Elimine el alias de shell npm administrado por SCFW. |
| `--alias-pip` | Agregue alias de shell para ejecutar todos los comandos pip/pip3 a través de SCFW. |
| `--remove-alias-pip` | Elimine los alias de shell pip/pip3 administrados por SCFW. |
| `--alias-poetry` | Agregue un alias de shell para ejecutar todos los comandos poetry a través de SCFW. |
| `--remove-alias-poetry` | Elimine el alias de shell poetry administrado por SCFW. |
| `--scfw-home` | Directorio que SCFW puede usar como caché local. |
| `--remove` | Elimine toda la configuración administrada por SCFW. |

Para verificar si sus credenciales y alias están configurados correctamente, ejecute:

```bash
scfw doctor
```

## Políticas de la organización {#organization-policies}

Las políticas de la organización adaptan SCFW a sus requisitos de seguridad. Por ejemplo, una política puede bloquear una versión de paquete en la que su equipo no confía, o permitir un paquete que su equipo ha verificado.

Cada organización de Datadog tiene una política de organización, definida en la misma organización que las claves de API y de aplicación de SCFW. La edición de la política de la organización es opcional, y un administrador normalmente establece la política una vez para toda la organización.

La política de la organización se suma a las comprobaciones que Datadog ejecuta en cada paquete. Cuando la política de la organización y una comprobación de Datadog no están de acuerdo sobre un paquete, la política de la organización tiene prioridad. Por ejemplo, una comprobación de Datadog podría marcar un paquete como malicioso mientras que la política de la organización tiene una regla que permite ese paquete. En ese caso, SCFW permite la instalación.

Si un paquete coincide tanto con una regla de autorización como con una regla de bloqueo en la política de la organización, SCFW bloquea la instalación.

Las políticas de la organización controlan dos tipos de configuraciones:

- **Comportamientos**: cómo maneja SCFW los hallazgos de nivel de advertencia en entornos no interactivos y cómo trata SCFW los paquetes publicados recientemente.
- **Reglas**: versiones de paquetes que SCFW bloquea o permite, para paquetes npm y PyPI.

### Editar la política de la organización {#edit-the-organization-policy}

Edite la política de la organización para bloquear o permitir versiones de paquetes específicas y para cambiar cómo maneja SCFW las advertencias y los paquetes publicados recientemente.

La edición de la política de la organización requiere el permiso {{< ui >}}Vulnerability Management Write{{< /ui >}}, `appsec_vm_write`. Para obtener más información, consulte [Permisos de rol de Datadog][6].

1. En la organización con sus claves de API y de aplicación de SCFW, abra {{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Supply Chain Firewall Settings{{< /ui >}}.
1. En el editor {{< ui >}}Policy Configuration{{< /ui >}}, edite el YAML de la política. Para obtener detalles sobre los campos disponibles, consulte la sección [Esquema de política](#policy-schema).

   Para descartar sus ediciones y restaurar la política predeterminada, haga clic en {{< ui >}}Reset to Default{{< /ui >}}.

1. Haga clic en {{< ui >}}Save Configuration{{< /ui >}}.

### Esquema de política {#policy-schema}

Las políticas de la organización siguen el [esquema de política SCFW][5] publicado.

Las claves `behaviours` y `recent_packages_behaviour` utilizan la ortografía británica.

| Campo | Descripción |
| --- | --- |
| `schema-version` | Obligatorio. La versión del esquema. Debe ser `1`. |
| `behaviours.non_interactive_block_on_warning` | (Predeterminado: `true`) Si SCFW bloquea comandos solo con hallazgos de nivel de advertencia en entornos no interactivos, como canalizaciones de CI. Establezca en `false` para permitir esos comandos. En entornos no interactivos, esta configuración tiene prioridad sobre las opciones `--allow-on-warning` y `--block-on-warning` y la variable de entorno `SCFW_ON_WARNING`. |
| `behaviours.recent_packages_behaviour` | (Predeterminado: `block`) Qué hace SCFW con los paquetes publicados hace menos de `recent_package_timeout` segundos. Acepta `block`, `warn` o `allow`. |
| `behaviours.recent_package_timeout` | (Predeterminado: `86400`) Número de segundos después de la publicación durante los cuales SCFW trata un paquete como reciente. El valor predeterminado es 24 horas. |
| `policies.block` | Lista de reglas para las versiones de paquetes que bloquea SCFW. |
| `policies.allow` | Lista de reglas para las versiones de paquetes que permite SCFW. |

Cada regla en `policies.block` o `policies.allow` acepta estos campos:

| Campo | Descripción |
| --- | --- |
| `ecosystem` | Obligatorio. El ecosistema del paquete. Acepta `npm` o `pypi`. |
| `package_name` | Obligatorio. El nombre del paquete. |
| `package_version` | Obligatorio. Un glob que coincide con las versiones del paquete a las que se aplica la regla, como `*` para todas las versiones. |

### Ejemplo de política {#example-policy}

Un ejemplo de política muestra cómo los comportamientos y las reglas encajan en una política de organización. Comience con el ejemplo en lugar de un editor vacío y reemplace los nombres de paquetes que sirven como marcadores de posición por los suyos.

Este ejemplo de política advierte sobre los paquetes publicados en las últimas 48 horas. El ejemplo también bloquea todas las versiones de un paquete npm y permite un rango de versiones de un paquete PyPI:

```yaml
schema-version: 1
behaviours:
  non_interactive_block_on_warning: true
  recent_packages_behaviour: warn
  # 48 hours, in seconds
  recent_package_timeout: 172800
policies:
  block:
    - ecosystem: npm
      package_name: <NPM_PACKAGE_NAME>
      package_version: "*"
  allow:
    - ecosystem: pypi
      package_name: <PYPI_PACKAGE_NAME>
      package_version: "2.31.*"
```

## Inspeccione un paquete durante la instalación {#inspect-a-package-during-install}

Después de instalar y configurar SCFW, los comandos `npm`, `pip` y `poetry` se enrutan automáticamente a través de SCFW. 

Para inspeccionar un comando manualmente, anteponga `scfw run --`:

```bash
scfw run -- npm install react
scfw run -- pip install -r requirements.txt
```

El comando `scfw run` admite estas opciones:

| Opción | Descripción |
| --- | --- |
| `--executable` | Ejecutable del administrador de paquetes a utilizar para ejecutar comandos (predeterminado: determinado por el entorno). |
| `--error-on-block` | Trata los comandos bloqueados como errores, lo que significa una salida distinta de cero. Útil para scripting y CI. |
| `--allow-on-warning` | Permite de forma no interactiva comandos que solo tienen hallazgos de nivel de advertencia. |
| `--block-on-warning` | Bloquea comandos de forma no interactiva solo con hallazgos de nivel de advertencia. |

La variable de entorno `SCFW_ON_WARNING` (`allow` o `block`) tiene el mismo efecto que `--allow-on-warning` o `--block-on-warning`, y tiene prioridad cuando está configurada. Una variable de entorno es útil para aplicar una política coherente en un entorno de CI sin cambiar cada invocación. En contextos no interactivos sin terminal, SCFW no puede solicitar confirmación, por lo que bloquea los resultados de nivel de advertencia de forma predeterminada a menos que `--allow-on-warning`, `--block-on-warning` o `SCFW_ON_WARNING` estén configurados.

Para las CLI de SCFW conectadas a Datadog, la configuración de política de la organización `behaviours.non_interactive_block_on_warning` tiene prioridad sobre estas opciones en contextos no interactivos. Consulte la sección [Esquema de política](#policy-schema).

## Investigue los resultados de la instalación {#investigate-installation-outcomes}

SCFW podría bloquear un paquete que su equipo necesita o permitir un paquete que usted esperaba que SCFW bloqueara. SCFW Explorer muestra qué comprobaciones de Datadog y qué reglas de la política de la organización determinaron cada resultado.

SCFW Explorer incluye cada comando de instalación inspeccionado por una CLI de SCFW configurada con credenciales de Datadog.

1. Abra {{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Supply Chain Firewall{{< /ui >}}.

   Cada fila muestra el resultado, la hora, el nombre y la versión del paquete, el servidor y el repositorio.

1. (Opcional) Filtre las instalaciones por {{< ui >}}Outcome{{< /ui >}}, {{< ui >}}Ecosystem{{< /ui >}}, {{< ui >}}Library name{{< /ui >}} o {{< ui >}}Host name{{< /ui >}}.
1. Haga clic en una instalación para abrir sus detalles.
1. En {{< ui >}}Triggered policies{{< /ui >}}, revise el resultado de cada comprobación que SCFW ejecutó en el paquete. Los resultados provienen de dos fuentes:
   - **Comprobaciones de Datadog**: Muestran si Datadog marcó el paquete y el aviso que motivó esa marca. Las advertencias no tienen su propio resultado. Cuando una comprobación de Datadog advierte sobre un paquete, el resultado indica si SCFW permitió o bloqueó la instalación.
   - **Política de la organización**: Muestra la regla o el comportamiento que coincidió, como `policies.block: pypi/pygame@2.6.1` o `behaviours.non_interactive_block_on_warning: false`.

## Compatibilidad {#compatibility}

SCFW admite estas versiones de administrador de paquetes y subcomandos:

| Administrador de paquetes | Versiones admitidas | Subcomandos inspeccionados |
|------------------|--------------------|-------------------------|
| npm | 7.0 y posteriores | `install` (incluidos alias) |
| pip | 22.2 y posteriores | `install` |
| poetry | 1.7 y posteriores | `add`, `install`, `sync`, `update` |

Los subcomandos distintos a los especificados siempre se ejecutan sin inspección.

Si una versión del administrador de paquetes es inferior a su versión mínima admitida, SCFW se niega a ejecutar subcomandos inspeccionados para ella, en lugar de permitir que se ejecuten sin inspección. Este comportamiento de bloqueo en caso de error tiene la intención de impedir instalaciones maliciosas conocidas. Actualice a una versión admitida para inspeccionar comandos normalmente.

## Desinstale SCFW {#uninstall-scfw}

Desinstalar SCFW elimina la CLI y la configuración que administra de su entorno.

Antes de eliminar el binario, ejecute `scfw configure --remove` para eliminar la configuración administrada por SCFW de su entorno:

```bash
scfw configure --remove
```

Luego elimine el binario `scfw`, por ejemplo, borrándolo de `/usr/local/bin`, o de `$(go env GOPATH)/bin` si lo instaló con `go install`.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/malicious-software-packages-dataset
[2]: https://github.com/DataDog/supply-chain-firewall/releases/latest
[3]: /es/security/code_security/dev_tool_int/scfw_github_action/
[4]: /es/integrations/supply-chain-firewall/
[5]: https://raw.githubusercontent.com/DataDog/schema/main/code-security/scfw/v1.0/schema.json
[6]: /es/account_management/rbac/permissions/