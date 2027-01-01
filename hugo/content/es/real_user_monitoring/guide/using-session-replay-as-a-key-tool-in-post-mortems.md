---
description: Aproveche Session Replay para el análisis post-mortem a fin de reproducir
  visualmente errores y documentar investigaciones de incidentes de manera efectiva.
further_reading:
- link: https://www.datadoghq.com/blog/analyze-user-experience-frustration-signals-with-rum/
  tag: blog
  text: Detecte los puntos de dolor del usuario con las señales de frustración de
    Datadog
- link: https://docs.datadoghq.com/notebooks/
  tag: documentación
  text: Notebooks
title: Uso de Session Replay como herramienta clave en post-mortems
---
## Descripción general {#overview}

Session Replay cierra la brecha entre el análisis de usuario y la reproducción visual de errores. Esta guía presenta un ejemplo de cómo los desarrolladores pueden aprovechar Session Replay como ayuda visual para documentar análisis post-mortem.

## Use RUM para identificar qué tan extendido está un problema de usuario {#use-rum-to-identify-how-widespread-a-user-issue-is}

En este ejemplo, notamos que muchos usuarios se quejaban de tener un problema al hacer clic en el botón {{< ui >}}Checkout{{< /ui >}}. Después de investigar el [panel de señales de frustración de RUM][1], confirmamos en el RUM Explorer que hubo casi 3.000 casos de este tipo de error en solo una semana:

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/identify-widespread-user-issue-1.png" alt="Use RUM para identificar cuántas instancias de un tipo de error ocurrieron en una semana" style="width:100%;">}}

## Vea el problema del usuario en una Session Replay {#watch-the-user-issue-in-a-session-replay}
Después de hacer clic en una sesión de la consulta anterior, podemos ver una Session Replay para observar este error en vivo y ver qué hicieron los usuarios antes y después:

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/watch-user-issue.png" alt="Revise la experiencia del usuario con el problema en una Session Replay" style="width:100%;">}}

## Compartir en un notebook {#share-to-a-notebook}
Para asegurar que otros miembros del equipo que investigan este problema puedan ver este contexto, podemos compartir esta Session Replay en particular en un notebook mediante el botón de compartir:

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/share-to-notebook.png" alt="Comparta el video de Session Replay guardándolo en un notebook de post-mortem" style="width:60%;">}}

Al enviar la Session Replay a un notebook, podemos añadir comentarios, analizar otros datos de telemetría de este incidente y documentar nuestro post-mortem.

**Nota**: Hay una plantilla para notebooks de post-mortem disponible [aquí][2].

## Documentación del post-mortem {#documenting-the-post-mortem}
Después de compartir la reproducción en un notebook, podemos comenzar a documentar la investigación.

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/document-the-post-mortem.png" alt="En Notebooks, añada contexto sobre el comportamiento en la reproducción, incluya gráficos apropiados o etiquete a las partes interesadas en un comentario" style="width:100%;">}}

Podemos añadir contexto sobre el comportamiento en la reproducción e incluir gráficos apropiados para representar mejor el problema, como el número total de usuarios afectados.

Además, al agregar un comentario en Notebooks, podemos etiquetar a las partes interesadas que deberían revisarlo. En este caso, hemos etiquetado al gerente de producto responsable de esta función para confirmar que se ha agregado una corrección al backlog.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/blog/analyze-user-experience-frustration-signals-with-rum/
[2]: https://app.datadoghq.com/notebook/template/7/postmortem-ir-xxxx-outage-name