---
further_reading:
- link: synthetics/bits_testing
  tag: Documentación
  text: Bits Testing
- link: synthetics/browser_tests
  tag: Documentación
  text: Configure una prueba de navegador
- link: real_user_monitoring/application_monitoring/browser
  tag: Documentación
  text: Supervisión de navegador de RUM
title: Genere pruebas Synthetic a partir de Session Replay
---
## Descripción general {#overview}

[Real User Monitoring (RUM)][1] le brinda visibilidad de extremo a extremo sobre la actividad y la experiencia en tiempo real de los usuarios individuales. Las [pruebas de navegador sintéticas][2] le permiten observar cómo funcionan sus sistemas y aplicaciones mediante solicitudes y acciones simuladas de todo el mundo.

{{< img src="synthetics/guide/rum_to_synthetics/bits_testing_from_replay.png" alt="El botón Generate a Test With Bits Testing en el panel de detalles de una sesión de Session Replay." style="width:70%" >}}

Puede activar un trabajo de [Bits Testing][7] para generar pruebas basadas en el resumen de una sesión de Session Replay.

## Genere una prueba a partir de un Session Replay {#generate-a-test-from-a-session-replay}

En el [RUM Explorer][3], filtre las sesiones que tengan [Session Replay][4] disponible y, a continuación, abra una que tenga un Session Summary en su panel de detalles. Haga clic en {{< ui >}}Generate a Test With Bits Testing{{< /ui >}}.

Bits Testing completa previamente la URL de inicio y el objetivo del trabajo a partir de la sesión.

{{< img src="synthetics/guide/rum_to_synthetics/bits_testing_start_discovery.png" alt="La tarjeta Bits Testing Start Discovery completada previamente con un objetivo y una URL de inicio generados a partir del resumen de una sesión de Session Replay." style="width:100%" >}}

Revise el trabajo completado previamente, ajuste su [ubicación, perfil y modo de revisión][8] y haga clic en {{< ui >}}Start Discovery{{< /ui >}}.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/
[2]: /es/synthetics/browser_tests
[3]: https://app.datadoghq.com/rum/sessions
[4]: /es/session_replay/
[7]: /es/synthetics/bits_testing/
[8]: /es/synthetics/bits_testing/#trigger-a-bits-testing-job