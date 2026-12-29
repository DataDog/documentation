---
description: Cree, lea y edite notebooks como documentos Markdown, o actualice secciones,
  tareas y widgets individuales.
title: Trabaje con notebooks a través de la API
---
{{< callout url="/help/" header="false" btn_hidden="true" >}}
La API de Notebooks v2 está en versión preliminar y está sujeta a cambios. Comuníquese con [el soporte de Datadog](/help/) para enviar comentarios.
{{< /callout >}}

Utilice la API de Notebooks v2 para crear y mantener notebooks desde scripts, integraciones y agentes. Lea y escriba un notebook completo como documento Markdown, realice ediciones precisas de texto o acceda a una sección, tarea o widget mediante su ID.

Las API v1 y v2 operan en los mismos notebooks. Los clientes v1 existentes pueden seguir utilizando la [API v1][1]. Para obtener esquemas de puntos de conexión, permisos y códigos de respuesta, consulte la [referencia de la API de Notebooks][1]. Para la sintaxis de contenido, consulte [Notebooks Flavored Markdown][2].

## Elija una representación {#choose-a-representation}

Utilice la misma URL de recurso con diferentes encabezados HTTP:

| Encabezado | Propósito |
| --- | --- |
| `Accept: text/markdown` | Lea un documento con un H1 inicial que contiene el título y frontmatter YAML para los demás metadatos. |
| `Accept: application/vnd.api+json` | Lea un recurso JSON:API con atributos, relaciones e ID. |
| `Content-Type: text/markdown` | Escriba un documento Markdown o un fragmento de contenido. |
| `Content-Type: application/json` | Escriba un recurso JSON o una solicitud de operación de contenido. |

Los formatos de solicitud y respuesta son independientes. Por ejemplo, envíe JSON y solicite una respuesta en Markdown. Las solicitudes de recursos también aceptan `application/vnd.api+json`; las operaciones de contenido JSON requieren específicamente `application/json`. Las respuestas JSON y todos los errores utilizan `application/vnd.api+json`, incluidos los errores para solicitudes de Markdown.

Sin `Accept`, las respuestas utilizan JSON:API de forma predeterminada. Un formato de respuesta no admitido devuelve `406`; un `Content-Type` de solicitud no admitido o ausente devuelve `415`.

## Cree y lea un notebook {#create-and-read-a-notebook}

Los ejemplos utilizan claves de API y de aplicación. Establezca `DD_API_KEY` y `DD_APP_KEY` en el entorno. La clave de aplicación necesita `notebooks_read` para lecturas y `notebooks_write` para escrituras, junto con acceso al notebook. Para otras opciones de autenticación, consulte [Autenticación][3].

Cree `notebook.md`:

```markdown
---
tags:
  - "service:checkout"
time:
  live_span: 1h
---

# Checkout latency investigation

## Findings

Latency increased after the deploy.

## Next steps

- [ ] Check database connection wait time
```

Envíe el documento a la API:

```shell
curl --request POST 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Content-Type: text/markdown' \
  --header 'Accept: application/vnd.api+json' \
  --data-binary @notebook.md
```

Una creación exitosa devuelve `201`, el notebook completo y un encabezado `Location`. Guarde `data.id` de la respuesta JSON. Reemplace `<NOTEBOOK_ID>` en los ejemplos subsiguientes con ese ID.

Lea el notebook como Markdown:

```shell
curl 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks/<NOTEBOOK_ID>' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Accept: text/markdown'
```

### Títulos y metadatos {#titles-and-metadata}

Una respuesta Markdown de documento completo comienza con frontmatter opcional, seguido de un H1 que contiene el título del notebook. JSON `attributes.markdown` incluye el mismo H1; `attributes.title` representa el mismo título almacenado. El título H1 no es una sección en el cuerpo del notebook.

Las escrituras de documento completo consumen el H1 inicial como título. Los encabezados subsiguientes permanecen en el cuerpo, incluso si repiten el título. Los fragmentos agregados y los reemplazos de sección conservan todos sus encabezados como contenido del cuerpo.

La creación requiere un título del H1, un `title` explícito en JSON o un `title` no vacío en el frontmatter cuando no hay un H1 inicial no vacío. Los H1 vacíos y los títulos vacíos en el frontmatter se consideran ausentes. Las actualizaciones sin un título proporcionado conservan el título existente. Un `title: ""` explícito en JSON lo borra intencionalmente.

Si una solicitud JSON proporciona tanto `title` como un título de documento, deben coincidir en la creación. En la actualización, si exactamente uno coincide con el título almacenado, el otro valor prevalece. Si ambos cambian a valores diferentes, la solicitud devuelve `422`. Esta comparación no proporciona protección contra escrituras obsoletas.

Use `PATCH /api/v2/notebooks/<NOTEBOOK_ID>` con JSON para actualizar metadatos sin reemplazar el contenido:

```json
{
  "data": {
    "type": "notebooks",
    "id": "<NOTEBOOK_ID>",
    "attributes": {
      "tags": ["service:checkout", "team:payments"]
    }
  }
}
```

Los atributos omitidos permanecen sin cambios. Un PATCH de Markdown de documento completo reemplaza el cuerpo y aplica los metadatos de frontmatter proporcionados. El frontmatter de solo lectura se ignora; los campos escribibles desconocidos se rechazan. En escrituras de recursos JSON, proporcione los metadatos como atributos. Los clientes que solo usan el cuerpo deben usar las operaciones de contenido a continuación.

## Elija una operación de contenido {#choose-a-content-operation}

Envíe los cambios del documento a `POST /api/v2/notebooks/<NOTEBOOK_ID>/content`:

| Operación | Úsela para | JSON `data` |
| --- | --- | --- |
| `append` | Agregue contenido al final del notebook o de una sección, después de sus descendientes. | `{"markdown":"More notes."}` |
| `replace` | Reemplace el documento completo o un subárbol de sección. | `{"markdown":"## Findings\n\nUpdated notes."}` |
| `edit` | Reemplace el texto existente exacto, opcionalmente dentro de una sección. | `{"old_text":"before","new_text":"after"}` |
| `remove` | Borre el cuerpo o elimine un subárbol de sección. | Omita `data`. |

Una solicitud JSON contiene una matriz `operations`. Proporcione una operación de agregar, reemplazar o eliminar, o un lote ordenado de 1 a 100 ediciones. Se rechazan los lotes mixtos y las operaciones múltiples que no sean de edición. Cada operación puede tener su propio contexto de sección.

Cada solicitud de contenido exitosa devuelve `200` y el notebook resultante completo, incluidas las solicitudes limitadas al contexto de una sección, las eliminaciones y las operaciones nulas. Utilice esa respuesta como resultado de la escritura. Las actualizaciones de tareas y widgets devuelven la tarea o el widget actualizado en su lugar.

El reemplazo y las ediciones de todo el documento incluyen el título H1, por lo que cambiarlo puede renombrar el notebook. Las operaciones de agregar y las limitadas al contexto de una sección conservan el título. Las operaciones de contenido dejan sin cambios los demás metadatos del notebook.

### Agregar contenido {#append-content}

```shell
curl --request POST 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks/<NOTEBOOK_ID>/content' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Content-Type: application/json' \
  --header 'Accept: text/markdown' \
  --data '{"operations":[{"op":"append","data":{"markdown":"## Update\n\nThe rollback reduced latency."}}]}'
```

Una sola operación también puede usar Markdown. Establezca un parámetro de consulta `op` explícito y envíe el fragmento como cuerpo:

```shell
curl --request POST 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks/<NOTEBOOK_ID>/content?op=append' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Content-Type: text/markdown' \
  --header 'Accept: text/markdown' \
  --data-binary @update.md
```

Para solicitudes JSON, coloque los campos de operación en el cuerpo. Para solicitudes de Markdown, colóquelos en la consulta. Combinar operaciones JSON con parámetros de consulta relacionados con la operación devuelve `400`, incluso cuando los valores coinciden. Codifique para URL los valores de la consulta y proporcione cada parámetro una sola vez.

### Realice ediciones exactas del texto {#make-exact-text-edits}

Use una edición al cambiar parte de un párrafo existente:

```json
{
  "operations": [
    {
      "op": "edit",
      "data": {
        "old_text": "Latency increased after the deploy.",
        "new_text": "Latency returned to normal after the rollback.",
        "expected_match_count": 1
      }
    }
  ]
}
```

La coincidencia es literal, distingue entre mayúsculas y minúsculas y no se superpone. No normaliza espacios en blanco ni Unicode, ni interpreta expresiones regulares. `old_text` no debe estar vacío. Un `new_text` vacío elimina las coincidencias. `expected_match_count` tiene como valor predeterminado `1` y debe ser un número entero positivo; cada coincidencia se reemplaza solo cuando el conteo es igual al valor esperado.

Para un lote, las ediciones posteriores ven los resultados de las ediciones anteriores. El lote es atómico: si alguna edición o validación final falla, no se guarda ninguno de los cambios. Los límites de tamaño del documento y de procesamiento pueden rechazar un lote con `413` incluso cuando tiene menos de 100 ediciones. Las solicitudes paralelas no proporcionan el orden ni la atomicidad de un solo lote.

Un `reasoning: {"explanation":"Correct the confirmed recovery time."}` opcional para toda la solicitud registra por qué cambió el contenido sin agregar esa explicación al documento. La explicación acepta Markdown y tiene un límite de 1.000 caracteres. Proporciónela junto con `operations`; las solicitudes de Markdown no incluyen razonamiento.

### Trabaje dentro de una sección {#work-within-a-section}

Lea `GET /api/v2/notebooks/<NOTEBOOK_ID>/sections` como JSON para descubrir los ID de las secciones. Obtenga `/sections/<SECTION_ID>` para leer una sección. Los ID identifican los nodos del documento y permanecen estables cuando cambia el texto del encabezado.

Para reemplazar una sección, utilice el ID devuelto:

```json
{
  "operations": [
    {
      "op": "replace",
      "scope": {"type": "notebook_sections", "id": "<SECTION_ID>"},
      "data": {"markdown": "## Findings\n\nThe rollback restored normal latency."}
    }
  ]
}
```

Un reemplazo de sección no vacío debe comenzar con un encabezado. Su primer encabezado mantiene el ID de la sección seleccionada. Un reemplazo vacío o que solo contenga espacios en blanco elimina la sección. Cambiar los niveles de encabezado puede reestructurar la jerarquía circundante, razón por la cual la respuesta contiene el notebook completo.

Utilice el mismo `scope` en una edición para restringir la coincidencia y los recuentos de coincidencias a esa sección. Un contexto no disponible devuelve un error; el servidor no amplía la solicitud a todo el documento. Para solicitudes de Markdown, proporcione tanto `scope[type]=notebook_sections` como `scope[id]=<SECTION_ID>` como parámetros de consulta codificados en URL.

Si se omite el contexto, se selecciona el documento completo. Un contexto `notebooks` explícito es equivalente cuando su ID coincide con la URL del notebook.

## Leer y actualizar tareas y widgets {#read-and-update-tasks-and-widgets}

Utilice recursos estructurados para el estado de las tareas y las definiciones de los widgets:

| Recurso | Leer | Actualizar |
| --- | --- | --- |
| Secciones | `GET /sections` o `/sections/<SECTION_ID>` | Utilice una operación de contenido limitada a un contexto. |
| Tareas | `GET /tasks` o `/tasks/<TASK_ID>` | `PATCH /tasks/<TASK_ID>` con `text`, `checked` o ambos. |
| Widgets | `GET /widgets` o `/widgets/<WIDGET_ID>` | `PATCH /widgets/<WIDGET_ID>` con `definition`, `graph_size`, `time` o `split_by`. |

Las rutas son relativas a `/api/v2/notebooks/<NOTEBOOK_ID>`. Las solicitudes PATCH de recursos utilizan un objeto JSON:API `data` con el ID coincidente, el tipo de recurso (`notebook_tasks` o `notebook_widgets`) y `attributes`.

Las definiciones de widget utilizan los [esquemas de widgets del panel][4]. Un `definition` suministrado reemplaza toda la definición; conserve los campos que deban permanecer. Los títulos de los widgets pertenecen a `definition.title`. Utilice el punto de conexión del widget estructurado para cambiar un gráfico en lugar de editar su bloque de Markdown serializado.

Agregue `?include=sections,tasks,widgets` a una solicitud GET de un notebook JSON para recuperar recursos relacionados en una sola respuesta. El Markdown de sección es opcional a través de `fields[notebook_sections]`; consulte la referencia de la API para la selección de campos. Las respuestas en Markdown ignoran `include`. El Markdown de lista de secciones y el de lista de tareas son informes, en lugar de formatos de mutación de ida y vuelta. Los recursos de widget independientes utilizan JSON.

## Maneje conflictos y escrituras inciertas {#handle-conflicts-and-uncertain-writes}

Las ediciones protegidas comparan el contenido exacto con el último documento guardado. Una discrepancia en el recuento de coincidencias, una sección faltante o un cambio de persistencia conflictivo pueden devolver `409`. Lea el estado más reciente, inspeccione el `code` y `source` del error, y ajuste la edición prevista antes de volver a intentarlo. Utilice una cadena exacta más larga o un contexto de sección para resolver coincidencias ambiguas.

No existe garantía de idempotencia de la solicitud. Una respuesta perdida puede seguir a una escritura exitosa. Lea y concilie el notebook antes de repetir una mutación: los reintentos a ciegas pueden crear notebooks duplicados, texto agregado duplicado o aplicar una edición dos veces. Las protecciones de coincidencia exacta por sí solas no hacen que todas las ediciones sean seguras de repetir.

Las escrituras validan los widgets estrictamente de forma predeterminada. Cuando está disponible para quien realiza la llamada, `Prefer: handling=lenient` permite que los widgets no válidos recuperables permanezcan como marcadores de posición. `Preference-Applied: handling=lenient` confirma que se respetó la preferencia. Inspeccione el JSON `meta.warnings` o el frontmatter de Markdown `warnings`, repare la definición del widget preservado y lea de nuevo para confirmar que las advertencias desaparecen. Las advertencias también pueden describir widgets no válidos guardados anteriormente.

[1]: /es/api/latest/notebooks/
[2]: /es/notebooks/notebooks_flavored_markdown/
[3]: /es/api/latest/authentication/
[4]: /es/dashboards/widgets/