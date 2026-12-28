---
aliases:
- /es/developers/service_checks/agent_service_checks_submission/
description: Envíe una comprobación de servicio desde una verificación personalizada
  del Agent para informar el estado activo o inactivo de un servicio a Datadog.
further_reading:
- link: /extend/custom_checks/write_agent_check/
  tag: Documentación
  text: Escriba una verificación personalizada del Agent
title: 'Envío de comprobación de servicio: verificación del Agent'
---
Una [comprobación de servicio][6] informa el estado activo o inactivo de un servicio para que pueda supervisarlo en Datadog. Envíe una desde una verificación personalizada del Agent cuando una integración no incluya una comprobación de servicio para su servicio, o para supervisar un servicio interno.

Para enviar una comprobación de servicio a Datadog dentro de una verificación personalizada del Agent, utilice la función predefinida `service_check()` en la clase `AgentCheck`.

```python
self.service_check(name, status, tags=None, hostname=None, message=None)
```

A continuación se indican los distintos parámetros y tipos de datos disponibles para la función `service_check()`:

| Parámetro  | Tipo            | Requerido | Valor predeterminado | Descripción                                                                                                   |
|------------|-----------------|----------|---------------|---------------------------------------------------------------------------------------------------------------|
| `name`     | string          | sí      | -             | El nombre de la comprobación de servicio.                                                                                |
| `status`   | int             | sí      | -             | Una constante que describe el estado del servicio: `0` para OK, `1` para Warning, `2` para Critical y `3` para Unknown. |
| `tags`     | lista de strings | no       | `None`        | Una lista de etiquetas para asociar con esta comprobación de servicio.                                                          |
| `hostname` | string          | no       | servidor actual  | Un nombre de servidor para asociar con esta comprobación de servicio. El valor predeterminado es el servidor actual.                                |
| `message`  | string          | no       | `None`        | Información adicional o una descripción de por qué se produjo este estado.                                          |

## Ejemplo {#example}

Aquí tiene un ejemplo de una verificación del Agent ficticia que envía solo una comprobación de servicio periódicamente. Consulte [Cómo escribir una verificación personalizada del Agent][1] para obtener más información.

1. Cree un nuevo directorio, `service_check_example.d/`, en la [carpeta `conf.d/`][2] de su Agent.

2. En su carpeta `service_check_example.d/`, cree un archivo de configuración vacío llamado `service_check_example.yaml` con el siguiente contenido:

    ```yaml
    instances: [{}]
    ```

3. Un nivel arriba de la carpeta `conf.d/`, vaya a la carpeta `checks.d/`.
4. Dentro de esta carpeta, cree un archivo de verificación personalizada llamado `service_check_example.py` con el siguiente contenido:

    {{< code-block lang="python" filename="service_check_example.py" >}}
from datadog_checks.base import AgentCheck

__version__ = "1.0.0"

class MyClass(AgentCheck):
    def check(self, instance):
        self.service_check('example_service_check', 0, message='Example application is up and running.')
    {{< /code-block >}}

5. [Reinicie el Agent][3]

6. Asegúrese de que su verificación personalizada se esté ejecutando correctamente con el [comando de estado del Agent][4]. Debería ver algo como esto:

    ```text
    =========
    Collector
    =========

      Running Checks
      ==============

        (...)

        service_check_example (1.0.0)
        -----------------------------
          Instance ID: service_check_example:d884b5186b651429 [OK]
          Total Runs: 1
          Metric Samples: Last Run: 0, Total: 0
          Events: Last Run: 0, Total: 0
          Service Checks: Last Run: 1, Total: 1
          Average Execution Time : 2ms

        (...)
    ```

7. Finalmente, consulte su [resumen de comprobaciones de servicio de Datadog][5] para ver los resultados de su comprobación de servicio:

{{< img src="extend/service_checks/agent_service_checks_submission/service_check.png" alt="Verificaciones de servicio" style="width:80%;">}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/extend/custom_checks/write_agent_check/
[2]: /es/agent/configuration/agent-configuration-files/#agent-configuration-directory
[3]: /es/agent/configuration/agent-commands/#restart-the-agent
[4]: /es/agent/configuration/agent-commands/#agent-information
[5]: https://app.datadoghq.com/check/summary
[6]: /es/extend/service_checks/