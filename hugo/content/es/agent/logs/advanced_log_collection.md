---
algolia:
  tags:
  - advanced log filter
  - log rotation
  - file fingerprinting
  - duplicate logs
  - unreliable mount
  - azure files
description: Utilice el Datadog Agent para recopilar sus registros y enviarlos a Datadog
further_reading:
- link: /logs/guide/getting-started-lwl/
  tag: Documentación
  text: Primeros pasos con Logging without Limits™
- link: /logs/guide/how-to-set-up-only-logs/
  tag: Documentación
  text: Utilizar el Datadog Agent solo para la recopilación de registros
- link: /logs/log_configuration/processors
  tag: Documentación
  text: Descubra cómo procesar sus registros
- link: /logs/log_configuration/parsing
  tag: Documentación
  text: Obtenga más información sobre el parseo
- link: /logs/live_tail/
  tag: Documentación
  text: Funcionalidad de seguimiento de las últimas líneas en tiempo real de Datadog
- link: /logs/explorer/
  tag: Documentación
  text: Vea cómo explorar sus registros
- link: /glossary/#tail
  tag: Glosario
  text: Entrada del glosario para "seguimiento de las últimas líneas"
title: Configuraciones avanzadas de Log Collection
---
Después de configurar la [recopilación de registros][1], puede personalizar su configuración de recopilación:
- [Filtrar registros](#filter-logs)
  - [Excluir al coincidir](#exclude-at-match)
  - [Incluir al coincidir](#include-at-match)
  - [Excluir truncados](#exclude-truncated)
- [Eliminar datos confidenciales de sus registros](#scrub-sensitive-data-from-your-logs)
- [Agregación de varias líneas](#manually-aggregate-multi-line-logs)
- [Agregar automáticamente registros de varias líneas](#automatically-aggregate-multi-line-logs)
- [Reglas de procesamiento de registros de uso común](#commonly-used-log-processing-rules)
- [Realizar el seguimiento de las últimas líneas en directorios mediante el uso de comodines](#tail-directories-using-wildcards)
  - [Priorizar los archivos con seguimiento de las últimas líneas según la hora de modificación](#prioritize-tailed-files-by-modification-time)
- [Codificaciones de archivos de registro](#log-file-encodings)
- [Detectar rotación de registros con huella digital de archivo](#detect-log-rotation-with-file-fingerprinting)
  - [Recopilar registros de montajes SMB/CIFS y Azure Files](#collect-logs-from-smbcifs-and-azure-files-mounts)
- [Reglas de procesamiento global](#global-processing-rules)
- [Lecturas adicionales](#further-reading)

Para aplicar una regla de procesamiento a todos los registros recopilados por un Datadog Agent, consulte la sección [Reglas de procesamiento global](#global-processing-rules).

**Notas**:
- Si configura varias reglas de procesamiento, se aplican de forma secuencial y cada regla se aplica sobre el resultado de la anterior.
- Los patrones de las reglas de procesamiento deben ajustarse a la [sintaxis de expresiones regulares de Golang][2].
- El parámetro `log_processing_rules` se utiliza en las configuraciones de integración para personalizar su configuración de recopilación de registros. Mientras que en la [configuración principal][5] del Agent, el parámetro `processing_rules` se utiliza para definir reglas de procesamiento global.

## Filtrar registros {#filter-logs}

Para enviar solo un subconjunto específico de registros a Datadog, utilice el parámetro `log_processing_rules` en su archivo de configuración con el tipo `exclude_at_match` o `include_at_match`.

### Excluir al coincidir {#exclude-at-match}

| Parámetro          | Descripción                                                                                        |
|--------------------|----------------------------------------------------------------------------------------------------|
| `exclude_at_match` | Si el patrón especificado está contenido en el mensaje, el registro se excluye y no se envía a Datadog. |

Por ejemplo, para **excluir** los registros que contienen una dirección de correo electrónico de Datadog, utilice el siguiente `log_processing_rules`:

{{< tabs >}}
{{% tab "Archivo de configuración" %}}

```yaml
logs:
  - type: file
    path: /my/test/file.log
    service: cardpayment
    source: java
    log_processing_rules:
    - type: exclude_at_match
      name: exclude_datadoghq_users
      ## Regexp can be anything
      pattern: \w+@datadoghq.com
```

{{% /tab %}}
{{% tab "Docker" %}}

<div class="alert alert-info">
Para obtener más información sobre la configuración del Agent, consulte <a href="/containers/guide/container-discovery-management/?tab=datadogoperator#agent-configuration">Gestión de descubrimiento de contenedores</a>.
</div>

En un entorno de Docker, utilice la etiqueta `com.datadoghq.ad.logs` en el **contenedor que envía los registros que desea filtrar** para especificar el `log_processing_rules`, por ejemplo:

```yaml
 labels:
    com.datadoghq.ad.logs: >-
      [{
        "source": "java",
        "service": "cardpayment",
        "log_processing_rules": [{
          "type": "exclude_at_match",
          "name": "exclude_datadoghq_users",
          "pattern" : "\\w+@datadoghq.com"
        }]
      }]
```

**Nota**:
- Escape los caracteres de expresión regular en sus patrones cuando utilice etiquetas. Por ejemplo, `\d` se convierte en `\\d`, `\w` se convierte en `\\w`.
- El valor de la etiqueta debe seguir la sintaxis JSON, lo que significa que no debe incluir comas finales ni comentarios.

{{% /tab %}}
{{% tab "CRD de DatadogInstrumentation" %}}

Después de completar la [configuración de `DatadogInstrumentation`][10], aplique el siguiente recurso al Deployment `cardpayment`:

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: cardpayment-logs
  namespace: <WORKLOAD_NAMESPACE>
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: cardpayment
  config:
    logs:
      - containerName: <CONTAINER_NAME>
        source: java
        service: cardpayment
        log_processing_rules:
          - type: exclude_at_match
            name: exclude_datadoghq_users
            pattern: '\w+@datadoghq.com'
```

[10]: /es/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd/

{{% /tab %}}
{{% tab "Anotaciones" %}}

<div class="alert alert-info">
Para obtener más información sobre la configuración del Agent, consulte <a href="/containers/guide/container-discovery-management/?tab=datadogoperator#agent-configuration">Gestión de descubrimiento de contenedores</a>.
</div>

Para configurar el uso de Autodiscovery para recopilar registros de contenedor en un contenedor determinado (con el nombre `CONTAINER_NAME`) dentro de su pod, agregue las siguientes anotaciones al `log_processing_rules` de su pod:

```yaml
apiVersion: apps/v1
metadata:
  name: cardpayment
spec:
  selector:
    matchLabels:
      app: cardpayment
  template:
    metadata:
      annotations:
        ad.datadoghq.com/<CONTAINER_NAME>.logs: >-
          [{
            "source": "java",
            "service": "cardpayment",
            "log_processing_rules": [{
              "type": "exclude_at_match",
              "name": "exclude_datadoghq_users",
              "pattern" : "\\w+@datadoghq.com"
            }]
          }]
      labels:
        app: cardpayment
      name: cardpayment
    spec:
      containers:
        - name: '<CONTAINER_NAME>'
          image: cardpayment:latest
```

**Nota**:
- Escape los caracteres de expresión regular en sus patrones cuando utilice anotaciones de pod. Por ejemplo, `\d` se convierte en `\\d`, `\w` se convierte en `\\w`.
- El valor de la anotación debe seguir la sintaxis JSON, lo que significa que no debe incluir comas finales ni comentarios.

{{% /tab %}}
{{< /tabs >}}

### Incluir al coincidir {#include-at-match}

| Parámetro          | Descripción                                                                       |
|--------------------|-----------------------------------------------------------------------------------|
| `include_at_match` | Solo se envían a Datadog los registros con un mensaje que incluya el patrón especificado. Si se definen varias reglas de `include_at_match`, todos los patrones de las reglas deben coincidir para que se incluya el registro. |


Por ejemplo, utilice la siguiente configuración de `log_processing_rules` para **incluir** los registros que contengan una dirección de correo electrónico de Datadog:

{{< tabs >}}
{{% tab "Archivo de configuración" %}}

```yaml
logs:
  - type: file
    path: /my/test/file.log
    service: cardpayment
    source: java
    log_processing_rules:
    - type: include_at_match
      name: include_datadoghq_users
      ## Regexp can be anything
      pattern: \w+@datadoghq.com
```

Si desea hacer coincidir uno o más patrones, debe definirlos en una sola expresión:

```yaml
logs:
  - type: file
    path: /my/test/file.log
    service: cardpayment
    source: java
    log_processing_rules:
    - type: include_at_match
      name: include_datadoghq_users
      pattern: abc|123
```

Si los patrones son demasiado largos para caber de forma legible en una sola línea, puede dividirlos en varias líneas:

```yaml
logs:
  - type: file
    path: /my/test/file.log
    service: cardpayment
    source: java
    log_processing_rules:
    - type: include_at_match
      name: include_datadoghq_users
      pattern: "abc\
|123\
|\\w+@datadoghq.com"
```

{{% /tab %}}
{{% tab "Docker" %}}

En un entorno de Docker, utilice la etiqueta `com.datadoghq.ad.logs` en el contenedor que envía los registros que desea filtrar, para especificar el `log_processing_rules`. Por ejemplo:

```yaml
 labels:
    com.datadoghq.ad.logs: >-
      [{
        "source": "java",
        "service": "cardpayment",
        "log_processing_rules": [{
          "type": "include_at_match",
          "name": "include_datadoghq_users",
          "pattern" : "\\w+@datadoghq.com"
        }]
      }]
```

**Nota**:
- Escape los caracteres de expresión regular en sus patrones cuando utilice etiquetas. Por ejemplo, `\d` se convierte en `\\d`, `\w` se convierte en `\\w`.
- El valor de la etiqueta debe seguir la sintaxis JSON, lo que significa que no debe incluir comas finales ni comentarios.

{{% /tab %}}
{{% tab "CRD de DatadogInstrumentation" %}}

Después de completar la [configuración de `DatadogInstrumentation`][10], aplique el siguiente recurso al Deployment `cardpayment`:

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: cardpayment-logs
  namespace: <WORKLOAD_NAMESPACE>
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: cardpayment
  config:
    logs:
      - containerName: <CONTAINER_NAME>
        source: java
        service: cardpayment
        log_processing_rules:
          - type: include_at_match
            name: include_datadoghq_users
            pattern: '\w+@datadoghq.com'
```

[10]: /es/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd/

{{% /tab %}}
{{% tab "Anotaciones" %}}

En un entorno de Kubernetes, utilice la anotación de pod `ad.datadoghq.com` en su pod para especificar el `log_processing_rules`. Por ejemplo:

```yaml
apiVersion: apps/v1
metadata:
  name: cardpayment
spec:
  selector:
    matchLabels:
      app: cardpayment
  template:
    metadata:
      annotations:
        ad.datadoghq.com/<CONTAINER_NAME>.logs: >-
          [{
            "source": "java",
            "service": "cardpayment",
            "log_processing_rules": [{
              "type": "include_at_match",
              "name": "include_datadoghq_users",
              "pattern" : "\\w+@datadoghq.com"
            }]
          }]
      labels:
        app: cardpayment
      name: cardpayment
    spec:
      containers:
        - name: '<CONTAINER_NAME>'
          image: cardpayment:latest
```

**Nota**:
- Escape los caracteres de expresión regular en sus patrones cuando utilice anotaciones de pod. Por ejemplo, `\d` se convierte en `\\d`, `\w` se convierte en `\\w`.
- El valor de la anotación debe seguir la sintaxis JSON, lo que significa que no debe incluir comas finales ni comentarios.

{{% /tab %}}
{{< /tabs >}}

### Excluir registros truncados {#exclude-truncated}

| Parámetro           | Descripción                                                        |
|---------------------|--------------------------------------------------------------------|
| `exclude_truncated` | Cuando está presente, excluye los registros truncados y no los envía a Datadog. La regla `exclude_truncated` está disponible a partir de Agent v7.69. |

Por ejemplo, para **excluir** registros truncados:

{{< tabs >}}
{{% tab "Archivo de configuración" %}}

```yaml
logs:
  - type: file
    path: /my/test/file.log
    service: cardpayment
    source: java
    log_processing_rules:
    - type: exclude_truncated
```

{{% /tab %}}
{{% tab "Docker" %}}

En un entorno de Docker, utilice la etiqueta `com.datadoghq.ad.logs` en el contenedor que envía los registros que desea filtrar, para especificar el `log_processing_rules`. Por ejemplo:

```yaml
 labels:
    com.datadoghq.ad.logs: >-
      [{
        "source": "java",
        "service": "cardpayment",
        "log_processing_rules": [{
          "type": "exclude_truncated"
        }]
      }]
```

**Nota**: El valor de la etiqueta debe seguir la sintaxis JSON, lo que significa que no debe incluir comas finales ni comentarios.

{{% /tab %}}
{{% tab "CRD de DatadogInstrumentation" %}}

Después de completar la [configuración de `DatadogInstrumentation`][10], aplique el siguiente recurso al Deployment `cardpayment`:

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: cardpayment-logs
  namespace: <WORKLOAD_NAMESPACE>
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: cardpayment
  config:
    logs:
      - containerName: <CONTAINER_NAME>
        source: java
        service: cardpayment
        log_processing_rules:
          - type: exclude_truncated
```

[10]: /es/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd/

{{% /tab %}}
{{% tab "Anotaciones" %}}

En un entorno de Kubernetes, utilice la anotación de pod `ad.datadoghq.com` en su pod para especificar el `log_processing_rules`. Por ejemplo:

```yaml
apiVersion: apps/v1
metadata:
  name: cardpayment
spec:
  selector:
    matchLabels:
      app: cardpayment
  template:
    metadata:
      annotations:
        ad.datadoghq.com/<CONTAINER_NAME>.logs: >-
          [{
            "source": "java",
            "service": "cardpayment",
            "log_processing_rules": [{
              "type": "exclude_truncated"
            }]
          }]
      labels:
        app: cardpayment
      name: cardpayment
    spec:
      containers:
        - name: '<CONTAINER_NAME>'
          image: cardpayment:latest
```

**Nota**: El valor de la anotación debe seguir la sintaxis JSON, lo que significa que no debe incluir comas finales ni comentarios.

{{% /tab %}}
{{< /tabs >}}

## Ocultar datos confidenciales en sus registros {#scrub-sensitive-data-from-your-logs}

Si sus registros contienen información confidencial que debe ocultarse, configure el Datadog Agent para ocultar las secuencias confidenciales mediante el parámetro `log_processing_rules` en su archivo de configuración con el tipo `mask_sequences`.

Esto reemplaza todos los grupos coincidentes con el valor del parámetro `replace_placeholder`.

Por ejemplo, para ocultar números de tarjetas de crédito:

{{< tabs >}}
{{% tab "Archivo de configuración" %}}

```yaml
logs:
 - type: file
   path: /my/test/file.log
   service: cardpayment
   source: java
   log_processing_rules:
      - type: mask_sequences
        name: mask_credit_cards
        replace_placeholder: "[masked_credit_card]"
        ##One pattern that contains capture groups
        pattern: (?:4[0-9]{12}(?:[0-9]{3})?|[25][1-7][0-9]{14}|6(?:011|5[0-9][0-9])[0-9]{12}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|(?:2131|1800|35\d{3})\d{11})
```

{{% /tab %}}
{{% tab "Docker" %}}

En un entorno de Docker, utilice la etiqueta `com.datadoghq.ad.logs` en su contenedor para especificar el `log_processing_rules`. Por ejemplo:

```yaml
 labels:
    com.datadoghq.ad.logs: >-
      [{
        "source": "java",
        "service": "cardpayment",
        "log_processing_rules": [{
          "type": "mask_sequences",
          "name": "mask_credit_cards",
          "replace_placeholder": "[masked_credit_card]",
          "pattern" : "(?:4[0-9]{12}(?:[0-9]{3})?|[25][1-7][0-9]{14}|6(?:011|5[0-9][0-9])[0-9]{12}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|(?:2131|1800|35\\d{3})\\d{11})"
        }]
      }]
```

**Nota**:
- Escape los caracteres de expresión regular en sus patrones cuando utilice etiquetas. Por ejemplo, `\d` se convierte en `\\d`, `\w` se convierte en `\\w`.
- El valor de la etiqueta debe seguir la sintaxis JSON, lo que significa que no debe incluir comas finales ni comentarios.

{{% /tab %}}
{{% tab "CRD de DatadogInstrumentation" %}}

Después de completar la [configuración de `DatadogInstrumentation`][10], aplique el siguiente recurso al Deployment `cardpayment`:

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: cardpayment-logs
  namespace: <WORKLOAD_NAMESPACE>
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: cardpayment
  config:
    logs:
      - containerName: <CONTAINER_NAME>
        source: java
        service: cardpayment
        log_processing_rules:
          - type: mask_sequences
            name: mask_credit_cards
            replace_placeholder: "[masked_credit_card]"
            pattern: '(?:4[0-9]{12}(?:[0-9]{3})?|[25][1-7][0-9]{14}|6(?:011|5[0-9][0-9])[0-9]{12}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|(?:2131|1800|35\d{3})\d{11})'
```

[10]: /es/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd/

{{% /tab %}}
{{% tab "Anotaciones" %}}

En un entorno de Kubernetes, utilice la anotación de pod `ad.datadoghq.com` en su pod para especificar el `log_processing_rules`. Por ejemplo:

```yaml
apiVersion: apps/v1
metadata:
  name: cardpayment
spec:
  selector:
    matchLabels:
      app: cardpayment
  template:
    metadata:
      annotations:
        ad.datadoghq.com/<CONTAINER_NAME>.logs: >-
          [{
            "source": "java",
            "service": "cardpayment",
            "log_processing_rules": [{
              "type": "mask_sequences",
              "name": "mask_credit_cards",
              "replace_placeholder": "[masked_credit_card]",
              "pattern" : "(?:4[0-9]{12}(?:[0-9]{3})?|[25][1-7][0-9]{14}|6(?:011|5[0-9][0-9])[0-9]{12}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|(?:2131|1800|35\\d{3})\\d{11})"
            }]
          }]
      labels:
        app: cardpayment
      name: cardpayment
    spec:
      containers:
        - name: '<CONTAINER_NAME>'
          image: cardpayment:latest
```

**Nota**:
- Escape los caracteres de expresión regular en sus patrones cuando utilice anotaciones de pod. Por ejemplo, `\d` se convierte en `\\d`, `\w` se convierte en `\\w`.
- El valor de la anotación debe seguir la sintaxis JSON, lo que significa que no debe incluir comas finales ni comentarios.

{{% /tab %}}
{{< /tabs >}}

Con la versión 7.17+ de Agent, la cadena `replace_placeholder` puede expandir referencias a grupos de captura como `$1`, `$2` y así sucesivamente. Si desea que una cadena siga al grupo de captura sin espacio intermedio, utilice el formato `${<GROUP_NUMBER>}`.

Por ejemplo, para eliminar información del usuario del registro `User email: foo.bar@example.com`, utilice:

* `pattern: "(User email: )[^@]*@(.*)"`
* `replace_placeholder: "$1 masked_user@${2}"`

Esto envía el siguiente registro a Datadog: `User email: masked_user@example.com`

## Agregar automáticamente registros multilínea {#automatically-aggregate-multi-line-logs}

La detección automática de multilínea es útil cuando tiene muchas fuentes de registro con formatos complejos o cuando no tiene tiempo para configurar cada fuente individualmente. Esta función detecta y agrega automáticamente registros multilínea sin requerir que escriba patrones de regex personalizados.

Consulte la documentación de [Detección y agregación automática de multilínea][7].

Para consultar la compatibilidad con la versión anterior de esta función, consulte la documentación de [Detección y agregación automática de multilínea (versión anterior)][8].

## Agregar manualmente registros multilínea {#manually-aggregate-multi-line-logs}

Las reglas multilínea manuales le brindan un control preciso sobre la agregación de registros cuando conoce sus formatos de registro. Este enfoque es ideal para garantizar un procesamiento de registros consistente con patrones de expresiones regulares personalizados adaptados a su estructura de registro específica.

Si sus registros no se envían en JSON y desea agregar varias líneas en una sola entrada, configure el Datadog Agent para detectar un nuevo registro utilizando un patrón de expresión regular específico en lugar de tener un registro por línea. Utilice el tipo `multi_line` en el parámetro `log_processing_rules` para agregar todas las líneas en una sola entrada hasta que se detecte el patrón dado nuevamente.

Por ejemplo, cada línea de registro de Java comienza con una marca de tiempo en formato `yyyy-dd-mm`. Estas líneas incluyen una traza de pila que se puede enviar como dos registros:

```text
2018-01-03T09:24:24.983Z UTC Exception in thread "main" java.lang.NullPointerException
        at com.example.myproject.Book.getTitle(Book.java:16)
        at com.example.myproject.Author.getBookTitles(Author.java:25)
        at com.example.myproject.Bootstrap.main(Bootstrap.java:14)
2018-01-03T09:26:24.365Z UTC starting upload of /my/file.gz
```

{{< tabs >}}
{{% tab "Archivo de configuración" %}}

Para enviar los registros de ejemplo anteriores con un archivo de configuración, utilice el siguiente `log_processing_rules`:

```yaml
logs:
 - type: file
   path: /var/log/pg_log.log
   service: database
   source: postgresql
   log_processing_rules:
      - type: multi_line
        name: new_log_start_with_date
        pattern: \d{4}\-(0?[1-9]|1[012])\-(0?[1-9]|[12][0-9]|3[01])
```

{{% /tab %}}
{{% tab "Docker" %}}

En un entorno de Docker, utilice la etiqueta `com.datadoghq.ad.logs` en su contenedor para especificar el `log_processing_rules`. Por ejemplo:

```yaml
 labels:
    com.datadoghq.ad.logs: >-
      [{
        "source": "postgresql",
        "service": "database",
        "log_processing_rules": [{
          "type": "multi_line",
          "name": "log_start_with_date",
          "pattern" : "\\d{4}-(0?[1-9]|1[012])-(0?[1-9]|[12][0-9]|3[01])"
        }]
      }]
```

{{% /tab %}}
{{% tab "CRD de DatadogInstrumentation" %}}

Después de completar la [configuración de `DatadogInstrumentation`][10], aplique el siguiente recurso al Deployment `postgres`:

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: postgres-logs
  namespace: <WORKLOAD_NAMESPACE>
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: postgres
  config:
    logs:
      - containerName: <CONTAINER_NAME>
        source: postgresql
        service: database
        log_processing_rules:
          - type: multi_line
            name: log_start_with_date
            pattern: '\d{4}-(0?[1-9]|1[012])-(0?[1-9]|[12][0-9]|3[01])'
```

[10]: /es/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd/

{{% /tab %}}
{{% tab "Anotaciones" %}}

En un entorno de Kubernetes, utilice la anotación de pod `ad.datadoghq.com` en su pod para especificar el `log_processing_rules`. Por ejemplo:

```yaml
apiVersion: apps/v1
metadata:
  name: postgres
spec:
  selector:
    matchLabels:
      app: database
  template:
    metadata:
      annotations:
        ad.datadoghq.com/<CONTAINER_NAME>.logs: >-
          [{
            "source": "postgresql",
            "service": "database",
            "log_processing_rules": [{
              "type": "multi_line",
              "name": "log_start_with_date",
              "pattern" : "\\d{4}-(0?[1-9]|1[012])-(0?[1-9]|[12][0-9]|3[01])"
            }]
          }]
      labels:
        app: database
      name: postgres
    spec:
      containers:
        - name: '<CONTAINER_NAME>'
          image: postgres:latest
```

**Nota**:
- Escape los caracteres de expresión regular en sus patrones al realizar la agregación multilínea con anotaciones de pod. Por ejemplo, `\d` se convierte en `\\d`, `\w` se convierte en `\\w`.
- El valor de la anotación debe seguir la sintaxis JSON, lo que significa que no debe incluir comas finales ni comentarios.

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-danger"><strong>¡Importante!</strong> Los patrones de expresiones regulares para registros multilínea deben coincidir desde el <em>principio</em> de un registro. Los patrones no pueden coincidir a mitad de una línea. <em>Un patrón que nunca coincide puede causar la pérdida de líneas de registro.</em> <br><br>La recolección de registros funciona con una precisión de hasta un milisegundo. Los registros con mayor precisión no se envían incluso si coinciden con el patrón.</div>

Más ejemplos:

| **Cadena sin procesar**           | **Patrón**                                       |
|--------------------------|---------------------------------------------------|
| 14:20:15                 | `\d{2}:\d{2}:\d{2}`                               |
| 11/10/2014               | `\d{2}\/\d{2}\/\d{4}`                             |
| Thu Jun 16 08:29:03 2016 | `\w{3}\s+\w{3}\s+\d{2}\s\d{2}:\d{2}:\d{2}\s\d{4}` |
| 20180228                 | `\d{8}`                                           |
| 2020-10-27 05:10:49.657  | `\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}\.\d{3}`     |
| {"date": "2018-01-02"    | `\{"date": "\d{4}-\d{2}-\d{2}`                    |


## Reglas de procesamiento de registros de uso común {#commonly-used-log-processing-rules}

Consulte las [Preguntas frecuentes sobre reglas de procesamiento de registros de uso común][4] para ver una lista de ejemplos.

## Seguimiento de las últimas líneas en directorios mediante comodines {#tail-directories-using-wildcards}

Si sus archivos de registro están etiquetados por fecha o todos almacenados en el mismo directorio, configure su Datadog Agent para monitorearlos todos y detectar automáticamente los nuevos mediante el uso de comodines en el atributo `path`. Si desea excluir algunos archivos que coinciden con el `path` elegido, enumérelos en el atributo `exclude_paths`.

* Uso de `path: /var/log/myapp/*.log`:
  * Coincide con todos los archivos `.log` contenidos en el directorio `/var/log/myapp/`.
  * No coincide con `/var/log/myapp/myapp.conf`.

* Uso de `path: /var/log/myapp/*/*.log`:
  * Coincide con `/var/log/myapp/log/myfile.log`.
  * Coincide con `/var/log/myapp/errorLog/myerrorfile.log`
  * No coincide con `/var/log/myapp/mylogfile.log`.

Ejemplo de configuración para Linux:

```yaml
logs:
  - type: file
    path: /var/log/myapp/log/*.log
    exclude_paths:
      - /var/log/myapp/log/debug.log
      - /var/log/myapp/log/trace.log
    service: mywebapp
    source: go
```

El ejemplo anterior coincide con `/var/log/myapp/log/myfile.log` y excluye `/var/log/myapp/log/debug.log` y `/var/log/myapp/log/trace.log`.

Ejemplo de configuración para Windows:

```yaml
logs:
  - type: file
    path: C:\\MyApp\\*.log
    exclude_paths:
      - C:\\MyApp\\MyLog.*.log
    service: mywebapp
    source: csharp
```

El ejemplo anterior coincide con `C:\\MyApp\\MyLog.log` y excluye `C:\\MyApp\\MyLog.20230101.log` y `C:\\MyApp\\MyLog.20230102.log`.

**Nota**:
- El Agent requiere permisos de lectura y ejecución en un directorio para listar todos los archivos disponibles en él.
- Los valores de path y exclude_paths distinguen entre mayúsculas y minúsculas.
- A partir de la versión 7.76.0 del Agent, se admiten comodines recursivos (`**`) en `path` y `exclude_paths` cuando se establece `logs_config.enable_recursive_glob: true` en `datadog.yaml`. Esto está deshabilitado de forma predeterminada.

### Priorizar el seguimiento de las últimas líneas de archivos por fecha de modificación {#prioritize-tailed-files-by-modification-time}

Esta función requiere la versión 7.40.0 o superior del Agent.

El Agent limita la cantidad de archivos de los que puede realizar el seguimiento de las últimas líneas simultáneamente mediante el parámetro `logs_config.open_files_limit`. Si la cantidad de archivos que coinciden con sus fuentes de registro configuradas (como comodines) está dentro del límite, el Agent realiza el seguimiento de las últimas líneas de todos ellos. Si coinciden más archivos de los que permite el límite, el Agent prioriza ordenando los nombres de archivo en orden lexicográfico inverso, por lo que primero realiza el seguimiento de las últimas líneas de los archivos con marcas de tiempo más recientes o números más altos.

Si los nombres de archivo no siguen patrones secuenciales o con marcas de tiempo, es posible que el orden predeterminado no sea el ideal. Para priorizar por fecha de modificación, establezca `logs_config.file_wildcard_selection_mode` en `by_modification_time`. Con esta configuración, el Agent realiza primero el seguimiento de las últimas líneas de los archivos modificados más recientemente.

**Ejemplo**:
- `open_files_limit` = 500
- Su patrón de comodín coincide con 700 archivos.
- Con `by_name`: el Agent realiza el seguimiento de las últimas líneas de los 500 archivos cuyos nombres ocupan las posiciones más altas en orden lexicográfico inverso (por ejemplo, de app.log.700 a app.log.201).
- Con `by_modification_time`: el Agent realiza el seguimiento de las últimas líneas de los 500 archivos en los que se escribió más recientemente, independientemente de sus nombres.

```yaml
logs_enabled: true
logs_config:
 [...]
  open_files_limit: 500

  ## @param file_wildcard_selection_mode - string - optional - default: by_name
  ## The strategy used to prioritize wildcard matches if they exceed open_files_limit.
  ## Choices:
  ##   - by_name: files are sorted in reverse lexicographic order (default).
  ##   - by_modification_time: files are sorted by modification time, with the most recent first.
  ## WARNING: by_modification_time is less performant and increases disk I/O.
  file_wildcard_selection_mode: by_modification_time
```

Para restaurar el comportamiento predeterminado, elimine la entrada `logs_config.file_wildcard_selection_mode` o establézcala explícitamente en `by_name`.

## Codificaciones de archivos de registro {#log-file-encodings}

De forma predeterminada, el Datadog Agent asume que los registros utilizan codificación UTF-8. Si los registros de su aplicación utilizan una codificación diferente, especifique el parámetro `encoding` en la configuración de los registros.

La lista a continuación proporciona los valores de codificación admitidos. Si proporciona un valor no admitido, el Agent ignora el valor y lee el archivo como UTF-8.
 * `utf-16-le` - UTF-16 little-endian (Datadog Agent **v6.23/v7.23**)
 * `utf-16-be` - UTF-16 big-endian (Datadog Agent **v6.23/v7.23**)
 * `shift-jis` - Shift-JIS (Datadog Agent **v6.34/v7.34**)

<div class="alert alert-warning">Si cambia el <code>encoding</code> de un archivo del que el Agent <em>ya hace un seguimiento de las últimas líneas</em>, puede producir caracteres ilegibles (mojibake). El Agent reanuda la lectura desde el desplazamiento de bytes anterior, que puede no coincidir con los límites de los caracteres después de un cambio de codificación. Para solucionar esto, rote el archivo de registro, reemplácelo o reinicie el seguimiento de las últimas líneas desde el principio de un archivo que utilice la nueva codificación. Estas acciones ayudan a que el Agent comience con la codificación correcta.</div>

Ejemplo de configuración:

```yaml
logs:
  - type: file
    path: /test/log/hello-world.log
    tags: key:value
    service: utf-16-logs
    source: mysql
    encoding: utf-16-be
```

**Nota**: El parámetro `encoding` solo es aplicable cuando el parámetro `type` está configurado en `file`.

## Detectar la rotación de registros con huella digital de archivo {#detect-log-rotation-with-file-fingerprinting}

La huella digital de archivo requiere Agent v7.72.0 o posterior.

De forma predeterminada, el Agent utiliza metadatos de archivo para detectar que un archivo de registro fue rotado o truncado: el inodo del archivo (Linux y macOS) y su tamaño. En Windows y en sistemas de archivos de red como NFS, SMB/CIFS y Azure Files, estos metadatos pueden estar retrasados, obsoletos o reutilizados. Como resultado, el Agent puede omitir una rotación, detectar una rotación que no ocurrió o leer los mismos registros más de una vez, lo que provoca registros duplicados o faltantes.

Con la huella digital de archivo, el Agent identifica un archivo por su contenido. En cada escaneo de archivo, el Agent calcula una suma de verificación de las primeras líneas o bytes del archivo. Si la suma de verificación cambia, el Agent trata el archivo como rotado: termina de leer el archivo anterior y lee el nuevo archivo desde el principio.

La huella digital de archivo está deshabilitada de forma predeterminada. Habilítela si observa registros duplicados o faltantes cuando sus archivos de registro rotan, especialmente en Windows o en sistemas de archivos de red.

| Parámetro              | Descripción                                                        |
|------------------------|--------------------------------------------------------------------|
| `fingerprint_strategy` | La estrategia de huella digital: `line_checksum`, `byte_checksum` o `disabled`. El valor predeterminado es `disabled`. Datadog recomienda `line_checksum` para registros de texto delimitados por líneas. Use `byte_checksum` si los límites de línea no son confiables o si las primeras líneas pueden ser grandes. |
| `count`                | La cantidad de líneas (`line_checksum`) o bytes (`byte_checksum`) utilizados para calcular la huella digital. Debe ser mayor que `0`. En la configuración global, el valor predeterminado es `1` línea o `1024` bytes. |
| `count_to_skip`        | La cantidad de líneas o bytes que se omitirán antes de calcular la huella digital. El valor predeterminado es `0`. |
| `max_bytes`            | La cantidad máxima de bytes leídos para calcular una huella digital `line_checksum`. El valor predeterminado es `100000`. No utilizado por `byte_checksum`. |

### Habilitar la huella digital de archivos para todas las fuentes de archivos {#enable-file-fingerprinting-for-all-file-sources}

Puede habilitar la huella digital de archivos globalmente en el [archivo de configuración principal][5] del Agent o a través de una variable de entorno.

{{< tabs >}}
{{% tab "Archivos de configuración" %}}

En el archivo `datadog.yaml`:

```yaml
logs_config:
  fingerprint_config:
    fingerprint_strategy: line_checksum
    count: 1
```

{{% /tab %}}
{{% tab "Variable de entorno" %}}

Use las variables de entorno `DD_LOGS_CONFIG_FINGERPRINT_CONFIG_FINGERPRINT_STRATEGY` y `DD_LOGS_CONFIG_FINGERPRINT_CONFIG_COUNT` para configurar la huella digital de archivos, por ejemplo:

```shell
DD_LOGS_CONFIG_FINGERPRINT_CONFIG_FINGERPRINT_STRATEGY=line_checksum
DD_LOGS_CONFIG_FINGERPRINT_CONFIG_COUNT=1
```

{{% /tab %}}
{{% tab "Datadog Operator" %}}

Use el parámetro `spec.override.[key].env` en su manifiesto de Datadog Operator para establecer las variables de entorno `DD_LOGS_CONFIG_FINGERPRINT_CONFIG_FINGERPRINT_STRATEGY` y `DD_LOGS_CONFIG_FINGERPRINT_CONFIG_COUNT`, donde `[key]` es `nodeAgent`. Por ejemplo:

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  override:
    nodeAgent:
      env:
        - name: DD_LOGS_CONFIG_FINGERPRINT_CONFIG_FINGERPRINT_STRATEGY
          value: "line_checksum"
        - name: DD_LOGS_CONFIG_FINGERPRINT_CONFIG_COUNT
          value: "1"
```

{{% /tab %}}
{{% tab "Helm" %}}

Use el parámetro `datadog.env` en el chart de Helm para establecer las variables de entorno `DD_LOGS_CONFIG_FINGERPRINT_CONFIG_FINGERPRINT_STRATEGY` y `DD_LOGS_CONFIG_FINGERPRINT_CONFIG_COUNT`. Por ejemplo:

```yaml
datadog:
  env:
    - name: DD_LOGS_CONFIG_FINGERPRINT_CONFIG_FINGERPRINT_STRATEGY
      value: "line_checksum"
    - name: DD_LOGS_CONFIG_FINGERPRINT_CONFIG_COUNT
      value: "1"
```

{{% /tab %}}
{{< /tabs >}}

[Reinicie el Agent][9] para aplicar la configuración.

### Habilitar la huella digital de archivos para una sola fuente {#enable-file-fingerprinting-for-a-single-source}

Un `fingerprint_config` establecido en una fuente de registro reemplaza la configuración global para esa fuente. Por ejemplo, para habilitar la huella digital de archivos para una fuente:

{{< tabs >}}
{{% tab "Archivo de configuración" %}}

```yaml
logs:
  - type: file
    path: /var/log/myapp/*.log
    service: myapp
    source: myapp
    fingerprint_config:
      fingerprint_strategy: line_checksum
      count: 1
      max_bytes: 100000
```

{{% /tab %}}
{{% tab "Docker" %}}

En un entorno de Docker, use la etiqueta `com.datadoghq.ad.logs` en el contenedor que está enviando los registros para especificar el `fingerprint_config`. Por ejemplo:

```yaml
 labels:
    com.datadoghq.ad.logs: >-
      [{
        "source": "myapp",
        "service": "myapp",
        "fingerprint_config": {
          "fingerprint_strategy": "line_checksum",
          "count": 1,
          "max_bytes": 100000
        }
      }]
```

**Nota**: El valor de la etiqueta debe seguir la sintaxis JSON, lo que significa que no debe incluir comas finales ni comentarios.

{{% /tab %}}
{{% tab "Kubernetes" %}}

En un entorno de Kubernetes, utilice la anotación de pod `ad.datadoghq.com` en su pod para especificar el `fingerprint_config`. Por ejemplo:

```yaml
apiVersion: apps/v1
metadata:
  name: myapp
spec:
  selector:
    matchLabels:
      app: myapp
  template:
    metadata:
      annotations:
        ad.datadoghq.com/<CONTAINER_NAME>.logs: >-
          [{
            "source": "myapp",
            "service": "myapp",
            "fingerprint_config": {
              "fingerprint_strategy": "line_checksum",
              "count": 1,
              "max_bytes": 100000
            }
          }]
      labels:
        app: myapp
      name: myapp
    spec:
      containers:
        - name: '<CONTAINER_NAME>'
          image: myapp:latest
```

**Nota**: El valor de la anotación debe seguir la sintaxis JSON, lo que significa que no debe incluir comas finales ni comentarios.

{{% /tab %}}
{{< /tabs >}}

**Notas**:
- El `fingerprint_config` de una fuente no hereda valores de la configuración global. Establezca `count` y, para `line_checksum`, `max_bytes`. Si falta un valor requerido, el Agent no recopila registros de la fuente e informa `Invalid logs configuration` en el registro del Agent.
- Para deshabilitar la huella digital de archivos para una fuente cuando está habilitada globalmente, establezca `fingerprint_strategy: disabled` para esa fuente.

### Elija el contenido para calcular la huella digital {#choose-the-fingerprinted-content}

La huella digital debe permanecer igual mientras el Agent hace un seguimiento de las últimas líneas de un archivo y debe ser diferente entre archivos consecutivos. Si cada archivo comienza con el mismo encabezado, como un encabezado CSV o un banner, use `count_to_skip` para omitirlo. De lo contrario, el nuevo archivo tiene la misma huella digital que el archivo anterior y el Agent no detecta la rotación.

Por ejemplo, para omitir un encabezado de dos líneas y calcular la huella digital de la siguiente línea:

```yaml
fingerprint_config:
  fingerprint_strategy: line_checksum
  count: 1
  count_to_skip: 2
  max_bytes: 100000
```

<div class="alert alert-warning">El Agent no hace un seguimiento de las últimas líneas de un archivo hasta que contenga al menos <code>count_to_skip</code> + <code>count</code> líneas o bytes. Los archivos vacíos y los archivos más pequeños que este umbral no se recopilan hasta que crecen. Mantenga <code>count</code> y <code>count_to_skip</code> pequeños, o deshabilite la huella digital de archivos para fuentes cuyos archivos suelen ser más pequeños que el umbral.</div>

### Verificar la huella digital de archivos {#verify-file-fingerprinting}

Los detalles de la huella digital aparecen en la salida de estado del Agent en Agent v7.74.0 o posterior.

Ejecute el [subcomando de estado][6] del Agent. En la sección `Logs Agent`, cada archivo del que se hace un seguimiento de las últimas líneas muestra una entrada `Fingerprint Config` con el `Strategy`, `Count` y `CountToSkip` activos y, para `line_checksum`, `MaxBytes`. `Source: per-source` indica que se utiliza el `fingerprint_config` de la propia fuente.

A partir de Agent v7.84.0, el estado del Agent informa sobre los archivos que coinciden con una fuente de registros, pero de los que no se hace un seguimiento de las últimas líneas debido a su huella digital. Uno de los siguientes mensajes aparece debajo de esa fuente:

- `Not tailing <PATH>: too short to fingerprint (needs <N> lines)`: El archivo es más pequeño que el umbral de huella digital. El Agent lo recopila desde el principio una vez que crece. Si esto persiste, reduzca `count` o `count_to_skip`.
- `Not tailing <PATH>: its fingerprint could not be computed (<ERROR>)`: El Agent no puede leer el principio del archivo, por ejemplo, debido a un error de permisos o del sistema de archivos.

### Recopilar registros de montajes SMB/CIFS y Azure Files {#collect-logs-from-smbcifs-and-azure-files-mounts}

El perfil `unreliable_mount` requiere Agent v7.84.4 o posterior y está diseñado para Linux, donde lee las huellas digitales directamente desde el recurso compartido de archivos. En otras plataformas, todavía cambia los valores predeterminados de la huella digital y la transferencia de rotación, pero no omite la memoria caché. Para detectar la rotación por contenido en Windows o macOS, use `fingerprint_config` en su lugar.

En Linux, el cliente SMB/CIFS puede devolver contenido almacenado en caché para un archivo después de que el archivo se rotó en el recurso compartido de archivos. En estos montajes, la identificación de archivos mediante huellas digitales por sí sola puede leer el contenido del archivo anterior, pasar por alto la rotación y volver a enviar los mismos registros. Para archivos de registro en montajes SMB/CIFS, incluidos Azure Files, habilite el perfil `unreliable_mount`.

| Parámetro                | Descripción                                                        |
|--------------------------|--------------------------------------------------------------------|
| `enabled`                | Cuando `true`, aplica el perfil a todas las fuentes de registros basadas en archivos del Agent. El valor predeterminado es `false`. |
| `rotation_drain_timeout` | El número máximo de segundos que el Agent sigue leyendo un archivo rotado antes de cerrarlo. Se utiliza en lugar de `logs_config.close_timeout`. El valor predeterminado es `60`. |

{{< tabs >}}
{{% tab "Archivos de configuración" %}}

En el archivo `datadog.yaml`:

```yaml
logs_config:
  unreliable_mount:
    enabled: true
```

{{% /tab %}}
{{% tab "Variable de entorno" %}}

Utilice la variable de entorno `DD_LOGS_CONFIG_UNRELIABLE_MOUNT_ENABLED` para habilitar el perfil, por ejemplo:

```shell
DD_LOGS_CONFIG_UNRELIABLE_MOUNT_ENABLED=true
```

{{% /tab %}}
{{% tab "Datadog Operator" %}}

Utilice el parámetro `spec.override.[key].env` en su manifiesto de Datadog Operator para establecer la variable de entorno `DD_LOGS_CONFIG_UNRELIABLE_MOUNT_ENABLED`, donde `[key]` es `nodeAgent`. Por ejemplo:

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  override:
    nodeAgent:
      env:
        - name: DD_LOGS_CONFIG_UNRELIABLE_MOUNT_ENABLED
          value: "true"
```

{{% /tab %}}
{{% tab "Helm" %}}

Utilice el parámetro `datadog.env` en el chart de Helm para establecer la variable de entorno `DD_LOGS_CONFIG_UNRELIABLE_MOUNT_ENABLED`. Por ejemplo:

```yaml
datadog:
  env:
    - name: DD_LOGS_CONFIG_UNRELIABLE_MOUNT_ENABLED
      value: "true"
```

{{% /tab %}}
{{< /tabs >}}

[Reinicie el Agent][9] para aplicar la configuración.

Cuando el perfil está habilitado:
- En Linux, el Agent lee las huellas digitales directamente desde el recurso compartido de archivos, omitiendo la caché. La recopilación de registros sigue utilizando lecturas en caché. En otras plataformas, las lecturas de huellas digitales no cambian.
- Si `logs_config.fingerprint_config.fingerprint_strategy` no está establecido, el Agent utiliza `line_checksum` con un `count` de `1` y un `max_bytes` de `4096`. Si establece `fingerprint_strategy` explícitamente, incluso en `disabled`, el Agent mantiene su configuración.
- Después de una rotación, el Agent termina de leer el archivo rotado antes de abrir el nuevo archivo en la misma ruta. El archivo rotado se cierra después de 30 segundos sin datos nuevos o después de `rotation_drain_timeout`, lo que ocurra primero. El nuevo archivo se lee entonces desde el principio.

Para obtener los mejores resultados en montajes SMB/CIFS:
- Use un comodín en `path`, incluso para un solo archivo. Por ejemplo, use `/mnt/share/logs/*.log`, o `/mnt/share/logs/[a]pp.log` para coincidir solo con `app.log`. Evite patrones como `app.log*` que también coinciden con archivos rotados.
- Si su carga de trabajo lo permite, monte el recurso compartido de archivos con la opción `cache=none`. Las opciones de montaje se aplican solo a los nuevos montajes. En Kubernetes, agregue la opción a `mountOptions` de la StorageClass o del PersistentVolume y luego vuelva a crear los pods que usan el volumen.
- Asegúrese de que el usuario del Agent pueda leer los archivos de registro directamente.

**Notas**:
- Cada rotación interrumpe la recopilación del archivo nuevo durante al menos 30 segundos. Si el nuevo archivo se rota antes de que el Agent termine de leer el archivo anterior, el Agent nunca lee el nuevo archivo.
- Las lecturas de huellas digitales obtienen hasta `max_bytes` del recurso compartido de archivos en cada escaneo de archivo. Para reducir la E/S, aumente `logs_config.file_scan_period` (valor predeterminado: `1` segundo).
- Si una lectura de huella digital falla, el Agent no la reintenta a través de la caché. No se empieza a seguir un archivo nuevo hasta que una lectura se realiza correctamente, y el estado del Agent muestra `its fingerprint could not be computed`. Se sigue recopilando un archivo que ya se está siguiendo.
- Si se pierden registros después de una rotación, el registro del Agent contiene `bytes remaining unread for file`. Si el mensaje menciona el tiempo de espera de cierre de rotación, aumente `logs_config.unreliable_mount.rotation_drain_timeout`. Para obtener más información, consulte [Solucionar problemas de bytes de registro faltantes][10].

## Reglas de procesamiento globales {#global-processing-rules}

Para Datadog Agent v6.10+, las reglas de procesamiento `exclude_at_match`, `include_at_match` y `mask_sequences` se pueden definir globalmente en el [archivo de configuración principal][5] del Agent o a través de una variable de entorno. La regla `exclude_truncated` está disponible a partir del Agent v7.69.

{{< tabs >}}
{{% tab "Archivos de configuración" %}}

En el archivo `datadog.yaml`:

```yaml
logs_config:
  processing_rules:
    - type: exclude_at_match
      name: exclude_healthcheck
      pattern: healthcheck
    - type: mask_sequences
      name: mask_user_email
      pattern: \w+@datadoghq.com
      replace_placeholder: "MASKED_EMAIL"
```

{{% /tab %}}
{{% tab "Variable de entorno" %}}

Use la variable de entorno `DD_LOGS_CONFIG_PROCESSING_RULES` para configurar reglas de procesamiento globales, por ejemplo:

```shell
DD_LOGS_CONFIG_PROCESSING_RULES='[{"type": "mask_sequences", "name": "mask_user_email", "replace_placeholder": "MASKED_EMAIL", "pattern" : "\\w+@datadoghq.com"}]'
```

{{% /tab %}}
{{% tab "Datadog Operator" %}}

Use el parámetro `spec.override.[key].env` en su manifiesto de Datadog Operator para establecer la variable de entorno `DD_LOGS_CONFIG_PROCESSING_RULES` para configurar reglas de procesamiento globales, donde `[key]` es `nodeAgent`, `clusterAgent` o `clusterChecksRunner`. Por ejemplo:

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  override:
    nodeAgent:
      env:
        - name: DD_LOGS_CONFIG_PROCESSING_RULES
          value: '[{"type": "mask_sequences", "name": "mask_user_email", "replace_placeholder": "MASKED_EMAIL", "pattern" : "\\w+@datadoghq.com"}]'
```

{{% /tab %}}
{{% tab "Helm" %}}

Use el parámetro `datadog.env` en el chart de Helm para establecer la variable de entorno `DD_LOGS_CONFIG_PROCESSING_RULES` para configurar reglas de procesamiento globales. Por ejemplo:

```yaml
datadog:
  env:
    - name: DD_LOGS_CONFIG_PROCESSING_RULES
      value: '[{"type": "mask_sequences", "name": "mask_user_email", "replace_placeholder": "MASKED_EMAIL", "pattern" : "\\w+@datadoghq.com"}]'
```

{{% /tab %}}
{{< /tabs >}}
Todos los registros recopilados por el Datadog Agent se ven afectados por las reglas de procesamiento globales.

**Nota**: El Datadog Agent no inicia el recopilador de registros si hay un problema de formato en las reglas de procesamiento globales. Ejecute el [subcomando de estado][6] del Agent para solucionar cualquier problema.

## Preguntas frecuentes sobre la agregación de registros multilínea {#multi-line-log-aggregation-faq}

**1. ¿Cuándo debo usar reglas multilínea manuales frente a la detección multilínea automática?**

Si conoce el formato de sus registros, debe usar reglas multilínea manuales para un control preciso.
Si está enviando muchos registros multilínea y no está seguro de su formato o no tiene los medios para configurar todas las fuentes individualmente, debe usar la detección multilínea automática.

**2. ¿Qué sucede cuando un patrón multilínea no coincide con ningún registro?**

Todas las líneas de registro que no son JSON se procesan individualmente como entradas de registro separadas.
Todas las líneas de registro con formato JSON se tratan como una sola línea de registros, y solo el primer formato JSON válido entra en la ingesta; el resto se descarta.

**3. ¿Qué sucede cuando hay reglas globales y reglas específicas de integración?**
Las reglas específicas de integración anulan completamente las reglas globales para la integración en particular.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>
*Logging without Limits es una marca registrada de Datadog, Inc.

[1]: /es/agent/logs/
[2]: https://golang.org/pkg/regexp/syntax/
[3]: https://github.com/DataDog/datadog-agent/blob/a27c16c05da0cf7b09d5a5075ca568fdae1b4ee0/pkg/logs/internal/decoder/auto_multiline_handler.go#L187
[4]: /es/agent/faq/commonly-used-log-processing-rules
[5]: /es/agent/configuration/agent-configuration-files/#agent-main-configuration-file
[6]: /es/agent/configuration/agent-commands/#agent-information
[7]: /es/agent/logs/auto_multiline_detection
[8]: /es/agent/logs/auto_multiline_detection_legacy
[9]: /es/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[10]: /es/agent/troubleshooting/missing_log_bytes/