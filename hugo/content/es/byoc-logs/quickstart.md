---
aliases:
- /es/cloudprem/quickstart/
description: Comience con BYOC Logs localmente en menos de 5 minutos
further_reading:
- link: /byoc-logs/install/docker/
  tag: Documentación
  text: Instalación de BYOC Logs en Docker
- link: /byoc-logs/ingest_logs/rest_api/
  tag: Documentación
  text: API REST de BYOC Logs
title: Guía de inicio rápido de BYOC Logs
---
## Descripción general {#overview}

Comience con BYOC Logs (Bring Your Own Cloud) localmente en menos de 5 minutos. Esta guía de inicio rápido cubre lo siguiente:
1. Inicie BYOC Logs localmente usando Docker.
2. Verifique el estado del clúster.
3. Envíe un registro de "Hello World".
4. Vea el registro en el Log Explorer de Datadog.

## Requisitos previos {#prerequisites}

- Acceso a BYOC Logs. Comuníquese con su equipo de cuenta de Datadog para solicitar acceso.
- **Clave de API de Datadog**: [Obtenga su clave de API][2].
- **Docker**: [Instale Docker][3].

## Paso 1: Inicie BYOC Logs {#step-1-start-byoc-logs}

Ejecute el siguiente comando en su terminal para iniciar una instancia local de BYOC Logs. Reemplace `<YOUR_API_KEY>` con su clave de API de Datadog real.

```shell
export DD_API_KEY="<YOUR_API_KEY>"
export DD_SITE="datadoghq.com"

docker run -d \
  --name byoc-logs \
  -v $(pwd)/qwdata:/quickwit/qwdata \
  -e DD_SITE=${DD_SITE} \
  -e DD_API_KEY=${DD_API_KEY} \
  -p 127.0.0.1:7280:7280 \
  datadog/cloudprem run
```

## Paso 2: Verifique el estado en la consola de BYOC Logs {#step-2-verify-status-in-the-byoc-logs-console}

En Datadog, vaya a la [consola de BYOC Logs][4] y verifique que su clúster esté conectado. Debería ver el estado `connected`.

{{< img src="/cloudprem/quickstart/clouprem_console.png" alt="Captura de pantalla de la consola de BYOC Logs que muestra el estado de conexión del clúster" style="width:100%;" >}}

## Paso 3: Envíe un registro {#step-3-send-a-log}

En su terminal, envíe una entrada de registro "Hello World" directamente a su instancia local de BYOC Logs usando la API:

```shell
curl -X POST "http://localhost:7280/api/v2/logs" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -d '[
    {
      "message": "Hello world from BYOC Logs",
      "level": "info",
      "service": "demo"
    }
  ]'
```

## Paso 4: Explore los registros {#step-4-explore-logs}

1. Vaya al [Datadog Log Explorer][5].
2. En el panel de facetas de la izquierda, seleccione la casilla de verificación de su índice en {{< ui >}}BYOC INDEXES{{< /ui >}}.
3. Debería ver su entrada de registro "Hello world from BYOC Logs".

{{< img src="/cloudprem/quickstart/cloudprem_indexes.png" alt="La selección del índice de BYOC Logs en el Datadog Log Explorer" style="width:100%;" >}}

## Próximos pasos {#next-steps}

Con BYOC Logs en ejecución, puede:
- [Envíe registros con el Datadog Agent][6] para recopilar automáticamente los registros de sus contenedores.
- [Envíe registros con Observability Pipelines][7].

[2]: /es/account_management/api-app-keys/#add-an-api-key-or-client-token
[3]: https://docs.docker.com/get-docker/
[4]: https://app.datadoghq.com/byoc-logs
[5]: https://app.datadoghq.com/logs
[6]: /es/byoc-logs/ingest/agent/
[7]: /es/byoc-logs/ingest/observability_pipelines/