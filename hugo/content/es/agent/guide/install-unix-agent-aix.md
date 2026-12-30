---
algolia:
  tags:
  - uninstall
  - uninstalling
description: Instale y administre el Datadog UNIX Agent en sistemas IBM AIX para el
  monitoreo de infraestructura y la recopilación de métricas personalizadas.
further_reading:
- link: /agent/architecture/#agent-architecture
  tag: Documentación
  text: Obtenga más información sobre la arquitectura del Agent
- link: /agent/configuration/network#configure-ports
  tag: Documentación
  text: Configurar puertos de entrada
- link: https://www.datadoghq.com/blog/announcing-ibm-aix-agent/
  tag: Blog
  text: Monitoree AIX con el Datadog UNIX Agent
title: Datadog UNIX Agent para AIX
---
Esta página cubre el Datadog UNIX Agent heredado. Datadog recomienda instalar o actualizar a [Agent 7 en AIX][12] para obtener las funciones más recientes y soporte continuo. Consulte [Plataformas compatibles][5] para conocer las versiones de AIX que admite el Agent 7.

## Descripción general {#overview}
El [Datadog UNIX Agent][4] brinda monitoreo a nivel de servidor a IBM AIX (PowerPC 8+) para que pueda visualizar métricas del sistema, habilitar productos adicionales de Datadog y solucionar problemas de servicios que aún se ejecutan de forma local.

El UNIX Agent admite Infrastructure Monitoring y Custom Metrics mediante [DogStatsD][11]. Otros productos, como APM, Live Process Monitoring, Cloud Network Monitoring y Log Management, no son compatibles con el UNIX Agent. Consulte [Plataformas compatibles][5] para obtener la lista completa de versiones de AIX compatibles.

Esta página explica cómo instalar, operar y eliminar el Datadog UNIX Agent en AIX.

## Instalación {#installation}

### Requisitos previos {#prerequisites}
- Privilegios de root (o sudo) en cada servidor
- HTTPS saliente (443) a `.datadoghq.com`
- curl o ksh (incluido en AIX de forma predeterminada)
- Verifique que su servidor esté ejecutando una [versión de AIX compatible][5]

### Instale el Agent {#install-the-agent}

Para instalar el Agent en AIX, ejecute el siguiente comando, reemplazando `<DATADOG_API_KEY>` con su [clave de API de Datadog][8]:

```shell
DD_API_KEY=<DATADOG_API_KEY> DD_SITE="{{< region-param key="dd_site" >}}" ksh -c "$(curl -L https://raw.githubusercontent.com/DataDog/datadog-unix-agent/master/scripts/install_script.sh)"
```

### Archivos de registro de instalación {#installation-log-files}

Puede encontrar el registro de instalación del Agent en el archivo `dd-aix-install.log`. Para deshabilitar este registro, elimine el parámetro `-e dd-aix-install.log` en el comando de instalación.

## Comandos {#commands}

| Descripción   | Comando (como root)           |
|---------------|-----------------------------|
| Iniciar Agent   | `startsrc -s datadog-agent` |
| Detener Agent    | `stopsrc -s datadog-agent`  |
| Estado del servicio del Agent | `lssrc -s datadog-agent`|
| Página de estado del Agent | `datadog-agent status`      |
| Enviar flare | `datadog-agent flare` |
| Mostrar todos los comandos | `datadog-agent --help`  |


## Configure el Agent {#configure-the-agent}

El [archivo de configuración del Datadog Agent][7] se encuentra en `/etc/datadog-agent/datadog.yaml`. Este archivo YAML contiene los detalles de conexión a nivel de servidor que se utilizan para enviar datos a Datadog, incluyendo:
- `api_key`: La [clave de API de Datadog][8] de su organización
- `site`: Región de Datadog de destino (consulte [Sitios de Datadog][1])
- `proxy`: Puntos de conexión de proxy HTTP/HTTPS para tráfico saliente (consulte [Configuración de proxy del Datadog Agent][9])
- Etiquetas predeterminadas, nivel de registro y configuraciones de Datadog

Un archivo de referencia totalmente comentado, ubicado en `/etc/datadog-agent/datadog.yaml.example`, enumera todas las opciones disponibles para comparación o para copiar y pegar.

También puede consultar el [archivo datadog.yaml.example][10] para ver todas las opciones de configuración disponibles.


### Archivos de integración {#integration-files}

Los archivos de configuración para las integraciones se encuentran en `/etc/datadog-agent/conf.d/`.
Cada integración tiene su propio subdirectorio, `<INTEGRATION>.d/`, que contiene:
- `conf.yaml`: La configuración activa que controla cómo la integración recopila métricas y registros
- `conf.yaml.example`: Una muestra que ilustra las claves admitidas y los valores predeterminados


## Integraciones disponibles {#available-integrations}

Integraciones listas para usar
: `cpu`
: `filesystem`
: `iostat`
: `load`
: `memory`
: `uptime`
: `disk`
: `network`

Integraciones adicionales
: `process`
: `lparstats`
: `ibm_was` (WebSphere Application Server)


**Nota:** La cobertura de métricas puede diferir de las integraciones de UNIX, Linux, Windows y macOS.


## Monitorear el tiempo de actividad del Agent {#monitor-agent-uptime}

Puede usar la métrica `datadog.agent.running` para monitorear el tiempo de actividad de un Agent. La métrica emite un valor de `1` si el Agent envía datos a Datadog.

## Desinstale el Agent {#uninstall-the-agent}

Para eliminar un Agent instalado, ejecute el siguiente comando `installp`:

{{< code-block lang="shell" >}}
installp -e dd-aix-uninstall.log -uv datadog-unix-agent
{{< /code-block >}}

**Nota:** Los registros de desinstalación del Agent se pueden encontrar en el archivo `dd-aix-uninstall.log`. Para deshabilitar este registro, elimine el parámetro `-e` en el comando de desinstalación.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/getting_started/site/#access-the-datadog-site
[4]: https://github.com/DataDog/datadog-unix-agent/blob/master/README.md
[5]: /es/agent/supported_platforms/?tab=aix
[7]: /es/agent/configuration/agent-configuration-files/#agent-main-configuration-file
[8]: https://app.datadoghq.com/organization-settings/api-keys
[9]: /es/agent/configuration/proxy/
[10]: https://github.com/DataDog/datadog-unix-agent/blob/master/docs/datadog.yaml.example
[11]: /es/extend/dogstatsd/?tab=hostagent
[12]: /es/agent/supported_platforms/aix/