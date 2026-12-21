---
aliases:
- /es/cloudprem/configure/processing/
- /es/cloudprem/configure/pipelines/
description: Aprenda a configurar sus canalizaciones de procesamiento en BYOC for
  Logs
further_reading:
- link: /byoc-logs/architecture/
  tag: Documentación
  text: Obtenga más información sobre la arquitectura de BYOC for Logs
- link: /byoc-logs/troubleshooting/
  tag: Documentación
  text: Solución de problemas
title: Configuración de procesamiento
---
## Descripción general {#overview}

BYOC (Bring Your Own Cloud) for Logs incluye una función de procesamiento que le permite analizar y enriquecer registros. Analiza automáticamente los registros con formato JSON. Puede definir canalizaciones y procesadores para extraer información o atributos significativos de texto semiestructurado, que luego pueden utilizarse para agregaciones.

<div class="alert alert-info">Las canalizaciones y procesadores de BYOC están diseñados para igualar las capacidades de las <a href="/logs/log_configuration/pipelines/?tab=source">canalizaciones y procesadores de registros basados en la nube</a> de Datadog. </div>

Para obtener una lista de los procesadores compatibles y no compatibles, consulte [Compatibilidad con canalizaciones basadas en la nube](#compatibility-with-cloud-based-pipelines).

Puede configurar canalizaciones de procesamiento de registros utilizando un archivo JSON que se adhiera al mismo formato que las configuraciones de canalización de Datadog.

## Configuración del procesamiento {#setting-up-processing}

1. (Opcional) Si tiene canalizaciones basadas en la nube existentes en Datadog, puede obtener la configuración mediante la [Logs Pipelines API][2]:

   ```bash
   curl -X GET "https://api.datadoghq.com/api/v1/logs/config/pipelines" \
    -H "Accept: application/json" \
    -H "DD-API-KEY: ${DD_API_KEY}" \
    -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" > pipelines-config.json
   ```

Este archivo JSON se puede utilizar directamente con BYOC.

2. Para establecer la configuración en el Helm Chart, proporcione la ruta a su archivo de configuración JSON utilizando el parámetro `pipelinesConfig` en el Helm chart de BYOC:

   ```bash
   helm repo update
   helm upgrade <RELEASE_NAME> -n <NAMESPACE_NAME> --set-file pipelinesConfig=./pipelines-config.json -f datadog-values.yaml
   ```

   BYOC registra un mensaje informativo (`Successfully read pipeline config file`) cuando lee correctamente el archivo de configuración. Cualquier procesador definido en el archivo que no sea compatible con BYOC se ignora durante el inicio.
   **Nota**: Helm impone un límite de tamaño de 1 MB en el archivo de configuración debido a su almacenamiento etcd subyacente.

## Formato del archivo de configuración {#configuration-file-format}

La configuración es un arreglo JSON, donde cada elemento representa un procesador o una canalización anidada.

El orden de los elementos en el arreglo define el orden de ejecución secuencial de los procesadores.  La estructura refleja la salida del punto de conexión de Datadog API `api/v1/logs/config/pipelines`.


```json
[
  {
    // processor1 details
  },
  {
    // processor2 details
  }
]
```

```json
[
  {
    "type": "pipeline",
    "id": "U73LOMZ9QG2iM-04OcXypA",
    "name": "cluster agent logs parsing",
    "enabled": true,
    "filter": {
      "query": "service:cluster-agent"
    },
    "processors": [
      {
        "type": "grok-parser",
        "id": "xn2WAzysQ1asaasdfakjf",
        "enabled": true,
        "grok": {
          "supportRules": "",
          "matchRules": "agent_rule %{date(\"yyyy-MM-dd HH:mm:ss z\"):timestamp} \\| %{notSpace:agent} \\| %{word:level} \\| \\(%{notSpace:filename}:%{number:lineno} in %{word:process}\\) \\|( %{data::keyvalue(\":\")} \\|)?( - \\|)?( \\(%{notSpace:pyFilename}:%{number:pyLineno}\\) \\|)?%{data}\nagent_rule_pre_611 %{date(\"yyyy-MM-dd HH:mm:ss z\"):timestamp} \\| %{word:level} \\| \\(%{notSpace:filename}:%{number:lineno} in %{word:process}\\)%{data}\njmxfetch_rule     %{date(\"yyyy-MM-dd HH:mm:ss z\"):timestamp} \\| %{notSpace:agent} \\| %{word:level}\\s+\\| %{word:class} \\| %{data}"
        }
      },
      {
        "id": "xnsd5oanXq2893utcsQ",
        "type": "status-remapper",
        "enabled": true,
        "sources": ["level"]
      },
      {
        "type": "date-remapper",
        "id": "xn2WAzysQ1asdjJsb9dfb",
        "enabled": true,
        "sources": ["timestamp"]
      }
    ]
  }
]
```

## Compatibilidad con canalizaciones basadas en la nube {#compatibility-with-cloud-based-pipelines}

El procesamiento BYOC está diseñado para alinearse estrechamente con [Datadog Log Management][3] basado en la nube, lo que permite el uso directo de las configuraciones de canalización de registros existentes. Esto lo logra ignorando los procesadores desconocidos o no compatibles. Sin embargo, existen algunas diferencias:
- Algunas consultas de filtro no se pueden analizar, como los filtros con comodines combinados (por ejemplo, `@data.message:+*`).
- El filtro en `message` tiene un comportamiento de coincidencia diferente (también afecta al procesador de categorías).
- BYOC utiliza una expresión regular para buscar la palabra, pero debería tokenizar el texto e intentar hacer coincidir los tokens. Las frases también se ignoran.
- Los groks utilizan expresiones regulares internamente. Los motores de expresiones regulares pueden tener un comportamiento de coincidencia ligeramente diferente.
- Algunos patrones grok no se pueden analizar (por ejemplo, `%{?>notSpace:db.severity}`).

Los procesadores ignorados aparecen como una advertencia en los registros del indexador.

### Procesadores compatibles: {#supported-processors}
- attribute-remapper
- category-processor
- date-remapper
- grok-parser (compatibilidad limitada)
- message-remapper
- pipeline
- service-remapper
- status-remapper
- string-builder-processor
- trace-id-remapper

### Procesadores no admitidos: {#unsupported-processors}
- arithmetic-processor
- geo-ip-parser
- lookup-processor
- url-parser
- user-agent-parser

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/logs/log_configuration/pipelines/?tab=source
[2]: /es/api/latest/logs-pipelines/#get-all-pipelines
[3]: /es/logs/log_configuration/processors/