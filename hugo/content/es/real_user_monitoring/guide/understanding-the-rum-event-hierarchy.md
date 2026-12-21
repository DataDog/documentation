---
description: Conozca los tipos de eventos de RUM y sus relaciones jerárquicas, incluyendo
  sesiones, vistas, acciones, recursos y errores.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentación
  text: Obtenga información sobre el Explorador de RUM
- link: /real_user_monitoring/
  tag: Documentación
  text: Aprenda a visualizar sus datos de RUM
title: Comprender la jerarquía de eventos de RUM
---
## Descripción general {#overview}

Esta guía explica los diferentes [tipos de datos][1] que recopila RUM y describe la jerarquía de cada tipo de evento. 

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-session-hierarchy-overview-3.png" alt="Diagrama de la jerarquía de eventos de RUM, que muestra una única sesión que contiene múltiples vistas." style="width:40%;">}}

## Sessions {#sessions}
Todos los datos de RUM se refieren a sesiones de usuarios o de pruebas sintéticas, que se encuentran en la parte superior de la jerarquía de eventos. Una sesión representa la actividad de un solo usuario y abarca todo lo que el usuario activó (por ejemplo, páginas vistas, vistas, clics, desplazamientos y errores). Una sesión puede durar hasta cuatro horas de actividad continua, o puede expirar después de [15 minutos de inactividad][2]. Dado que una sesión abarca toda la actividad del usuario, todos los [atributos][3] vinculados a ese usuario también están vinculados a esa sesión. Por ejemplo, es posible que desee realizar una consulta sobre un atributo predeterminado, como `action count`, y luego agregar algo más personalizado, como [atributos de usuario][4].

#### Ejemplo de búsqueda: Listar todas las sesiones de un usuario {#sample-search-list-all-sessions-from-a-user}

Para listar todas las sesiones de un usuario específico, seleccione {{< ui >}}Sessions{{< /ui >}} en el menú desplegable de tipo de evento y, a continuación, realice una consulta de búsqueda para el tipo de sesión y el usuario.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-sample-search-all-session-user-3.png" alt="Ejemplo de búsqueda que lista todas las sesiones del usuario 'Chantal Loya'." style="width:90%;">}}

Cada sesión se asocia automáticamente con un `session.id` único.

## Vistas {#views}
Dentro de una sesión, se crea un evento de vista cada vez que un usuario navega a una página (Browser RUM) o a una pantalla o segmento de pantalla (Mobile RUM) de una aplicación. 

Cada vista recopila automáticamente múltiples atributos y datos específicos de la vista, como el texto en la URL y métricas de tiempo, como el tiempo de carga de una página determinada. Al realizar consultas sobre vistas específicas, puede agregar cualquier atributo de nivel predeterminado, como el dispositivo, el sistema operativo o la información del usuario, por ejemplo. Sin embargo, los atributos específicos del evento deben ser específicos de la vista. Para ver solo los eventos de vista, puede ajustar el selector de eventos como se muestra en la imagen a continuación.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-switch-views-1.png" alt="Vistas de RUM." style="width:90%;">}}

De manera similar a `session.id`, cada vista tiene automáticamente un `view.id` único conectado a ella. 

### Acciones, errores, recursos y tareas largas {#actions-errors-resources-and-long-tasks}

Dentro de las vistas, el SDK crea eventos más granulares que se encuentran en el mismo nivel de jerarquía. Sin embargo, cada evento es único y tiene sus propios atributos y propiedades.

### Acciones {#actions}

Las acciones representan la actividad del usuario en una página. En los navegadores, todas las acciones de clic se recopilan automáticamente. En dispositivos móviles, se recopilan todos los toques, deslizamientos y desplazamientos. Más allá de estas acciones predeterminadas, también puede enviar [acciones personalizadas][5], como el llenado de formularios y transacciones comerciales. 

#### Búsqueda de ejemplo: Lista principal de acciones que conducen a un error {#sample-search-top-list-of-actions-leading-to-an-error}

Este ejemplo muestra una consulta que busca todas las acciones de usuarios que hicieron clic en el botón "Add to cart" y que resultaron en un error.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-actions-all-add-to-cart-2.png" alt="Búsqueda de ejemplo de todas las acciones de 'Add to Cart' que llevaron a un error." style="width:90%;">}}

### Errores {#errors}

Puede usar RUM para recopilar [errores de frontend][6] que ocurren durante la sesión del usuario. De forma predeterminada, el SDK del navegador crea eventos de error para excepciones no controladas y errores de consola. Además, puede recopilar errores personalizados a través de la API de RUM `addError` (en [navegador][7] y [móvil][8]). En aplicaciones móviles, también puede ver si el error provocó la finalización de la sesión, también conocida como bloqueo.

Los errores se pueden ver tanto en RUM como en Error Tracking. Error Tracking procesa errores de código fuente, personalizados, de informe y de consola que contienen una traza de pila.

#### Búsqueda de ejemplo: Lista de todos los bloqueos que ocurrieron en una página de la aplicación {#sample-search-list-of-all-crashes-that-occurred-on-a-page-in-the-application}

Este ejemplo muestra una consulta que busca dentro del evento de errores para ver todos los bloqueos que ocurrieron en la página "cart" para una aplicación en particular.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-sample-search-errors.png" alt="Búsqueda de ejemplo de todos los bloqueos que ocurrieron en una página." style="width:90%;">}}

### Recursos {#resources}
Los recursos se recopilan de las vistas e incluyen solicitudes externas desde su aplicación a un proveedor de red, cosas como XHR, carga de JS, imágenes o fuentes, por ejemplo. Dado que los recursos se recopilan a partir de una vista, puede consultar todos los recursos cargados en una aplicación o limitar la consulta a los recursos de una sola vista. 

#### Búsqueda de ejemplo: Una lista de todas las imágenes cargadas en la vista `/demo` filtradas por tamaño de imagen {#sample-search-a-list-of-all-images-loaded-on-the-demo-view-filtered-by-image-size}

En este ejemplo, se selecciona {{< ui >}}Resources{{< /ui >}} en el menú desplegable de tipo de evento y, luego, se muestra una lista de los resultados de una consulta de imágenes que se cargaron en la vista `/demo` y tenían un tamaño igual o superior a 1000 kilobytes.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-resources-1.png" alt="Búsqueda de ejemplo de todas las imágenes cargadas en la vista de la página de inicio que tenían 1000 kilobytes o más." style="width:90%;">}}

### Tareas largas {#long-tasks}
Las tareas largas son aquellas que bloquean el hilo de la UI durante un período determinado. En dispositivos móviles, por ejemplo, una tarea larga puede ser un fotograma congelado si la pantalla se bloquea durante más de 300 milisegundos.

#### Búsqueda de ejemplo: Todas las tareas largas de fotograma congelado que duraron más de 500 ms {#sample-search-all-frozen-frame-long-tasks-that-lasted-more-than-500-ms}

En este ejemplo, se selecciona {{< ui >}}Long tasks{{< /ui >}} en el menú desplegable de tipo de evento y luego se especifica la duración.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-long-tasks-1.png" alt="Búsqueda de ejemplo de todas las tareas largas de fotograma congelado que duraron más de 500 milisegundos." style="width:90%;">}}

### Vitals {#vitals}

Vitals son métricas personalizadas que ha creado para medir el rendimiento de su aplicación a nivel de componente. Por ejemplo, puede medir cuánto tiempo tarda en renderizarse una parte de su página o en responder un componente a una interacción del usuario.

#### Búsqueda de ejemplo: una lista de todas las sesiones en las que el vital personalizado "checkout loading time" duró más de 1000ms {#sample-search-a-list-of-all-sessions-where-the-custom-vital-checkout-loading-time-lasted-more-than-1000ms}

En este ejemplo, se selecciona {{< ui >}}Vitals{{< /ui >}} en el menú desplegable de tipo de evento y se especifica el tiempo de carga del proceso de pago.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-events-vitals-1.png" alt="Búsqueda de ejemplo de todas las sesiones en las que la duración del vital personalizado `checkout-loading-time` fue superior a 1000ms." style="width:90%;">}}

## Solución de problemas {#troubleshooting}

### No aparecen datos después de escribir una consulta {#no-data-appears-after-writing-a-query}

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-no-data-appears-4.png" alt="Ejemplo en el que no aparecen datos después de escribir una consulta." style="width:90%;">}}

Si no ve datos después de escribir una consulta, confirme que el selector de eventos coincida con lo que tiene en la barra de búsqueda. En el ejemplo anterior, el selector de eventos está configurado para buscar dentro de {{< ui >}}sessions{{< /ui >}}, pero la barra de búsqueda solo contiene atributos de {{< ui >}}action{{< /ui >}}. Para ver datos relacionados con acciones, cambie el selector de vista a acciones. Si aún no ve ningún dato, verifique el selector de intervalo de tiempo para asegurarse de estar en un período en el que deberían aparecer datos.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-data-now-appears-1.png" alt="Ejemplo de actualización de una consulta mediante los selectores de vista e intervalo de tiempo." style="width:90%;">}}

### Consultar un tipo de evento que está anidado en un tipo de evento diferente {#querying-an-event-type-that-is-nested-in-a-different-event-type}

Al realizar consultas de acciones específicas, puede usar el tipo de evento principal, pero no uno al mismo nivel o inferior. Por ejemplo, las acciones están anidadas debajo de las vistas, y las acciones y los errores están al mismo nivel en la cadena jerárquica. Esto significa que puede consultar todas las acciones y errores que ocurrieron en una página determinada, pero no todas las acciones que tuvieron un tipo de error específico.

#### Búsqueda de ejemplo: Las 10 acciones principales que ocurrieron en `/` {#sample-search-the-top-10-actions-that-occurred-on}

Este ejemplo busca todos los nombres de vista dentro del tipo de evento de acciones y utiliza la vista de lista principal para ver las 10 acciones principales que ocurrieron en `/`, que representa la página de inicio.

{{< img src="real_user_monitoring/guide/understanding-rum-event-hierarchy/rum-top-ten-actions-1.png" alt="Búsqueda de ejemplo de las diez acciones principales que ocurrieron en la página de inicio." style="width:90%;">}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /es/account_management/billing/rum/#when-does-a-session-expire
[3]: /es/real_user_monitoring/setup/data_collected/?platform=browser#event-specific-attributes
[4]: /es/real_user_monitoring/setup/data_collected/?platform=browser#default-attributes
[5]: /es/real_user_monitoring/guide/send-rum-custom-actions/?tab=npm
[6]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[7]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser#manual-error-reporting
[8]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios#manually-report-errors