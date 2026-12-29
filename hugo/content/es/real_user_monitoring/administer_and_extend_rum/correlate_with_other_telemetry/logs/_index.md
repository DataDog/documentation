---
algolia:
  tags:
  - rum logs
aliases:
- /es/real_user_monitoring/correlate_with_other_telemetry/logs/
description: Correlacione eventos de RUM con registros para obtener visibilidad completa
  de los problemas de frontend y backend en toda su pila de aplicaciones.
further_reading:
- link: https://www.datadoghq.com/blog/real-user-monitoring-with-datadog/
  tag: Blog
  text: Real User Monitoring
- link: /logs/guide/ease-troubleshooting-with-cross-product-correlation/
  tag: Guía
  text: Facilite la resolución de problemas con la correlación entre productos
title: Correlacione RUM y registros de frontend
---
## Descripción general {#overview}

La integración de RUM con Logs le permite tener visibilidad completa del estado de su aplicación.

{{< img src="real_user_monitoring/correlate_rum_and_logs/rum_browser_logs.png" alt="Registros del navegador en una acción de RUM" style="width:100%;" >}}

Utilice datos de frontend de RUM, así como información de backend, infraestructura y registros para identificar problemas en cualquier parte de su pila y comprender lo que experimentan sus usuarios.

Para comenzar a enviar eventos de RUM a Datadog, consulte [Configurar RUM][1].

## ¿Cómo se correlaciona RUM con los registros? {#how-is-rum-correlated-with-logs}

Los registros y los eventos de RUM se correlacionan automáticamente. Los [atributos compartidos][2] como `session_id` y `view.id` mantienen los registros y los eventos de RUM vinculados, incluso cuando los muestrea o filtra de manera diferente.

Para obtener más información, consulte [Facturación de RUM y Session Replay][3]. 
Para **Browser Logs**, [haga coincidir la configuración de RUM Browser SDK y Logs SDK][4] para correlacionarlos.

## Instrucciones de configuración {#setup-instructions}

Para acceder a las páginas de configuración de Logs, siga los enlaces a continuación según su plataforma:

{{< card-grid card_width="200" >}}
  {{< image-card href="/logs/log_collection/javascript" src="integrations_logos/javascript_large.svg" alt="Navegador" >}}
  {{< image-card href="/logs/log_collection/android" src="integrations_logos/android_large.svg" alt="Android" >}}
  {{< image-card href="/logs/log_collection/ios" src="integrations_logos/ios_large.svg" alt="iOS" >}}
  {{< image-card href="/logs/log_collection/flutter/" src="integrations_logos/flutter_large.svg" alt="Flutter" >}}
  {{< image-card href="/logs/log_collection/reactnative" src="integrations_logos/react-native_large.svg" alt="React Native" >}}
  {{< image-card href="/logs/log_collection/kotlin_multiplatform" src="integrations_logos/kotlin-multiplatform_large.svg" alt="Kotlin Multiplatform" >}}
  {{< image-card href="/logs/log_collection/cpp" src="integrations_logos/cpp_large.svg" alt="C++" >}}
  {{< image-card href="/logs/log_collection/roku" src="integrations_logos/roku_large.svg" alt="Roku" >}}
  {{< image-card href="/logs/log_collection/unity" src="integrations_logos/rum-unity_large.svg" alt="Unity" >}}
  {{< image-card href="/logs/log_collection/maui" src="integrations_logos/maui_large.svg" alt=".NET MAUI" >}}
{{< /card-grid >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/setup/
[2]: /es/logs/guide/ease-troubleshooting-with-cross-product-correlation/#correlate-frontend-products
[3]: /es/account_management/billing/rum/#how-do-you-view-logs-from-the-browser-collector-in-rum
[4]: /es/logs/log_collection/javascript/#initialization-parameters