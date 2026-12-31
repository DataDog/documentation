---
aliases:
- /es/cloudprem/install/docker/
description: Aprenda a comenzar con BYOC para Logs de forma local usando Docker o
  Docker Compose
further_reading:
- link: /byoc-logs/ingest/
  tag: Documentación
  text: Configurar la ingesta de registros
- link: /byoc-logs/configure/
  tag: Documentación
  text: Configurar BYOC para Logs
title: Instalar BYOC para Logs de forma local con Docker
---
## Descripción general {#overview}

<div class="alert alert-warning">
<strong>Este método de instalación es solo para evaluación local.</strong> Docker no se admite para implementaciones de producción. Para cargas de trabajo de producción, implemente BYOC para Logs en una <a href="/byoc-logs/install/">plataforma de Kubernetes compatible</a> (EKS, GKE o AKS).
</div>

Esta guía de instalación le muestra cómo ejecutar Datadog BYOC (Bring Your Own Cloud) para Logs de forma local usando contenedores Docker independientes o Docker Compose. Siga estos pasos para implementar un entorno BYOC mínimo en su máquina, ideal para explorar las funciones de BYOC y probar la ingesta de registros con Datadog.

## Requisitos previos {#prerequisites}

Antes de comenzar con BYOC, confirme que tiene:

- Una **cuenta de Datadog** con la función BYOC habilitada.
- **Credenciales de API**: Tenga lista su [clave de API de Datadog][2].
- **Docker**: [Docker][4] instalado y ejecutándose en su máquina.
- **Docker Compose** (opcional): [Docker Compose][5] para configurar todo con un solo comando.

## Pasos de instalación {#installation-steps}

Elija uno de los siguientes métodos de instalación:

1. **Contenedores Docker independientes**: Configuración mínima para pruebas
2. **Docker Compose**: Un solo comando para ejecutar BYOC y el Datadog Agent

{{< tabs >}}
{{% tab "Configuración con contenedores Docker independientes" %}}

Este método utiliza contenedores Docker individuales para una configuración BYOC mínima.

Exporte sus credenciales de Datadog como variables de entorno:

```shell
export DD_SITE="datadoghq.com"  # or your specific Datadog site
export DD_API_KEY="your_datadog_api_key"
```

### Paso 1: Iniciar BYOC {#step-1-start-byoc-logs}

Cree el directorio de datos e inicie el contenedor BYOC:

```shell
# Start BYOC
docker run -d \
  --name byoc-logs \
  -v $(pwd)/qwdata:/quickwit/qwdata \
  -e DD_SITE=${DD_SITE} \
  -e DD_API_KEY=${DD_API_KEY} \
  -p 127.0.0.1:7280:7280 \
  datadog/cloudprem run
```

### Paso 2: Iniciar el Datadog Agent {#step-2-start-the-datadog-agent}

Para recopilar registros de sus contenedores locales y enviarlos a BYOC, inicie el Datadog Agent:

```shell
docker run \
  --name dd-agent \
  -e DD_API_KEY=${DD_API_KEY} \
  -e DD_SITE=${DD_SITE} \
  -e DD_DOGSTATSD_NON_LOCAL_TRAFFIC=true \
  -e DD_ENV=dev \
  -e DD_LOGS_ENABLED=true \
  -e DD_LOGS_CONFIG_LOGS_DD_URL=http://host.docker.internal:7280 \
  -e DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true \
  -e DD_CONTAINER_EXCLUDE="name:dd-agent" \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -v /proc/:/host/proc/:ro \
  -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
  -v /var/lib/docker/containers:/var/lib/docker/containers:ro \
  registry.datadoghq.com/agent:latest
```
{{% /tab %}}

{{% tab "Configuración de Docker Compose" %}}

Este método proporciona una configuración BYOC con la integración de Datadog Agent.

### Paso 1: Crear el archivo Docker Compose {#step-1-create-the-docker-compose-file}

Cree un archivo `docker-compose.yml` en su directorio de trabajo:

```yaml
services:
  byoc-logs:
    image: datadog/cloudprem:edge
    command: ["run"]
    ports:
      - "127.0.0.1:7280:7280"
    environment:
      - DD_SITE=${DD_SITE:-datadoghq.com}
      - DD_API_KEY=${DD_API_KEY}
    volumes:
      - ./qwdata:/quickwit/qwdata
    restart: unless-stopped

  datadog-agent:
    image: registry.datadoghq.com/agent:latest
    environment:
      - DD_API_KEY=${DD_API_KEY}
      - DD_SITE=${DD_SITE:-datadoghq.com}
      - DD_DOGSTATSD_NON_LOCAL_TRAFFIC=true
      - DD_LOGS_ENABLED=true
      - DD_LOGS_CONFIG_LOGS_DD_URL=http://byoc-logs:7280
      - DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true
      - DD_LOGS_CONFIG_EXPECTED_TAGS_DURATION=100000
      - DD_CONTAINER_EXCLUDE="name:datadog-agent"
      - DD_ENV=dev
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - /proc/:/host/proc/:ro
      - /sys/fs/cgroup/:/host/sys/fs/cgroup:ro
      - /var/lib/docker/containers:/var/lib/docker/containers:ro
    depends_on:
      byoc-logs:
        condition: service_healthy
    restart: unless-stopped
```

La configuración de Docker Compose:
1. Inicia BYOC y espera a que esté en buen estado.
2. Inicia el Datadog Agent para recopilar registros de contenedores.

### Paso 2: Establecer variables de entorno {#step-2-set-environment-variables}

Cree un archivo `.env` en el mismo directorio:

```shell
DD_SITE=datadoghq.com
DD_API_KEY=your_datadog_api_key
```

### Paso 3: Iniciar docker compose {#step-3-start-docker-compose}

```shell
docker compose up -d
```
{{% /tab %}}
{{< /tabs >}}

## Próximos pasos {#next-steps}

Después de iniciar BYOC con cualquiera de los métodos, verifique que la instalación funcione correctamente:

### Comprobar el estado de BYOC {#check-byoc-logs-status}

**Verificar que BYOC se esté ejecutando**:

```shell
curl http://localhost:7280/api/v1/version
```

Debería ver una respuesta con información de la versión.

### Enviar un registro {#send-a-log}

En su terminal, envíe una entrada de registro "Hello World" directamente a su instancia local de BYOC usando la API:

```shell
curl -X POST "http://localhost:7280/api/v2/logs" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -d '[
    {
      "message": "Hello world from BYOC",
      "level": "info",
      "service": "demo"
    }
  ]'
```

### Busque en sus registros locales desde Log Explorer {#search-your-local-logs-from-the-log-explorer}

Verifique que BYOC se esté ejecutando. En Log Explorer, seleccione su índice de BYOC para buscar y analizar sus registros.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[4]: https://docs.docker.com/get-docker/
[5]: https://docs.docker.com/compose/install/