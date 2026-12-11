---
description: Reduzca el volumen de métricas personalizadas filtrando etiquetas y reagregando
  métricas personalizadas en el Datadog Agent antes de la ingesta.
further_reading:
- link: /metrics/custom_metrics/
  tag: Documentación
  text: Más información sobre Custom Metrics
- link: /metrics/guide/agent-filtering-for-custom-metrics/
  tag: Documentación
  text: Filtrado del Agent para Custom Metrics
- link: /metrics/guide/tag-indexing-rules/
  tag: Documentación
  text: Tag Indexing Rules
- link: /metrics/metrics-without-limits/
  tag: Documentación
  text: Metrics without Limits™
- link: /remote_configuration/
  tag: Documentación
  text: Remote Configuration
title: Agregación de etiquetas del lado del Agent
---
{{< callout url="#" header="false" btn_hidden="true" >}}
La agregación de etiquetas del lado del Agent está en Preview.
Para solicitar acceso, comuníquese con <a href="https://www.datadoghq.com/support/">Datadog Support</a> o con su Gerente de éxito del cliente.
{{< /callout >}}

## Descripción general {#overview}

La agregación de etiquetas del lado del Agent le permite reducir el volumen de métricas personalizadas. Filtra las etiquetas no deseadas y reagrega las métricas personalizadas seleccionadas en el Datadog Agent antes de que esas métricas se envíen a Datadog.

## Requisitos previos {#prerequisites}

La creación y la actualización de reglas de agregación de etiquetas del lado del Agent requieren el permiso de RBAC [`metric_tags_write`][3]. Todos los usuarios pueden ver las reglas de agregación de etiquetas existentes.

Antes de crear reglas de agregación de etiquetas del lado del Agent, complete los pasos descritos en las siguientes secciones:

1. [Habilite Remote Configuration](#enable-remote-configuration) en las claves de API que utilizan sus Agents.
2. [Habilite el Agent Data Plane](#enable-the-agent-data-plane).

La agregación de etiquetas del lado del Agent es compatible con la versión 7.80.0 del Agent y posteriores. Datadog recomienda la versión 7.81.0 o posterior, que ofrece una amplia compatibilidad del Agent Data Plane con las opciones de configuración preexistentes del Agent. En Windows y macOS, utilice la versión 7.85.0 del Agent o posterior.

### Habilite Remote Configuration {#enable-remote-configuration}

Remote Configuration debe estar habilitada para su organización y para las claves de API que utilizan sus Agents. Para obtener más información sobre el modelo de seguridad de Remote Configuration, consulte el [documento técnico de seguridad de Remote Configuration][4].

Hay instrucciones detalladas disponibles en la [documentación de Remote Configuration][5]. Los pasos se resumen a continuación:

1. Con el permiso [`org_management`][6], habilite Remote Configuration para su organización.
2. Con el permiso [`api_keys_write`][7], habilite la capacidad de Remote Configuration en las claves de API que utilizan sus Agents.
3. Reinicie sus Agents después de habilitar Remote Configuration en las claves de API. El cambio de capacidad de la clave de API solo surte efecto después de que los Agents se reinician.

### Habilite el Agent Data Plane {#enable-the-agent-data-plane}

Actualice sus Agents a la versión 7.80.0 o posterior (se recomienda 7.81.0 o posterior, 7.85.0 o posterior en Windows y macOS) y habilite el Agent Data Plane. La agregación de etiquetas del lado del Agent requiere el [Agent Data Plane][11], una canalización de datos de alto rendimiento que reduce el uso combinado de recursos de los procesos y contenedores del Agent.

Cuando el Agent Data Plane está habilitado:

- En entornos de Kubernetes, se ejecuta un nuevo contenedor `agent-data-plane`.
- En entornos de Linux, se ejecutan un nuevo servicio y un nuevo proceso `agent-data-plane` de systemd.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Con la versión 1.27.0 o posterior del Operator, agregue lo siguiente a su CRD `DatadogAgent`:

{{< code-block lang="yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    dataPlane:
      enabled: true # enable the Agent Data Plane feature
  override:
    nodeAgent:
      image:
        tag: "7.81.0" # use 7.81.0 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

Con la versión 3.202.5 o posterior del chart de Helm, agregue lo siguiente a su `values.yaml`:

{{< code-block lang="yaml" >}}
datadog:
  dataPlane:
    enabled: true
  dogstatsd:
    enabled: true # enable the Agent Data Plane feature
agents:
  image:
    tag: "7.81.0" # use 7.81.0 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "Servidor (Linux, Windows, macOS)" %}}

Con la versión 7.80.0 o posterior del Agent en Linux (se recomienda 7.81.0 o posterior), o 7.85.0 o posterior en Windows y macOS, agregue lo siguiente a su `datadog.yaml`:

{{< code-block lang="yaml" >}}
data_plane:
  enabled: true
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## Cómo funciona {#how-it-works}

El Agent realiza la agregación de etiquetas de forma local, pero las reglas se administran de forma centralizada en la interfaz de usuario de Datadog. Esto brinda a los equipos un lugar único para configurar, ver y actualizar el comportamiento de agregación de etiquetas, mientras que los Agents elegibles aplican esas reglas antes de la ingesta.

Para cada métrica personalizada configurada para la agregación de etiquetas del lado del Agent, las etiquetas que se conservan o eliminan están determinadas por la configuración de etiquetas de esa métrica. Esta configuración se determina a partir de las [reglas de Tag Indexing][1] y de cualquier anulación de etiquetas por métrica de [Metrics without Limits™][2].

## Cómo se aplican las reglas {#how-rules-are-applied}

Las reglas de agregación de etiquetas del lado del Agent solo se aplican en los Agents que cumplen con todos los siguientes requisitos:

- Versión 7.80.0 o posterior del Agent (7.85.0 o posterior en Windows y macOS)
- Remote Configuration habilitada
- Agent Data Plane habilitado

Los Agents anteriores a la versión 7.80.0, los Agents de Windows y macOS anteriores a la versión 7.85.0, los Agents sin Remote Configuration habilitada y los Agents sin Agent Data Plane habilitado no aplican las reglas de agregación de etiquetas del lado del Agent.

Las actualizaciones de reglas generalmente se implementan en los Agents elegibles en aproximadamente 1 minuto y pueden tardar hasta 2 minutos.

Cuando la configuración de etiquetas de una métrica personalizada cambia mediante las reglas de Tag Indexing o las anulaciones de etiquetas por métrica, se actualizan automáticamente las reglas de agregación de etiquetas del lado del Agent que incluyen esa métrica personalizada. Estas actualizaciones pueden tardar hasta 30 minutos.

## Cómo se manejan las etiquetas {#how-tags-are-handled}

La agregación de etiquetas del lado del Agent puede filtrar etiquetas antes de que las métricas se envíen a Datadog. Sin embargo, no puede eliminar la etiqueta `host` ni las etiquetas a nivel de servidor.

Cuando se eliminan las etiquetas, el Agent vuelve a agregar los puntos de métrica coincidentes antes de la ingesta. Esto puede reducir el volumen de métricas personalizadas ingeridas al disminuir la cantidad de combinaciones de etiquetas únicas enviadas a Datadog.

### Comportamiento de recuento y tasa de DogStatsD {#dogstatsd-count-and-rate-behavior}

Cuando una métrica de recuento o tasa de DogStatsD está configurada para la agregación de etiquetas del lado del Agent, las consultas que utilizan agregaciones distintas a `sum by` pueden devolver resultados diferentes.

Esto se debe a que el Agent vuelve a agregar los puntos de métrica después de eliminar las etiquetas, utilizando un `sum` para las métricas de recuento y tasa. Las consultas que dependen de agregaciones distintas a `sum by` (como `avg by`) pueden dejar de comportarse de la misma manera con la agregación de etiquetas del lado del Agent. Para obtener más detalles sobre este comportamiento, consulte el [ejemplo](#example-query-impact-on-count-and-rate-metrics) a continuación.

## Crear reglas de agregación de etiquetas del lado del Agent {#create-agent-side-tag-aggregation-rules}

Una vez que Remote Configuration y el Agent Data Plane estén habilitados, puede configurar la agregación de etiquetas del lado del Agent desde la interfaz de usuario de Datadog.

Para crear una regla:

1. Vaya a [Metrics Catalog][8].
2. Seleccione una o más métricas personalizadas para la agregación de etiquetas del lado del Agent.

Sus reglas de agregación de etiquetas se muestran en la página [Metric Settings][10], donde también puede crearlas y editarlas directamente.

## Limitaciones de la versión preliminar {#preview-limitations}

La versión preliminar inicial tiene las siguientes limitaciones:

- Se pueden configurar hasta 500 nombres de métricas para la agregación de etiquetas del lado del Agent.
- Solo se admiten métricas de distribución de DogStatsD y métricas de recuento y tasa de DogStatsD.
- No se admite la gestión de reglas de agregación de etiquetas del lado del Agent a través de la API.

Cuando se configuran las reglas de agregación de etiquetas del lado del Agent, el uso de recursos de Agent Data Plane puede aumentar hasta un 10 % en CPU y hasta un 25 % en el tamaño del conjunto residente (RSS). Estos límites tienen como objetivo minimizar el impacto en el uso de recursos del Agent durante Preview.

## Ejemplo: impacto de la consulta en las métricas de recuento y tasa {#example-query-impact-on-count-and-rate-metrics}

### Ejemplo de configuración {#example-setup}

Se emiten dos métricas de recuento y tasa con los mismos valores y etiquetas (un incremento de `1` emitido cada 10 segundos, una vez con `org:1` y otra con `org:2`):

- Ambas están configuradas con la misma regla de Tag Indexing o Metrics without Limits™, que excluye la clave de etiqueta `org`.
- Una está configurada para la agregación de etiquetas; la otra no.

### Resultados de la consulta {#query-results}

La siguiente tabla compara cómo el Agent maneja las dos métricas de conteo y tasa cuando la agregación de etiquetas está deshabilitada y habilitada:

|                                          | Agregación de etiquetas deshabilitada                                   | Agregación de etiquetas habilitada     |
|------------------------------------------|------------------------------------------------------------|-----------------------------|
| `org` etiqueta                                | Conservada por el Agent                                          | Descartada por el Agent        |
| Puntos enviados a Datadog (cada 10 segundos)  | 2 (valor `1` con `org:1` y valor `1` con `org:2`)      | 1 (valor `2`, sin etiqueta `org`) |
| `sum by {*}` resultado                      | `2`                                                        | `2`                         |
| `avg by {*}` resultado                      | `1`                                                        | `2`                         |

Con la agregación de etiquetas deshabilitada, el Agent conserva la etiqueta `org` y envía dos puntos. Tag Indexing y Metrics without Limits™ preservan el resultado de `avg by`, incluso cuando se elimina la etiqueta `org` de la indexación.

Con la agregación de etiquetas habilitada, el Agent elimina la etiqueta `org` y vuelve a agregar los dos puntos en uno usando un `sum`. Esto reduce la cardinalidad y el volumen ingeridos, pero cambia el resultado de `avg by`.

La agregación `sum` realizada por el Agent preserva los resultados para las consultas que usan `sum by`, que son las consultas más comunes y útiles sobre métricas de conteo y tasa. No preserva los resultados para las consultas que usan `avg by` u otras agregaciones, como `min by` y `max by`.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/metrics/guide/tag-indexing-rules/
[2]: /es/metrics/metrics-without-limits/
[3]: /es/account_management/rbac/permissions/#metrics
[4]: https://trust.datadoghq.com/?itemUid=dd962673-065c-4c86-83e6-21dcdbe26435&source=search
[5]: /es/remote_configuration/#enable-remote-configuration
[6]: /es/account_management/rbac/permissions/#access-management
[7]: /es/account_management/rbac/permissions/#api-and-application-keys
[8]: https://app.datadoghq.com/metric/catalog
[10]: https://app.datadoghq.com/metric/settings
[11]: /es/agent/configuration/agent-data-plane/