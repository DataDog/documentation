---
description: Escriba y conserve el contenido del notebook con Markdown, bloques de
  widgets, tablas, enlaces y metadatos del notebook.
title: Markdown con formato de Notebooks
---
Markdown con formato de Notebooks es el formato Markdown para leer, escribir y editar notebooks de Datadog. Extiende [GitHub Flavored Markdown (GFM)][3] con codificaciones para el contenido del notebook. También define cómo cambia el contenido cuando el editor de notebooks no puede conservar una estructura de Markdown.

Utilice esta referencia al generar contenido de notebook desde un agente, crear una integración o editar Markdown devuelto por la API de Notebooks.

Para la autenticación de API, operaciones de contenido, alcances de sección y manejo de errores, consulte [Trabajar con notebooks a través de la API][1]. La API de Notebooks v2 está en Preview y está sujeta a cambios.

## Comience aquí {#start-here}

Para la mayoría de los notebooks generados, el Markdown ordinario es suficiente:

```markdown
# Checkout latency investigation

Latency increased after the latest deploy. **Errors are unchanged.**

## Next steps

- [x] Compare latency before and after the deploy
- [ ] Check database connection wait time

| Signal          | Observation |
| --------------- | ----------- |
| Request latency | Increased   |
| Error rate      | Unchanged   |

> [!NOTE] Scope
> This investigation covers production traffic.

See the [runbook](https://example.com/runbooks/checkout).
```

El Markdown de un notebook completo incluye su título como el H1 principal, incluso cuando se incluye en una respuesta JSON de la API. Las exportaciones de Markdown y las cargas útiles de la API `text/markdown` también incluyen metadatos del notebook como [YAML frontmatter][2].

Los ejemplos en esta guía muestran Markdown decodificado. Al enviarlo dentro de JSON, utilice un serializador JSON para escapar saltos de línea, comillas y barras invertidas. El escape de Markdown y el escape de JSON son pasos separados.

## Compatibilidad con Markdown {#markdown-compatibility}

Utilice la [especificación GFM][3] para la sintaxis base: encabezados, énfasis, tachado, código, enlaces, imágenes, listas, listas de tareas, bloques de cita, separadores temáticos y tablas con barras verticales. Las reglas en esta guía describen las extensiones y la normalización específicas de los notebooks.

Notebooks normaliza algunas estructuras de GFM. Las celdas de tabla, los bloques anidados, el espaciado de párrafos y los enlaces automáticos tienen un comportamiento específico. El HTML sin procesar está restringido a estructuras admitidas y saneadas. Las funciones de GitHub fuera de la especificación GFM no están implícitas en la compatibilidad con GFM.

El objetivo de la conversión de ida y vuelta es preservar el contenido legible y la estructura admitida. La exportación puede cambiar delimitadores, sangría, etiquetas de referencia, escape de URL o sintaxis de tabla. Compare el significado y la estructura admitida, en lugar de esperar una igualdad byte por byte.

## Texto, espaciado y código {#text-spacing-and-code}

Los encabezados admiten niveles del 1 al 6. Las listas con viñetas, las listas ordenadas y las listas de tareas admiten anidamiento donde el editor permite listas. Las listas ordenadas conservan el número escrito de cada elemento, incluidas las repeticiones y los números omitidos; otro renderizador de Markdown puede mostrar una secuencia continua.

Para un salto de línea forzado, termine la línea con una barra invertida. La siguiente línea aparece directamente debajo:

```markdown
First line.\
Second line.
```

Para iniciar un nuevo párrafo, deje una línea en blanco:

```markdown
First paragraph.

Second paragraph.
```

Las mismas reglas de espaciado se aplican dentro de las celdas de la tabla.

El código en línea y el código delimitado ordinario mantienen su contenido literal. Use un delimitador más largo que cualquier serie de acentos graves en su contenido. Los identificadores de idioma pueden normalizarse al exportar.

`dd-widget`, `mermaid` y `logs` son [identificadores de delimitador reservados][4]. Seleccionan tipos de contenido de notebook, así que no los use como etiquetas genéricas de resaltado de sintaxis para código no relacionado.

Tanto los delimitadores `md` como `markdown` representan texto fuente literal de Markdown y se exportan como delimitadores `markdown`. Los bloques de código heredados se normalizan a código editable, y los widgets de Markdown heredados se exportan como contenido de documento ordinario.

## Enlaces, chips y tarjetas {#links-chips-and-cards}

Elija la sintaxis del enlace según el comportamiento que desee:

| Entrada                                        | Comportamiento del notebook                                            |
| -------------------------------------------- | ------------------------------------------------------------ |
| `[Runbook](https://example.com/runbook)`     | Enlace ordinario.                                               |
| `[https://example.com](https://example.com)` | Enlace ordinario, aunque su etiqueta sea la URL.             |
| Un enlace de referencia o un elemento HTML `<a>`    | Enlace ordinario.                                               |
| `<https://example.com>`                      | Elegible para un chip o tarjeta si el destino es compatible. |
| URL sin formato `https://example.com`                   | Puede convertirse automáticamente del mismo modo.                  |
| Una URL dentro de código                            | Código literal.                                                |

Una URL apta para la conversión automática se convierte en un chip dentro del texto. Puede convertirse en una tarjeta cuando es el único contenido en un párrafo y la estructura contenedora permite tarjetas. Los encabezados, los elementos de lista y las celdas de tabla mantienen los chips. El contenido no se mueve fuera de un contenedor para dejar espacio a una tarjeta.

Los enlaces explícitos siguen siendo enlaces incluso cuando ocupan un párrafo completo. Las codificaciones documentadas del notebook para menciones, fechas, menús desplegables y botones de acción son excepciones: sus destinos identifican contenido del notebook y se reconocen antes que los enlaces genéricos.

Los chips y tarjetas exportados usan `<URL>`. Un destino que no puede usar sintaxis de enlace automático, como una URL relativa, se exporta como `[URL](URL)` y se reimporta como un enlace ordinario. La reconstrucción de enlaces enriquecidos requiere un resolutor; los destinos no admitidos permanecen como enlaces.

Escape las etiquetas de enlace como Markdown. En los destinos, normalice los espacios y los signos angulares y escape los paréntesis y las barras invertidas. Escriba un `&copy;` literal como `&amp;copy;` para evitar la decodificación de referencias de caracteres; deje sin cambios los separadores de consulta ordinarios, como `&page=2`. Codifique en URL los valores de consulta individuales antes del escape de Markdown.

Las exportaciones más antiguas pueden normalizarse de manera diferente: un chip codificado previamente como `[URL](URL)` puede convertirse en un enlace. El destino y el contenido legible deben conservarse incluso si cambia la presentación.

## Tablas {#tables}

Use tablas con barras verticales cuando cada fila tenga el mismo número de celdas, todas las celdas de la primera fila sean encabezados y las filas posteriores contengan celdas ordinarias. Cada celda debe contener un párrafo sin saltos de línea ni anchos de columna explícitos.

```markdown
| Service  | Status        |
| -------- | ------------- |
| checkout | Investigating |
| payments | Healthy       |
```

Escape las barras verticales literales como `\|`, incluso dentro de fragmentos de código y URL. Las celdas vacías permanecen vacías. Los espacios repetidos por sí solos no requieren HTML.

Para una estructura más rica, use etiquetas de tabla HTML con Markdown dentro de las celdas:

```markdown
<table>
<tr>
<td colwidth="120">

Checkout

</td>
<td colwidth="180">

**Investigation notes**

Latency increased after the deploy.

</td>
</tr>
</table>
```

Mantenga líneas en blanco alrededor de Markdown dentro de las celdas de la tabla. Permiten que el parseo de Markdown se reanude entre las etiquetas de tabla HTML.

Use `th` para celdas de encabezado y `td` para celdas ordinarias. Establezca anchos en píxeles en celdas individuales con `colwidth`, como `colwidth="120"`. Los títulos de las tablas se convierten en prosa inmediatamente antes de la tabla.

Las celdas de la tabla contienen párrafos con formato en línea. Las listas, encabezados, citas y tablas anidadas dentro de una celda se aplanan en párrafos separados en el orden de lectura. Se conservan el texto y el formato en línea admitido, pero no la presentación en bloque. Los bloques de código se convierten en un párrafo de código en línea por línea, incluidas las líneas vacías. Una regla horizontal se convierte en un párrafo vacío.

## Recuadros destacados y resaltados {#callouts-and-highlights}

Los recuadros destacados usan la sintaxis de cita en bloque `[!TYPE]` que emplean las [alertas de GitHub][5]. Notebooks añade los tipos `TARGET`, `CHECK`, `QUESTION` y `PENDING` y admite una etiqueta opcional en la línea de marcador:

```markdown
> [!WARNING] Before restarting
> Capture the current connection count.
```

Los tipos reconocidos son `NOTE`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`, `TARGET`, `CHECK`, `QUESTION` y `PENDING`. Escape el texto que parezca HTML en las etiquetas. Las listas dentro de un recuadro destacado o una cita en bloque se convierten en párrafos citados separados.

Los resaltados utilizan un elemento HTML `mark`:

```html
<mark data-highlight-color="yellow">Check this before the deploy.</mark>
```

Los colores admitidos son `blue`, `green`, `red`, `yellow` y `purple`. Si no se especifica un color, se usa el azul de forma predeterminada; un color no válido no crea un resaltado. Las exportaciones también incluyen un estilo de color de fondo para los renderizadores que lo admitan. El atributo de color transmite el significado del notebook.

## Menciones {#mentions}

Las menciones de usuarios y equipos utilizan enlaces de recursos con una etiqueta `@`:

```markdown
[@handle](https://app.datadoghq.com/organization-settings/users?user_id=USER_ID)
[@team-name](https://app.datadoghq.com/organization-settings/teams?team_id=TEAM_ID)
```

Reemplace la dirección de origen del ejemplo con la del [sitio de Datadog][6] del notebook y los ID de marcador de posición con ID reales. El destino contiene la información de identidad. Un nombre para mostrar o un `@handle` sin más no bastan para reconstruir una mención, y los nombres para mostrar de los usuarios no se conservan por completo durante la exportación/importación.

## Bloques delimitados reservados {#reserved-fenced-blocks}

Coloque los bloques reservados a nivel del documento. Reconstruyen los widgets del notebook solo en posiciones admitidas. Dentro de estructuras anidadas no admitidas, su carga útil permanece como código ordinario o párrafos de código en línea donde no se permiten bloques.

### Widgets {#widgets}

El delimitador `dd-widget` contiene un envoltorio JSON del widget. La salida de la API de documentos V2 incluye `id`, `definition` y los campos `graph_size`, `time` y `split_by` aplicables.

Por ejemplo, agregue un gráfico de uso de CPU editable con este bloque:

````markdown

```dd-widget
{
  "definition": {
    "type": "timeseries",
    "title": "CPU usage",
    "requests": [
      {
        "q": "avg:system.cpu.user{*}",
        "display_type": "line"
      }
    ]
  },
  "graph_size": "m"
}
```
````

Omita `id` para un widget nuevo de modo que la API asigne uno. Al editar un widget devuelto, conserve su ID y los campos de carga útil que no esté cambiando. Utilice los [esquemas de widget][7] para construir una definición nueva y siga las reglas de la API receptora para los ID nuevos. Una definición no válida conservada sigue siendo no válida.

Mantenga la estructura contenedora del widget junto con el Markdown que hace referencia a este. No reduzca un widget a una captura de pantalla si el siguiente consumidor necesita un gráfico editable.

### Diagramas Mermaid {#mermaid-diagrams}

````markdown

```mermaid
graph LR
  Checkout --> Database
```
````

El delimitador y el código fuente del diagrama se conservan como contenido del notebook. Otro renderizador de Markdown podría mostrar el código fuente como código.

### Registros guardados {#saved-logs}

Un delimitador `logs` contiene un objeto JSON para un evento de registro guardado. Conserve todos los campos, incluidos el mensaje, la marca de tiempo, el estado, las etiquetas, los atributos, el campo opcional `fetchEventId` y los campos que no reconozca. La instantánea guardada permanece visible después de que el registro fuente deja de estar dentro del período de retención. El JSON mal formado permanece visible como código literal.

## Imágenes y vistas previas de gráficos {#images-and-graph-previews}

Las imágenes en Markdown pueden usar sintaxis en línea o de referencia, incluidas las imágenes envueltas en enlaces:

```markdown
![Connection count](https://example.com/connection-count.png)

[![Graph preview](https://example.com/preview.png)](https://example.com/share)
```

El segundo ejemplo muestra la forma de una vista previa vinculada; reconstruir un gráfico requiere una URL de uso compartido de Datadog compatible. Las exportaciones de gráficos del navegador comúnmente usan esta forma. Una imagen de vista previa por sí sola no puede reconstruir un widget editable. La importación desde el navegador también puede expandir una URL de uso compartido automático compatible por sí sola en un párrafo a nivel de documento en widgets; los enlaces de uso compartido explícitos permanecen como enlaces.

Las exportaciones desde el navegador de widgets de imagen pueden incluir referencias data-URI al final. Los widgets de imagen de la API de documentos usan `dd-widget`. La representación de la imagen depende del emisor y del pie de foto, el tamaño, el título o el enlace que la contiene que necesite conservar.

**Ubicación:** Las imágenes extraídas y las vistas previas vinculadas siguen a todo su párrafo, encabezado, lista, tabla o bloque de cita/nota contenedor en el orden de origen. El texto circundante, la estructura de la tabla y los párrafos vacíos creados por el autor permanecen intactos. Solo se elimina un párrafo independiente vaciado por la extracción de imágenes.

**Manejo de archivos adjuntos:** Los nuevos bytes de imagen en línea se almacenan como archivos adjuntos. Las escrituras de la API, incluido MCP, resuelven las imágenes pendientes y finalizan las cargas de nuevos archivos adjuntos antes de guardar el documento o devolver el contenido completado. Un error de carga impide la escritura. Las URL remotas permanecen como referencias en el servidor.

Las escrituras de API aceptan fuentes PNG, JPEG o GIF en base64 no vacías menores de 4 MiB. Esto incluye los campos `definition.url` y `definition.url_dark_theme` de los widgets de imagen. Las fuentes repetidas pueden compartir una carga mientras conservan ubicaciones y metadatos separados. Pegar desde el navegador inserta imágenes pendientes antes de cargarlas; la importación de archivos espera a que se completen las cargas.

## Fechas, menús desplegables y acciones {#dates-dropdowns-and-actions}

Las exportaciones pueden contener enlaces que codifican fechas, menús desplegables y acciones. Conserve estos enlaces al editar el contenido devuelto. Conserve los formatos que se muestran a continuación al editar exportaciones. Su comportamiento de navegación no forma parte de un contrato de API admitido, así que evite usarlos como plantillas de URL para contenido nuevo.

En esta tabla, `TIMESTAMP`, `TEMPLATE_ID`, `OPTION_ID` y `…` representan valores proporcionados por el notebook o el llamador. Estos son bocetos de formato, no cargas útiles completas.

| Contenido                  | Codificación                                                                                     | Contexto requerido y alternativa                                                                                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha o fecha y hora         | `[label](?start=TIMESTAMP&hasTime=true)`                                                     | `start` son milisegundos desde la época UNIX; `hasTime=false` significa solo fecha. La etiqueta puede reflejar la zona horaria del usuario que realiza la exportación. No infiera la marca de tiempo a partir de ella. |
| Menú desplegable                 | `[label](#dropdown:TEMPLATE_ID/OPTION_ID)`                                                   | Requiere la plantilla de menú desplegable coincidente en los metadatos. Una plantilla desconocida se convierte en texto de etiqueta sin enlace; una opción faltante o no válida puede normalizarse a la primera opción.   |
| Acción de intervalo de tiempo         | `[label](?type=timeframeAction&start=…&end=…&paused=…&mode=…&color=…&buttonText=…)`          | Los campos de consulta llevan la configuración. Los campos opcionales ausentes utilizan los valores predeterminados de importación.                                                                                          |
| Acción de variable de plantilla | `[label](?type=templateVarAction&tvarName=…&tvarValues=…&tvarValues=…&color=…&buttonText=…)` | Los `tvarValues` repetidos contienen las selecciones. Conserve todos los valores.                                                                                                           |

Los menús desplegables también pueden usar enlaces de referencia:

```markdown
Status: [Investigating][dropdown-1]

[dropdown-1]: #dropdown:TEMPLATE_ID/OPTION_ID
```

Incluya la definición de referencia al copiar un fragmento, o utilice la forma en línea. Cualquiera de las dos formas sigue necesitando la plantilla de menú desplegable. Las etiquetas de referencia como `dropdown-1` no son identificadores estables; el destino contiene la identidad.

## Comentarios y contenido del incidente {#comments-and-incident-content}

Los anclajes de comentarios son opcionales tanto en la exportación como en la importación, en los flujos de trabajo que admiten la inclusión de comentarios:

```html
<mark data-comment-id="COMMENT_ID">Anchored text</mark>
<mark data-comment-id="COMMENT_ID" data-comment-status="resolved"
    >Resolved text</mark
>
```

Sin la inclusión de comentarios, el texto se conserva sin sus anclajes. Estas anotaciones no contienen el contenido de los comentarios, los autores ni el historial de las discusiones. Conserve los ID al trasladar anclajes a través de un flujo de trabajo compatible; un anclaje por sí solo no crea una discusión.

Los widgets de incidentes y las listas de seguimiento tienen formatos específicos de enlaces e instantáneas. La salida de la API puede codificarlos como enlaces a un incidente. Las exportaciones del navegador pueden incluir tablas de resumen o listas de tareas citadas con discriminadores `link_type` específicos del incidente. La reconstrucción depende de la URL y de la forma documentada. El contenido del incidente reconstruido se mantiene actualizado, en lugar de ser una copia fija del resumen exportado. Mantenga estos formatos intactos al editar una exportación.

## Marcado incrustado {#embedded-markup}

Use HTML para [tablas enriquecidas][8] con múltiples párrafos o anchos de columna explícitos, manteniendo Markdown dentro de las celdas. Las etiquetas HTML no admitidas se tratan como texto literal.

## Metadatos {#metadata}

Las exportaciones de Markdown y las cargas útiles de la API `text/markdown` incluyen metadatos del notebook como frontmatter YAML, delimitados por `---` al inicio del documento. Los metadatos incluyen etiquetas, intervalo de tiempo, variables de plantilla y plantillas de menú desplegable.

```markdown
---
tags:
    - service:checkout
    - team:payments
time:
    start: '2026-10-22T14:00:00.000Z'
    end: '2026-10-22T15:00:00.000Z'
---

# Checkout latency investigation

## Findings

Latency increased after the latest deploy.
```

El documento Markdown comienza después del `---` de cierre, con un H1 para el título del notebook. El H1 del título también se incluye en JSON `attributes.markdown` y no es una sección del cuerpo almacenado. Las escrituras de API de documento completo lo consumen como título; los fragmentos agregados y los reemplazos de sección conservan sus encabezados como contenido del cuerpo. Para actualizaciones de título y compatibilidad con títulos de frontmatter, consulte [Títulos y metadatos][9].

Las exportaciones también pueden incluir metadatos de solo lectura como `created_by`, los cuales se ignoran al importar.

## Compruebe una conversión de ida y vuelta de Markdown {#check-a-markdown-round-trip}

Pruebe el contenido a través de la ruta que utiliza la integración. Las descargas del navegador, el pegado, la importación de archivos y las transformaciones de API comparten el formato, pero tienen un comportamiento diferente en cuanto a widgets, imágenes, metadatos y resolución de enlaces.

- Importe, exporte y vuelva a importar. Compruebe el contenido y la estructura admitidos después de cada ciclo, incluyendo código literal y párrafos vacíos.
- Verifique que los enlaces explícitos sigan siendo enlaces y que las URL automáticas no consuman el texto circundante.
- Incluya tablas con barras verticales escapadas, múltiples párrafos y cualquier ancho que emita la integración.
- Mantenga las cargas útiles de los widgets, los metadatos de los menús desplegables y las definiciones de referencia con el contenido que los necesita.
- Compruebe las alternativas documentadas con contexto faltante y anidamiento no admitido. Un análisis sintáctico exitoso no demuestra que la conversión de ida y vuelta sea fiel.
- Verifique si hay conversiones incompletas, incluyendo marcadores de posición de imagen sin resolver y contenido sin una codificación portátil. El texto de respaldo literal puede preservar la fuente sin preservar su estructura.

[1]: /es/notebooks/guide/notebooks_api/
[2]: #metadata
[3]: https://github.github.io/gfm/
[4]: #reserved-fenced-blocks
[5]: https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#alerts
[6]: /es/getting_started/site/
[7]: /es/dashboards/widgets/
[8]: #tables
[9]: /es/notebooks/guide/notebooks_api/#titles-and-metadata