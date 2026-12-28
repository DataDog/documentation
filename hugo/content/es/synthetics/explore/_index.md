---
aliases:
- /es/synthetics/search/
description: Aprenda a buscar y administrar sus pruebas Synthetic.
further_reading:
- link: https://www.datadoghq.com/blog/test-creation-best-practices/
  tag: Blog
  text: Mejores prácticas para crear pruebas de extremo a extremo
- link: https://www.datadoghq.com/blog/test-maintenance-best-practices/
  tag: Blog
  text: Mejores prácticas para mantener pruebas de extremo a extremo
- link: /synthetics/explore/saved_views
  tag: Documentación
  text: Obtenga información sobre Saved Views
- link: /synthetics/explore/results_explorer
  tag: Documentación
  text: Obtenga más información sobre Synthetic Monitoring & Testing Results Explorer
- link: /events/explorer
  tag: Documentación
  text: Obtenga más información sobre Events Explorer
title: Buscar y administrar pruebas Synthetic
---
## Descripción general {#overview}

En la [página de pruebas Synthetic][1], puede acceder a todas sus pruebas, [buscarlas](#search-for-tests) y [administrarlas](#manage-tests). 

{{< img src="synthetics/search/synthetic_tests_page_2.png" alt="Página de pruebas Synthetic de Synthetic Monitoring" style="width:100%" >}}

## Buscar pruebas {#search-for-tests}

### Personalizar columnas {#customize-columns}

Haga clic en el icono de engranaje {{< ui >}}Customize{{< /ui >}} del lado derecho de la página para agregar columnas adicionales según sea necesario: 

- Pasos
- Frecuencia
- Dispositivos
- Ubicaciones
- Aplicación móvil
- Creador
- Ejecución de CI
- Monitor
- Últimas ejecuciones

{{< img src="synthetics/search/synthetic_tests_customize_column.png" alt="Página de pruebas Synthetic de Synthetic Monitoring con el menú desplegable de columnas seleccionado" style="width:100%" >}}

### Facetas y etiquetas {#facets-and-tags}

El panel {{< ui >}}Synthetic Monitoring Filters{{< /ui >}} a la izquierda enumera las facetas predeterminadas que puede usar para buscar sus pruebas. 

Al usar [facetas](#facets-and-tags), puede realizar las siguientes acciones:

- Buscar pruebas Synthetic específicas
- Administrar sus pruebas con acciones masivas

Las facetas predeterminadas incluyen lo siguiente:

| Faceta          | Descripción                                                                   |
|----------------|-------------------------------------------------------------------------------|
| `Type`         | El tipo de prueba Synthetic: `browser`, `api`, `api-multi`, `api-websocket`, `api-ssl`, `api-dns`, `api-tcp`, `api-udp`, `api-icmp` o `api-grpc`. |
| `Status`       | El estado de la prueba Synthetic: `OK`, `Alert` o `No Data`.                       |
| `Creator`      | El creador de la prueba Synthetic.                                            |
| `Team`         | El equipo responsable de responder a la prueba Synthetic.                    |
| `Region`       | Las ubicaciones administradas y privadas desde las que se ejecuta la prueba Synthetic.         |
| `State`        | El estado de la prueba Synthetic: `live` o `paused`.                          |
| `Notification` | El identificador utilizado por la prueba Synthetic para las notificaciones.                      |
| `Env`          | El entorno en el que se ejecuta la prueba Synthetic.                             |
| `CI/CD Execution Rule` | El estado de la ejecución de prueba: `Blocking`, `Non-blocking` o `Skipped`. |
| `Endpoint`     | La URL o el dominio al que apunta la prueba.                                      |

<div class="alert alert-info">Es posible que vea valores de faceta provenientes de pruebas a las que no tiene acceso.</div>

El panel {{< ui >}}Tags{{< /ui >}} situado debajo de {{< ui >}}Synthetic Filters{{< /ui >}} enumera varias etiquetas predeterminadas que puede usar para identificar sus pruebas. 

Las etiquetas predeterminadas incluyen las siguientes:

| Etiqueta          | Descripción                                                                     |
|----------------|-------------------------------------------------------------------------------|
| `Tag`          | La etiqueta asignada a la prueba Synthetic.                                       |
| `Service`      | El servicio en el que se ejecuta la prueba Synthetic.                                 |
| `Private Locations`| Si las ubicaciones privadas están habilitadas o no: `true` o `false`.          |

Para obtener más información, consulte [Uso de etiquetas][4].

### Crear una consulta de búsqueda {#create-a-search-query}

Busque pruebas haciendo clic en las facetas a la izquierda o escribiendo su propia consulta personalizada en la barra de búsqueda. A medida que edita la consulta, los resultados de búsqueda se actualizan en tiempo real.

Cuando selecciona y deselecciona facetas, la barra de búsqueda refleja automáticamente sus cambios. De manera similar, puede modificar la consulta de la barra de búsqueda o escribir una consulta desde cero en la barra de búsqueda para seleccionar y deseleccionar las facetas a la izquierda. 

* **Búsqueda de texto libre**: Ingrese su texto en la barra de búsqueda para buscar por nombre de prueba.
* **Búsqueda por una sola faceta**: Haga clic en un valor de faceta para crear una consulta de búsqueda que incluya solo ese valor de faceta. Por ejemplo, `type:api`. Para agregar otro valor de la misma faceta a su búsqueda, haga clic en la casilla de verificación de un valor adicional. También puede agregar el valor adicional con un operador booleano `OR` y encerrar los valores entre comillas y paréntesis. Por ejemplo, `type:("api" OR "api-ssl")`.
* **Búsqueda por múltiples facetas y texto**: Haga clic en los valores de faceta de diferentes tipos de facetas para personalizar una consulta de búsqueda que filtre por múltiples facetas. Por ejemplo, `type:api region:"aws:us-east-2"`. También puede combinar facetas y texto. Por ejemplo, `checkout type:browser`. Aunque es invisible, el operador booleano `AND` se aplica al buscar varios términos.
* **Buscar por etiquetas**: Busque por una etiqueta con `tag:`. Encierre una etiqueta `<KEY>:<VALUE>` entre comillas. Por ejemplo, `tag:"team:unicorn"`. Para usar comodines en una etiqueta `<KEY>:<VALUE>`, escape los dos puntos con una barra invertida en lugar de usar comillas. Por ejemplo, `tag:team\:uni*`. Para buscar por varias etiquetas, repita `tag:` para cada una. Por ejemplo, `(tag:"team:unicorn" OR tag:"team:dragon")`. Para filtrar por un atributo de prueba, como su tipo, utilice su faceta (`type:api`) en lugar de una etiqueta.
* **Buscar por mensaje**: Agregue un mensaje para crear una consulta de búsqueda que filtre los mensajes de notificación de sus pruebas configurados en el [monitor de pruebas][5]. Por ejemplo, `message:testcontent`.
* **Excluir facetas o texto**: Haga clic en una casilla de verificación ya marcada para deseleccionar un valor de faceta o anteponga `-` a un término para excluirlo de la consulta de búsqueda. Por ejemplo, `-state:paused`.
* **Realizar coincidencias personalizadas**: Utilice comodines (`*`). Por ejemplo, `valid*`.
* **Buscar caracteres especiales**: Escape caracteres especiales como los corchetes con una barra invertida o encierre el texto entre comillas. Por ejemplo, `\[TO_DELETE\]` o `"[TO_DELETE]"`.

Para buscar un tipo de prueba de Synthetic Monitoring, seleccione el tipo de prueba en la faceta {{< ui >}}Type{{< /ui >}}.

{{< img src="synthetics/search/facet_search_2.mp4" alt="Buscar pruebas mediante facetas en la página Tests" video=true >}}

## Administrar pruebas {#manage-tests}

### Acciones masivas {#bulk-actions}

Administre sus pruebas Synthetic de forma masiva seleccionando una o más pruebas en la [página de pruebas Synthetic][1] y luego elija acciones como {{< ui >}}Run Tests Now{{< /ui >}}, {{< ui >}}Pause/Resume Scheduling{{< /ui >}}, {{< ui >}}Download CSV{{< /ui >}}, {{< ui >}}Edit Tags{{< /ui >}}, {{< ui >}}Edit Envs{{< /ui >}}, {{< ui >}}Edit Teams{{< /ui >}} o {{< ui >}}Delete{{< /ui >}}. 

{{< img src="synthetics/search/edit_tags_3.mp4" alt="Editar de forma masiva las etiquetas de las pruebas Synthetic" video=true >}}

### Acciones de prueba {#test-actions}

Al hacer clic en el menú kebab a la derecha de una prueba, se muestran iconos de opciones como {{< ui >}}Pause{{< /ui >}}, {{< ui >}}Run Test Now{{< /ui >}}, {{< ui >}}Edit Test{{< /ui >}}, {{< ui >}}Clone{{< /ui >}} y {{< ui >}}Delete{{< /ui >}}. La opción {{< ui >}}Edit Recording{{< /ui >}} está disponible para pruebas de navegador.

{{< img src="synthetics/search/test_option_2.mp4" alt="Las opciones aparecen cuando hace clic en el menú kebab a la derecha de una prueba Synthetic" video="true" width="100%">}}

### Rastrear eventos {#track-events}

La creación, adición y eliminación de pruebas Synthetic, variables globales y ubicaciones privadas genera eventos en [Events Explorer][6]. Los eventos describen los cambios que ocurrieron y muestran a los usuarios que realizaron dichos cambios.

{{< img src="synthetics/search/synthetic_events_2.png" alt="Alertas de pruebas Synthetic en Events Explorer" style="width:100%" >}}

Encuentre todos los cambios relacionados con Synthetic Monitoring buscando las alertas de los monitores de sus pruebas en la barra de búsqueda o seleccionando un tipo de evento en la variable de plantilla {{< ui >}}Event{{< /ui >}}. Por ejemplo, `Event Type:synthetics_alert`.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/synthetics/list
[2]: /es/synthetics/metrics/
[3]: /es/synthetics/dashboards/
[4]: /es/getting_started/tagging/using_tags/#synthetics
[5]: /es/synthetics/guide/synthetic-test-monitors/
[6]: https://app.datadoghq.com/event/explorer