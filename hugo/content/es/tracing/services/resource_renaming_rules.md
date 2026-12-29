---
description: Reescriba los nombres de recursos de APM en Datadog con expresiones regulares
  para consolidar recursos de alta cardinalidad, sin cambiar la configuración del
  tracer o del Agent.
further_reading:
- link: /tracing/services/service_remapping_rules/
  tag: Documentación
  text: Reglas de Service Remapping
- link: /tracing/troubleshooting/quantization/
  tag: Documentación
  text: Cuantización de datos de APM
title: Reglas de cambio de nombre de recursos
---
{{< callout url="https://www.datadoghq.com/product-preview/resource-renaming-rules/" header="¡Únase a la vista previa!" >}}
Las reglas de cambio de nombre de recursos están en vista previa. Para solicitar acceso, complete este formulario.
{{< /callout >}}

## Descripción general {#overview}

Consolide recursos que difieren solo por un ID sin cambiar la configuración del tracer, actualizar la configuración del Agent o volver a implementar código. Las reglas de cambio de nombre de recursos utilizan una expresión regular y un reemplazo para reescribir el `resource_name` de los datos de APM en Datadog, a medida que se reciben los datos (en la ingesta). Por ejemplo, una regla puede reescribir `GET /users/39874984` y `GET /users/4987398` en un solo recurso `GET /users/{user_id}`, de modo que la página de servicio, las métricas de traza y los monitores realicen el seguimiento del punto de conexión en lugar de cada ID.

<div class="alert alert-info">Cada organización puede contener hasta 1.000 reglas de cambio de nombre de recursos.</div>

## Requisitos previos {#prerequisites}

Debe tener el permiso **APM Service Remapping Write** (`apm_service_renaming_write`) para crear, editar, habilitar, deshabilitar y eliminar reglas de cambio de nombre de recursos. Consulte [Permisos][1] para obtener detalles sobre el control de acceso basado en roles de Datadog.

No hay requisitos de versión del tracer o del Agent.

## Crear una regla de cambio de nombre de recurso {#create-a-resource-renaming-rule}

### Paso 1: Seleccione el servicio al que se aplicará la regla {#step-1-select-the-service-to-target}

1. En Datadog, navegue a {{< ui >}}APM{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Resource Rules{{< /ui >}}][2] y haga clic en {{< ui >}}Add rule{{< /ui >}}.
1. En {{< ui >}}Target an attribute and a service{{< /ui >}}, seleccione el servicio al que se aplicará la regla o deje el campo {{< ui >}}Service{{< /ui >}} vacío para aplicarla a todos los servicios. El campo {{< ui >}}Attribute{{< /ui >}} está configurado en `resource_name`.
   - Seleccione el nombre del servicio tal como lo envía el tracer, no un nombre establecido por una [regla de remapeo de servicio][3].
   - Limite las reglas a un solo servicio a menos que el patrón se aplique a todos sus servicios.

### Paso 2: Defina la transformación {#step-2-define-the-transformation}

1. En el campo {{< ui >}}Pattern{{< /ui >}}, ingrese una expresión regular que coincida con los nombres de recursos que desea reescribir. Por ejemplo, `(\w+) /api/v1/users/[0-9a-fA-F-]{36}/orders/\d+`.
   - El patrón debe coincidir con el nombre completo del recurso. Por ejemplo, `/users/\d+` no coincide con `GET /users/123`. Use `.*` o grupos de captura para cubrir las partes del nombre del recurso que desea conservar.
   - Los patrones usan [sintaxis RE2][4]. No se admiten las aserciones de búsqueda hacia adelante o hacia atrás ni las retroreferencias.
   - Escriba el patrón para que coincida con el nombre del recurso tal como aparece en Datadog, después de la [cuantización][5]. Por ejemplo, Datadog reemplaza los GUID con `{guid}` y los ID numéricos de seis o más dígitos con `{num}` antes de que se ejecuten las reglas.
   - Active {{< ui >}}See examples{{< /ui >}} para ver patrones de muestra.
1. En el campo {{< ui >}}Replacement{{< /ui >}}, ingrese el nuevo nombre del recurso. Por ejemplo, `$1 /api/v1/users/{user_id}/orders/{order_id}`.
   - Haga referencia a los grupos de captura con `$1` hasta `$9`, o con `${name}` para grupos con nombre. Para colocar un dígito directamente después de una referencia de grupo, use llaves, por ejemplo `${1}2`.
   - Todo el resto del texto es literal. Los marcadores de posición como `{user_id}` no tienen un significado especial.
1. Revise la vista previa. A medida que escribe, la vista previa muestra los valores actuales y nuevos de los nombres de recursos muestreados a partir de los tramos y las métricas recibidos en los últimos 15 minutos. Seleccione {{< ui >}}Matches only{{< /ui >}} para mostrar solo los valores que captura el patrón. Confirme que los valores coincidentes se consoliden en los recursos esperados y que la regla no combine puntos de conexión distintos.

**Nota**: Solo se aplica una regla a cada nombre de recurso y las reglas no se encadenan. Si un nombre de recurso contiene varios ID, como un ID de usuario y un ID de pedido, use una sola regla que los maneje todos.

### Paso 3: Revise el impacto y guarde {#step-3-review-the-impact-and-save}

1. Revise los monitores enumerados en {{< ui >}}Review the impact{{< /ui >}}. Estos son monitores de APM y monitores de métricas `trace.*` que filtran o agrupan por `resource_name`, y _podrían_ verse afectados por la regla. Actualice cualquier monitor que haga referencia a un nombre de recurso que la regla reescribe.
1. Haga clic en {{< ui >}}Enable{{< /ui >}} para guardar la regla y aplicarla a los datos nuevos, o haga clic en {{< ui >}}Save as draft{{< /ui >}} para guardar la regla sin aplicarla. Después de habilitar una regla, _puede tardar unos minutos en surtir efecto_.
1. Después de que la regla surta efecto, confirme que funciona. En el Trace Explorer, busque `service:<SERVICE_NAME> @renaming_rules.resource_name.original:*` y verifique que los tramos coincidentes muestren el nuevo nombre de recurso.

## Comportamiento de las reglas de cambio de nombre de recursos {#resource-renaming-rules-behavior}

Las reglas de cambio de nombre de recursos funcionan reescribiendo el `resource_name` de los datos de APM en la ingesta. La creación de una regla no cambia ninguna configuración del tracer o de Agent.

Las reglas de cambio de nombre de recursos se aplican a los tramos de APM, incluidos los tramos indexados y las métricas basadas en tramos, y a las métricas de traza (`trace.*`).

- **Datos históricos:** Los cambios realizados por las reglas de cambio de nombre de recursos afectan solo a los datos ingeridos mientras una regla está habilitada, y los datos pasados no se actualizan retroactivamente. Deshabilitar o eliminar una regla impide que se aplique a datos nuevos, pero no restaura los nombres de recursos en los datos ingeridos previamente.
- **Nombre de recurso original:** Los tramos reescritos mantienen el nombre de recurso original en el atributo `renaming_rules.resource_name.original` y el ID de la regla coincidente en el atributo `renaming_rules.resource_name.rule`. Las métricas de traza no mantienen el nombre de recurso original. Debido a que el nombre de recurso original tiene una alta cardinalidad, evite usarlo en métricas basadas en tramos o agrupaciones de monitores.
- **Orden de las reglas:** Las reglas cuyo contexto se limita a un servicio se aplican antes que las reglas que se aplican a todos los servicios. Dentro del mismo contexto, las reglas no tienen un orden definido. Solo una regla reescribe cada nombre de recurso, así que asegúrese de que las reglas en el mismo contexto no se superpongan.
- **Coincidencia de servicio:** El servicio de una regla debe coincidir exactamente con el `base_service` del tramo, o con el `service` del tramo si no hay `base_service`. Las reglas de cambio de nombre de recursos se aplican antes de las [reglas de remapeo de servicio][3].
- **Expresiones regulares:** Los patrones deben coincidir con todo el nombre del recurso y se aplican después de la cuantización y la ofuscación integradas de Datadog. Los patrones y los reemplazos pueden contener hasta 5.000 caracteres cada uno.
- **Datos descartados:** Las reglas de cambio de nombre de recursos no descartan ni muestrean datos. Si una regla no se puede aplicar, el nombre del recurso no cambia.
- **Límites de recursos:** Si un servicio ha alcanzado su límite de recursos, un nuevo nombre de recurso puede tardar hasta unos 40 minutos en aparecer después de habilitar una regla.
- **Dashboards y monitores:** Las consultas existentes que hacen referencia a nombres de recursos antiguos no se actualizan automáticamente. Revise y actualice manualmente los monitores, paneles, SLOs, filtros de retención y métricas basadas en tramos.
- **Cuantización del lado del Agent:** Las reglas de cambio de nombre de recursos son una alternativa a [reemplazar etiquetas con `DD_APM_REPLACE_TAGS`][5] en el Agent. Las reglas de cambio de nombre de recursos se aplican a todos los hosts a la vez, sin necesidad de cambiar la configuración del Agent ni volver a implementar.

[1]: /es/account_management/rbac/permissions/
[2]: https://app.datadoghq.com/apm/settings/renaming-rules
[3]: /es/tracing/services/service_remapping_rules/
[4]: https://github.com/google/re2/wiki/Syntax
[5]: /es/tracing/troubleshooting/quantization/

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}