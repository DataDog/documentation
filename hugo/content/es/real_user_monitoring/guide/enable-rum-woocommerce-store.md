---
description: Configure el monitoreo de RUM en tiendas WooCommerce para rastrear el
  comportamiento del cliente, optimizar el rendimiento y mejorar las tasas de conversión
  de comercio electrónico.
further_reading:
- link: /real_user_monitoring/guide/rum-for-product-analytics/
  tag: Documentación
  text: Utilice RUM y Session Replay para Product Analytics
- link: /real_user_monitoring/guide/alerting-with-conversion-rates/
  tag: Documentación
  text: Alerting con tasas de conversión
title: Habilite RUM en su tienda WooCommerce
---
## Descripción general {#overview}

Comprender cómo interactúan los clientes con sus páginas web es crucial para el éxito de su tienda en línea.



Esta guía explica cómo puede configurar Real User Monitoring en su tienda basada en WordPress + WooCommerce.

## Configuración {#setup}

1. Inicie sesión en su panel de administración de WordPress.
2. En {{< ui >}}Plugins{{< /ui >}}, haga clic en {{< ui >}}Add New{{< /ui >}}.

   {{< img src="real_user_monitoring/guide/enable-rum-woocommerce-store/enable-rum-woocommerce-1.png" alt="Habilite RUM en su tienda WooCommerce" style="width:30%;">}}

3. Busque **WPCode** y haga clic en {{< ui >}}Install Now{{< /ui >}}.

   {{< img src="real_user_monitoring/guide/enable-rum-woocommerce-store/enable-rum-woocommerce-2.png" alt="Habilite RUM en su tienda WooCommerce" style="width:50%;">}}

4. Después de haber instalado WPCode, haga clic en {{< ui >}}Activate{{< /ui >}}.

   {{< img src="real_user_monitoring/guide/enable-rum-woocommerce-store/enable-rum-woocommerce-3.png" alt="Habilite RUM en su tienda WooCommerce" style="width:50%;">}}

5. Busque la sección {{< ui >}}Code Snippets{{< /ui >}} recién agregada en su menú de WordPress y haga clic en {{< ui >}}Header & Footer{{< /ui >}}.

   {{< img src="real_user_monitoring/guide/enable-rum-woocommerce-store/enable-rum-woocommerce-4.png" alt="Habilite RUM en su tienda WooCommerce" style="width:30%;">}}

6. Inicialice el Browser RUM SDK agregando el fragmento de código del SDK dentro de la sección {{< ui >}}Header{{< /ui >}} y guarde los cambios haciendo clic en el botón {{< ui >}}Save{{< /ui >}}. Para obtener más información sobre qué método de instalación elegir, consulte la [RUM Browser Monitoring documentation][1].

   {{< img src="real_user_monitoring/guide/enable-rum-woocommerce-store/enable-rum-woocommerce-5.png" alt="Habilite RUM en su tienda WooCommerce" >}}

## Comience a explorar {#start-exploring}

Una vez que haya inicializado el Browser RUM SDK, puede comenzar a usar Real User Monitoring con su tienda WooCommerce.

Por ejemplo, puede:

- Obtenga información valiosa sobre el comportamiento de sus clientes al
tomar decisiones basadas en datos para mejorar su tienda
- Aumente la conversión viendo grabaciones de sesiones enriquecidas en el navegador con [Session Replay][2] o
- [Genere métricas][3] a partir de esas sesiones recién capturadas

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/setup/install/?platform=browser
[2]: /es/session_replay/
[3]: /es/real_user_monitoring/measure_health_with_metrics/create_custom_metrics/