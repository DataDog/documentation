---
aliases:
- /es/cloudprem/configure/retention/
- /es/cloudprem/configure/indexes/
description: Aprenda a configurar múltiples índices con filtros personalizados y políticas
  de retención para su clúster de BYOC for Logs.
further_reading:
- link: /byoc-logs/configure/pipelines/
  tag: Documentación
  text: Configurar Pipelines de procesamiento
- link: /byoc-logs/operate/search_logs/
  tag: Documentación
  text: Buscar registros
title: Índices
---
De forma predeterminada, un clúster de BYOC (Bring Your Own Cloud) for Logs almacena todos los registros en un único índice con una única política de retención. Con múltiples índices, puede segmentar los registros definiendo consultas de filtro y asignando un periodo de retención diferente a cada índice. Por ejemplo, puede conservar los registros de auditoría durante 1 año mientras mantiene los registros de depuración durante solo 3 días.

Para ver y administrar sus índices de BYOC, vaya a la [página de BYOC for Logs][1] en Datadog. Seleccione un clúster y haga clic en {{< ui >}}View Indexes{{< /ui >}} para acceder a la configuración del índice.

{{< img src="cloudprem/indexes/indexes_configuration.png" alt="Página de configuración de índices de BYOC que muestra tres índices con filtros y periodos de retención" style="width:80%;">}}

## Filtros de índices {#indexes-filters}

Cuando se ingiere un registro, BYOC evalúa el filtro de cada índice de arriba abajo y dirige el registro al **primer índice que coincida**. Esto significa que el orden de los índices es importante:

- Coloque los índices con filtros más específicos por encima de los índices con filtros más generales. Por ejemplo, `source:security env:production` debería aparecer por encima de `source:security`.
- Un índice que abarca todos los casos con un filtro `*` al final garantiza que no se descarte ningún registro.
- Un registro coincide como máximo con un índice.

Puede reordenar los índices en cualquier momento arrastrando las filas o utilizando la acción {{< ui >}}Move to{{< /ui >}}.

## Retención por índice {#retention-per-index}

Cada índice tiene su propio periodo de retención, el cual determina cuánto tiempo se almacenan los registros antes de su eliminación automática.

<div class="alert alert-info">Si está actualizando desde una versión anterior de BYOC, la retención del índice configurada a través de la interfaz de usuario de Datadog tiene prioridad sobre la retención global establecida en los valores del Helm chart.</div>

## Búsqueda en varios índices {#searching-across-indexes}

Para consultar los registros almacenados en BYOC, seleccione uno o más índices de BYOC en el [Log Explorer][2]. Puede seleccionar un índice específico para limitar su búsqueda, o seleccionar todos los índices en un clúster para buscar en ellos. Desde la página de configuración del índice, use {{< ui >}}View in Log Explorer{{< /ui >}} para abrir una vista filtrada para un índice determinado.

Para obtener más información, consulte [Buscar en BYOC for Logs][3].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/byoc-logs
[2]: /es/logs/explorer/
[3]: /es/byoc-logs/operate/search_logs