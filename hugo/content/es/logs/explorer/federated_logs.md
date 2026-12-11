---
description: Busque registros almacenados en su propia plataforma de datos desde Log
  Explorer, sin ingerirlos en Datadog.
further_reading:
- link: /logs/log_configuration/external_sources/
  tag: Documentación
  text: Conecte una fuente externa
- link: /logs/explorer/archive_search/
  tag: Documentación
  text: Busque registros en sus archivos con Archive Search
title: Federated Logs
---
{{< callout url="https://www.datadoghq.com/product-preview/federated-search/" btn_hidden="false" header="¡Únase a la vista previa!" >}}
Federated Logs está en vista previa. Utilice este formulario para enviar su solicitud hoy mismo.
{{< /callout >}}

## Descripción general {#overview}

Federated Logs le permite buscar registros almacenados en su propia plataforma de datos, como Databricks, desde [Log Explorer][1], sin ingerirlos en Datadog. Datadog traduce su consulta de Log Explorer al lenguaje de consulta de la fuente y la ejecuta en su tabla. Los datos permanecen en su plataforma de datos.

Utilice Federated Logs para investigar registros que mantiene en su plataforma de datos, como los registros conservados para fines de cumplimiento o análisis.

Con una fuente externa, usted puede:

- Buscar y filtrar registros con la [sintaxis de búsqueda de Log Explorer][2].
- Ver resultados en la vista de lista y en un histograma de línea de tiempo agrupado por estado.
- Abrir un registro en el panel lateral y compartir un enlace al mismo.
- Agregar o eliminar columnas y exportar resultados a CSV.

## Requisitos previos {#prerequisites}

- Acceso a la vista previa de Federated Logs. Para solicitar acceso, complete el [formulario de vista previa][3].
- Al menos una fuente externa. Consulte [Fuentes externas][4].
- El permiso Logs Federated Query Read (`logs_federated_query_read`), que le permite buscar fuentes externas en Log Explorer. Para obtener más información, consulte [Access Control basado en roles][5].

## Buscar registros federados {#search-federated-logs}

1. Vaya a [Log Explorer][1].
2. Haga clic en el menú desplegable de fuente de datos junto a la barra de búsqueda, que está configurado en {{< ui >}}Indexes{{< /ui >}} de forma predeterminada.
3. En {{< ui >}}External Sources{{< /ui >}}, seleccione su tipo de fuente y, a continuación, seleccione una fuente externa.
4. Seleccione un intervalo de tiempo e ingrese una consulta, como `service:web status:error`.

## Sintaxis de búsqueda {#search-syntax}

Federated Logs utiliza la [sintaxis de búsqueda de Log Explorer][2]. Cada término en su consulta busca en una columna de su tabla:

`service:web`
: Busca en la columna asignada al campo de Datadog en la [asignación de esquema][6]. Se aplica a `host`, `service`, `source`, `status`, `message` y `_id`.

`@http_status_code:500`
: Busca en la columna de nivel superior con ese nombre. La columna no necesita estar asignada.

`env:prod`
: Busca el valor `env:prod` en su columna de etiquetas, que es la columna que seleccionó para el campo Tags en la asignación de esquema. Si no asignó el campo Tags, Datadog busca en una columna llamada `tags`. Si la tabla no tiene una columna `tags`, la consulta devuelve un error.

Para buscar en una columna de su tabla, anteponga `@` a su nombre. Un término `key:value` sin `@` busca en su columna de etiquetas.

## Limitaciones {#limitations}

- La búsqueda de texto completo, las consultas CIDR y los filtros en campos JSON o STRUCT anidados no son compatibles.
- Los comodines y rangos en etiquetas no son compatibles.
- Las columnas que no están asignadas a un campo de Datadog no se muestran como atributos en el panel lateral.
- Las vistas de análisis, como la agrupación y las series temporales, no están disponibles.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs
[2]: /es/logs/explorer/search_syntax/
[3]: https://www.datadoghq.com/product-preview/federated-search/
[4]: /es/logs/log_configuration/external_sources/
[5]: /es/account_management/rbac/
[6]: /es/logs/log_configuration/external_sources/#schema-mapping