---
description: Configure Error Tracking para sus aplicaciones .NET MAUI.
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentación
  text: Comience con Error Tracking
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: Documentación
  text: Visualice los datos de Error Tracking en el Explorador
title: Informes de fallos y Error Tracking de .NET MAUI
---
## Descripción general {#overview}

Error Tracking procesa los errores recopilados del SDK de .NET MAUI, incluidas las excepciones de C# y los bloqueos nativos de iOS/Android.

Sus informes de fallos aparecen en [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Configuración {#setup}

Para habilitar los informes de bloqueos y Error Tracking de .NET MAUI, consulte [Haga un seguimiento de los errores y bloqueos][2].

Para la carga de símbolos y otros detalles avanzados de Error Tracking, consulte [Informes de bloqueos y Error Tracking de .NET MAUI][3].

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=maui
[3]: /es/error_tracking/frontend/mobile/maui/