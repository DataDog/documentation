---
algolia:
  tags:
  - usability
  - usability issue detection
  - ux friction
  - detect issues
aliases:
- /es/product_analytics/usability/
description: Detecte fricción en sesiones de usuarios reales y obtenga una lista clasificada
  de problemas de usabilidad, cada uno respaldado por las reproducciones de sesión
  que lo muestran.
disable_toc: false
further_reading:
- link: /session_replay/
  tag: Documentación
  text: Session Replay
- link: /product_analytics/charts/funnel_analysis/
  tag: Documentación
  text: Análisis de embudo
- link: /account_management/rbac/permissions/
  tag: Documentación
  text: Permisos de control de acceso basado en roles
title: Usability Issue Detection
---
{{< callout url="https://www.datadoghq.com/product-preview/usability-issue-detection/" header="¡Únase a la vista previa!">}}
Usability Issue Detection está en versión preliminar. Complete el formulario para solicitar acceso.
{{< /callout >}}

## Descripción general {#overview}

Usability Issue Detection revisa las reproducciones de sesión que usted elija y detecta dónde los usuarios experimentan fricción. Agrupa los resultados en una lista clasificada de problemas. Cada problema incluye una gravedad, una categoría, ejemplos de reproducciones de sesión que muestran el problema y un desglose paso a paso de lo que hizo el usuario. Un problema refleja la fricción que experimentó el usuario, como intentos repetidos, quedarse atascado, esperar o dejar una tarea sin terminar.

Usability Issue Detection está disponible para los clientes de Session Replay que utilizan Real User Monitoring (RUM) o Product Analytics. Funciona tanto con reproducciones de sesiones de navegador como móviles.

Cada problema detectado se clasifica en una de las siguientes categorías:

Categoría | Qué significa | Ejemplo
---|---|---
Acción fallida | Algo que hizo el usuario no tuvo efecto, falló o produjo el resultado incorrecto. | Un usuario hace clic en **Add to cart**, pero el contador del carrito no cambia y no aparece ningún error.
Estados bloqueados y deshabilitados | Un control que el usuario necesitaba no estaba disponible, sin forma de saber qué lo habilitaría. | El botón **Continue** en un formulario de registro permanece deshabilitado y nada en la página indica qué campo falta.
Falta de retroalimentación | El usuario no pudo saber qué había sucedido, por qué o qué hacer a continuación. | Un usuario guarda su perfil, no ve ninguna confirmación y hace clic en **Save** tres veces más.
Espera y capacidad de respuesta | Un retraso o lentitud en la interfaz interrumpió al usuario. | Los resultados de búsqueda tardan varios segundos en aparecer sin un indicador de carga, por lo que el usuario envía la búsqueda de nuevo.
Facilidad para encontrar y reconocer elementos interactivos | El usuario no pudo encontrar un control ni distinguir en qué se podía hacer clic. | Un usuario hace clic repetidamente en la imagen de un producto esperando una vista más grande, pero la imagen no es interactiva.
Ineficiencia del flujo de trabajo | Terminar una tarea requirió pasos evitables o hizo que el usuario rehiciera el trabajo completado. | Volver atrás para cambiar la dirección de envío borra los detalles de pago que el usuario ya ingresó.
Navegación | El usuario terminó en un lugar al que no pretendía ir o tuvo que desviarse para retomar la tarea. | Un enlace **Back** en la página de un producto devuelve al usuario a la página de inicio en lugar de a sus resultados de búsqueda.

Cada problema también tiene una gravedad:

- **Bloqueante**: El usuario no pudo completar su tarea.
- **Disruptivo**: El usuario completó su tarea, pero con un esfuerzo o retraso significativo.
- **Menor**: El usuario notó la fricción, pero tuvo poco efecto en su tarea.

## Requisitos previos {#prerequisites}

- **Session Replay**: Habilite [Session Replay][1] para su aplicación. Datadog analiza las reproducciones de sesión para encontrar fricción.
- **RUM o Product Analytics**: Habilite [Real User Monitoring][2] o [Product Analytics][3] para la misma aplicación.
- **Permiso**: Para iniciar un análisis o clasificar problemas, los usuarios necesitan el permiso `session_replay_analysis_write`. Este permiso está incluido en los roles Standard y Admin de Datadog. Los roles personalizados no lo incluyen de forma predeterminada. Los administradores pueden otorgarlo a roles personalizados a través del [Control de acceso basado en roles][4].

## Iniciar un análisis {#start-an-analysis}

Puede iniciar un análisis desde cuatro lugares. Cada uno abre el cuadro de diálogo {{< ui >}}Detect Usability Issues{{< /ui >}}. Si comienza desde filtros de búsqueda, una reproducción o un embudo, el cuadro de diálogo preselecciona las sesiones coincidentes. Luego puede confirmar el contexto e iniciar el análisis.

### Desde la búsqueda de Session Replay {#from-session-replay-search}

1. Vaya a [{{< ui >}}Session Replay{{< /ui >}} > {{< ui >}}Search Recordings{{< /ui >}}][5].
1. Filtre la lista de reproducciones para mostrar las sesiones que desea analizar. Puede filtrar por atributos de sesión, como país o dispositivo, y por lo que hicieron los usuarios, como visitar una vista y luego hacer clic en un botón.
1. Seleccione {{< ui >}}Detect issues{{< /ui >}}.

{{< img src="session_replay/usability/search-entry-point.png" alt="La página de búsqueda de Session Replay con el botón Detect issues resaltado debajo de los filtros de sesión." style="width:100%;" >}}

### Desde la página Usability {#from-the-usability-page}

1. Vaya a [{{< ui >}}Session Replay{{< /ui >}} > {{< ui >}}Usability{{< /ui >}}][6].
1. Seleccione {{< ui >}}Detect Issues{{< /ui >}}.
1. En el cuadro de diálogo, use {{< ui >}}Start from{{< /ui >}} para elegir qué sesiones analizar. Puede comenzar desde los filtros aplicados en la página Search Recordings o desde las sesiones en un embudo o lanzamiento guardado de Product Analytics.
1. Opcionalmente, edite los filtros para restringir aún más las sesiones.

{{< img src="session_replay/usability/usability-entry-point.png" alt="La página Usability con el botón Detect Issues resaltado." style="width:100%;" >}}

### Desde una reproducción {#from-a-replay}

1. Abra una reproducción de sesión.
1. Pause la reproducción en la vista que desea analizar.
1. Seleccione {{< ui >}}Detect issues for this view{{< /ui >}}.

{{< img src="session_replay/usability/replay-entry-point.png" alt="Una reproducción de sesión pausada con el botón Detect issues for this view resaltado en el reproductor." style="width:100%;" >}}

### Desde un embudo de Product Analytics {#from-a-product-analytics-funnel}

1. Cree un [gráfico de embudo][7].
1. Seleccione un paso en el gráfico de embudo para abrir el panel de análisis de conversión.
1. En {{< ui >}}Usability issues{{< /ui >}}, seleccione {{< ui >}}Usability Analysis{{< /ui >}}.

El cuadro de diálogo se abre con los pasos del embudo configurados como filtros de sesión.

{{< img src="session_replay/usability/funnel-entry-point.png" alt="Un gráfico de embudo con el panel de análisis de conversión abierto y el botón Usability Analysis resaltado en Usability issues." style="width:100%;" >}}

## Elija qué analizar {#choose-what-to-analyze}

El cuadro de diálogo {{< ui >}}Detect Usability Issues{{< /ui >}} solicita dos cosas: qué sesiones analizar y qué parte de cada sesión escanear.

### Sesiones {#sessions}

El cuadro de diálogo muestra el intervalo de tiempo y cuántas sesiones coinciden. Si el cuadro de diálogo se abre en el paso de contexto del análisis, seleccione {{< ui >}}Edit filters{{< /ui >}} para cambiar las sesiones. Los cambios de filtro se aplican solo a este análisis y no cambian la página desde la que comenzó.

- **Filter for sessions with attributes**: limite las sesiones por usuario, entorno, tiempo empleado, recuento de acciones o cualquier otro atributo de sesión.
- **Where users did**: elija las vistas y acciones por las que pasaron los usuarios, en orden. Por ejemplo, usuarios que vieron `/cart`, luego hicieron clic en **Checkout**.
- **Also analyze dropped-off sessions**: incluye las sesiones que comenzaron el primer paso pero no terminaron el último. Esta opción se aplica cuando elige más de un paso. Los usuarios que experimentan fricción a menudo se van a mitad del proceso, por lo que aparecen muchos problemas en estas sesiones.

Para obtener los mejores resultados, intente tener más de 100 sesiones coincidentes. Si muy pocas sesiones coinciden, el cuadro de diálogo muestra {{< ui >}}Too few to analyze{{< /ui >}}. Amplíe el rango de tiempo o elimine los filtros para incluir más sesiones.

Después de configurar las sesiones, seleccione {{< ui >}}Next{{< /ui >}}.

{{< img src="session_replay/usability/edit-filters.png" alt="El cuadro de diálogo Detect Usability Issues con filtros de sesión, dos pasos y la opción de incluir sesiones abandonadas seleccionada." style="width:100%;" >}}

### Contexto del análisis {#analysis-scope}

Elija qué parte de cada sesión escanear. Un contexto más limitado analiza más de cerca la parte del recorrido que le interesa y encuentra menos problemas no relacionados.

- **Find issues anywhere in the session**: escanea cada vista en cada sesión. Utilice esto para detectar la gama más amplia de problemas. Esta es la opción predeterminada cuando no ha seleccionado pasos.
- **Find issues after user visited** `<FIRST_STEP>`: escanea las vistas por las que los usuarios pasan con mayor frecuencia entre su primer y último paso. Para las sesiones que se abandonaron, escanea desde el primer paso hasta que el usuario sale de esas vistas. Esta opción aparece cuando selecciona más de un paso y es la predeterminada en ese caso.
- **Find issues on specific views**: Escanea solo las vistas que seleccione, como la página de pago.

{{< img src="session_replay/usability/analysis-scope.png" alt="El paso Contexto del análisis del cuadro de diálogo Detect Usability Issues, con tres opciones de contexto y el botón Analyze sessions." style="width:100%;" >}}

### Ejecutar el análisis {#run-the-analysis}

**Nota**: Usability Issue Detection es gratuita durante Preview. La facturación comienza después de que finaliza Preview.

Seleccione {{< ui >}}Analyze sessions{{< /ui >}} para comenzar.

Un análisis se ejecuta en segundo plano y toma unos minutos. Después de iniciarlo, se abre la página Usability, filtrada según su análisis, con una barra de progreso. Los problemas aparecen a medida que el análisis los confirma, y usted puede abandonar la página mientras se ejecuta.

## Ver problemas {#view-issues}

La pestaña {{< ui >}}Issues Found{{< /ui >}} en la página Usability enumera los problemas detectados. Cada tarjeta muestra el título, la vista, la gravedad y la categoría del problema. También muestra cuántas reproducciones contienen el problema y cuántas han expirado. Pase el cursor sobre una categoría para ver su definición.

Los problemas se dividen en dos listas:

- **Needs triage**: Problemas que nadie en su equipo ha revisado.
- **Triaged**: Problemas que su equipo ha marcado y problemas cuyas reproducciones han expirado en su totalidad. Utilice el filtro {{< ui >}}Status{{< /ui >}} para mostrar solo un estado de clasificación.

Utilice los filtros para limitar la lista por gravedad, nombre de vista, categoría de problema o análisis. El filtro {{< ui >}}Analysis{{< /ui >}} muestra solo los problemas de una ejecución. Ordene por {{< ui >}}Most severe{{< /ui >}} para ver primero los problemas de mayor impacto.

{{< img src="session_replay/usability/issues-list.png" alt="La pestaña Issues Found con las listas Needs triage y Triaged, y los botones de clasificación resaltados en una tarjeta de problema." style="width:100%;" >}}

### Detalles del problema {#issue-details}

Seleccione un problema para abrir sus detalles, los cuales incluyen:

- **Identificación del problema**
  - **Título y descripción**: Un resumen de la fricción y su efecto en el usuario.
  - **Categoría**: Una de las categorías enumeradas en la sección [Overview](#overview).
  - **Nombre de la vista**: La página o vista donde ocurre el problema.
- **Impacto y prioridad**
  - **Gravedad**: Blocking, Disruptive o Minor.
  - **Alcance**: La cantidad de usuarios afectados en los últimos 30 días. Datadog oculta este campo cuando no puede calcular el alcance de un problema.
- **Investigación**
  - **Sesión de ejemplo**: Una reproducción de sesión que muestra el problema, con el reproductor configurado en el momento en que ocurre.
  - **Lista de sesiones y desglose de pasos**: Sesiones con el mismo problema y un desglose con marca de tiempo de lo que hizo el usuario. Seleccione un paso para saltar a ese momento en la reproducción.
  - **Errores relacionados**: Un error vinculado, cuando hay uno asociado con el problema.

{{< img src="session_replay/usability/issue-details.png" alt="El panel de detalles de un problema que muestra la descripción, una reproducción de sesión de ejemplo, la lista de sesiones y el desglose de pasos." style="width:100%;" >}}

## Clasificar problemas {#triage-issues}

Clasifique cada problema para que su equipo pueda separar la fricción nueva de los problemas ya gestionados. En una tarjeta de problema o en los detalles del problema, seleccione una de las siguientes opciones:

- **Real issue**: El problema es real y vale la pena solucionarlo.
- **Won't fix**: El problema es real, pero su equipo no planea solucionarlo.
- **Not real**: El problema no es real o no se puede tomar ninguna medida al respecto. Datadog utiliza estos comentarios para mejorar la detección futura.

Un problema clasificado se mueve de {{< ui >}}Needs triage{{< /ui >}} a {{< ui >}}Triaged{{< /ui >}}. Para revertir una decisión, seleccione {{< ui >}}Undo{{< /ui >}} en el problema en la lista {{< ui >}}Triaged{{< /ui >}}.

Si un análisis posterior vuelve a encontrar un problema, Datadog agrega las nuevas sesiones al problema existente en lugar de crear un duplicado.

## Historial de análisis {#analysis-history}

La pestaña {{< ui >}}History{{< /ui >}} enumera las ejecuciones de análisis anteriores de cada punto de entrada. Para cada ejecución, muestra el contexto que utilizó el análisis, la cantidad de problemas encontrados, el estado, quién la inició y cuándo se ejecutó. Utilice el filtro {{< ui >}}Status{{< /ui >}} para acotar la lista.

Desde una ejecución, puede:

- Seleccione {{< ui >}}View Issues{{< /ui >}} para abrir la pestaña {{< ui >}}Issues Found{{< /ui >}} filtrada por ese análisis.
- Abra el menú de la ejecución y seleccione {{< ui >}}Rerun Usability Analysis{{< /ui >}} para ejecutarla nuevamente con el mismo contexto.
- Para una ejecución iniciada desde un embudo, abra el menú de la ejecución y seleccione {{< ui >}}View funnel{{< /ui >}}.

{{< img src="session_replay/usability/history.png" alt="La pestaña History que enumera las ejecuciones de análisis, con el botón View Issues y el menú abierto de una ejecución resaltados." style="width:100%;" >}}

## Retención de datos {#data-retention}

Datadog conserva los problemas detectados durante 15 meses.

Cada problema está vinculado a las reproducciones de sesión que lo muestran. Las reproducciones de sesión tienen un [período de retención predeterminado de 30 días][8]. Después de que una reproducción caduca, ya no aparece en la lista de sesiones del problema. Cuando todas las reproducciones de un problema han caducado, Datadog elimina el problema de {{< ui >}}Needs triage{{< /ui >}} y lo muestra en {{< ui >}}Triaged{{< /ui >}} con una etiqueta de {{< ui >}}Expired{{< /ui >}}. Si un análisis posterior vuelve a encontrar el problema, este regresa a {{< ui >}}Needs triage{{< /ui >}} con las nuevas reproducciones.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/session_replay/
[2]: /es/real_user_monitoring/
[3]: /es/product_analytics/
[4]: /es/account_management/rbac/permissions/
[5]: https://app.datadoghq.com/rum/replay/sessions/
[6]: https://app.datadoghq.com/rum/replay/usability
[7]: /es/product_analytics/charts/funnel_analysis/
[8]: /es/data_security/data_retention_periods/