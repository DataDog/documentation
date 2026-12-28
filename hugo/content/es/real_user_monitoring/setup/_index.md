---
description: 'Configure Real User Monitoring: cree una aplicación, instale el SDK
  de Datadog y habilite el módulo RUM.'
further_reading:
- link: /real_user_monitoring/setup/enable_rum/advanced_configuration/
  tag: Documentación
  text: Configuración avanzada
- link: /real_user_monitoring/guide/
  tag: Documentación
  text: Guías de RUM
- link: https://www.datadoghq.com/blog/static-web-application-monitoring-best-practices/
  tag: Blog
  text: Mejores prácticas para el seguimiento de aplicaciones web estáticas
- link: https://www.datadoghq.com/blog/progressive-web-application-monitoring/
  tag: Blog
  text: Mejores prácticas para el seguimiento de aplicaciones web progresivas
title: Configure RUM
---
{{< learning-center-callout header="Pruebe \"Introducción a Real User Monitoring (RUM)\" en el Centro de aprendizaje" btn_title="Inscríbase ahora" btn_url="https://learn.datadoghq.com/courses/intro-to-rum" hide_image="false" >}}
  Aprenda los fundamentos de Real User Monitoring, incluyendo cómo instrumentar su aplicación y usar los datos de RUM para mejorar la experiencia del usuario.
{{< /learning-center-callout >}}

## Descripción general {#overview}

Real User Monitoring (RUM) recopila datos sobre cómo los usuarios reales experimentan sus aplicaciones web y móviles. Configure RUM en tres pasos: cree una aplicación, instale e inicialice el SDK de Datadog y habilite el módulo RUM para comenzar a recopilar datos.

## Pasos de configuración {#setup-steps}

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/setup/create_application/" >}}
    <h3>1. Create a RUM Application</h3>
    Create a RUM application in Datadog to generate the application ID and client token your SDK uses to send data.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/setup/install/" >}}
    <h3>2. Install and Initialize the Datadog SDK</h3>
    Add the Datadog SDK to your application and initialize it.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/setup/enable_rum/" >}}
    <h3>3. Enable the Datadog RUM Module</h3>
    Enable the RUM module to start collecting sessions, errors, and performance data.
    {{< /nextlink >}}
{{< /whatsnext >}}

## Instale el SDK para su plataforma {#install-the-sdk-for-your-platform}

Después de [crear una aplicación de RUM](/real_user_monitoring/setup/create_application/), seleccione su plataforma para ir a las instrucciones de instalación correspondientes:

{{< card-grid card_width="210" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=browser" src="integrations_logos/javascript_large.svg" alt="Navegador" title="Navegador" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=android" src="integrations_logos/android_large.svg" alt="Android" title="Ecosistema Android" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=ios" src="integrations_logos/ios_large.svg" alt="Apple" title="Ecosistema Apple" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=flutter" src="integrations_logos/flutter_large.svg" alt="Flutter" title="Flutter" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=react_native" src="integrations_logos/react-native_large.svg" alt="React Native" title="React Native" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=kotlin_multiplatform" src="integrations_logos/kotlin-multiplatform_large.svg" alt="Kotlin Multiplatform" title="Kotlin Multiplatform" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=cpp" src="integrations_logos/cpp_large.svg" alt="C++" title="C++" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=electron" src="integrations_logos/rum-electron_large.svg" alt="Electron" title="Electron" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=roku" src="integrations_logos/roku_large.svg" alt="Roku" title="Roku" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=unity" src="integrations_logos/rum-unity_large.svg" alt="Unity" title="Unity" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=maui" src="integrations_logos/maui_large.svg" alt=".NET MAUI" title=".NET MAUI" >}}
{{< /card-grid >}}

## Capacidades y soporte de plataforma {#capabilities-and-platform-support}

El SDK de Android soporta el ecosistema Android, incluyendo Android TV, Android Automotive OS y Amazon Fire OS. El SDK de iOS soporta el ecosistema Apple, incluyendo iOS, iPadOS, tvOS, watchOS y visionOS.

**Nota**: El SDK de Datadog para Flutter no es compatible con macOS, Windows o Linux.

La siguiente tabla muestra qué capacidades de RUM son compatibles en cada plataforma:

| Característica | Navegador | Ecosistema Android | Ecosistema Apple | Flutter | React Native | Kotlin Multiplatform | C++ | Electron | Roku | Unity | .NET MAUI | Notas |
|---------|---------|-------------------|-----------------|---------|--------------|----------------------|-----|----------|------|-------|-----------|-------|
| Enviar registros a Datadog | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |
| Rastreo distribuido de solicitudes de red | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | - **Roku** solo puede rastrear algunos tipos de solicitudes HTTP.<br> - **Unity** utiliza un contenedor alrededor de `UnityWebRequest` para realizar el rastreo de solicitudes. |
| Seguimiento de vistas y acciones | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | - Todas las acciones rastreadas en **Flutter Web** se registran como `custom`.<br> - **C++**, **Roku** y **Unity** solo admiten el seguimiento manual de acciones.<br> - **C++** y **Roku** solo admiten el seguimiento manual de vistas. |
| Seguimiento de indicadores de funcionalidad y de lanzamientos | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |  |  | {{< X >}} |  |  |
| Error Tracking and source mapping | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |
| Crash tracking, symbolication, and deobfuscation | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |
| Detener sesiones (monitoreo de quioscos) | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} |  |
| Seguimiento de eventos en vistas web |  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |  |  |  |  | - **Ecosistema Apple**: No disponible en tvOS o watchOS.<br> - **Navegador**: Instale el SDK de navegador en las páginas web que su aplicación móvil muestra en vistas web. |
| Monitor platform-specific vitals | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  | {{< X >}} | {{< X >}} |  |
| Seguimiento de contexto global y atributos en registros | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  | {{< X >}} | {{< X >}} | **Electron** adjunta atributos de usuario y cuenta a los registros del renderizador. El contexto global establecido en el proceso principal se aplica solo a los eventos de RUM. Para agregar contexto global a los registros, establézcalo con el SDK de registros de navegador en cada renderizador. |
| Rastreo del lado del cliente |  | {{< X >}} | {{< X >}} |  |  |  |  |  |  |  |  |  |
| Session Replay | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  |  | {{< X >}} | - **Ecosistema Apple**: Solo iOS.<br> - **Flutter** Session Replay está en versión preliminar. |
| Frustration signals | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  |  | {{< X >}} | Solo parcialmente compatible con aplicaciones **móviles**. |
| Monitoreo de WebSocket | {{< X >}} |  |  |  |  |  |  |  |  |  |  | El monitoreo de WebSocket en el **navegador** está en versión preliminar. Consulte [Seguimiento de conexiones WebSocket][5]. |

## Supported endpoints for SDK domains {#supported-endpoints-for-sdk-domains}

Todo el tráfico de los SDK de Datadog se transmite a través de SSL (443 por defecto) a los siguientes dominios:

| Site | Site URL |
|------|-----------------------------------------------|
| US1  | `https://browser-intake-datadoghq.com`        |
| US3  | `https://browser-intake-us3-datadoghq.com`    |
| US5  | `https://browser-intake-us5-datadoghq.com`    |
| EU1  | `https://browser-intake-datadoghq.eu`         |
| US1-FED  | `https://browser-intake-ddog-gov.com`     |
| US2-FED  | `https://browser-intake-us2-ddog-gov.com` |
| AP1  | `https://browser-intake-ap1-datadoghq.com`    |
| AP2  | `https://browser-intake-ap2-datadoghq.com`    |
| UK1  | `https://browser-intake-uk1-datadoghq.com`    |

### Puntos de conexión adicionales para Remote Configuration {#additional-endpoints-for-remote-configuration}

Cuando [Remote Configuration][4] está habilitada, los SDK para navegador y dispositivos móviles obtienen su configuración de un subdominio `sdk-configuration.` del origen de ingesta estándar:

| Sitio | URL de Remote Configuration |
|------|--------------------------|
| US1  | `https://sdk-configuration.browser-intake-datadoghq.com` |
| US3  | `https://sdk-configuration.browser-intake-us3-datadoghq.com` |
| US5  | `https://sdk-configuration.browser-intake-us5-datadoghq.com` |
| EU1  | `https://sdk-configuration.browser-intake-datadoghq.eu` |
| US1-FED | `https://sdk-configuration.browser-intake-ddog-gov.com` |
| US2-FED | `https://sdk-configuration.browser-intake-us2-ddog-gov.com` |
| AP1  | `https://sdk-configuration.browser-intake-ap1-datadoghq.com` |
| AP2  | `https://sdk-configuration.browser-intake-ap2-datadoghq.com` |
| UK1  | `https://sdk-configuration.browser-intake-uk1-datadoghq.com` |

Si utiliza un [proxy][2] o tiene una [Política de Seguridad de Contenido (CSP)][3], permita también estos `sdk-configuration.` dominios. En iOS y Android, la configuración de proxy del SDK también se aplica a las solicitudes de Remote Configuration. En el navegador, el parámetro de inicialización `proxy` no se aplica a las solicitudes de Remote Configuration, por lo que el navegador debe poder acceder directamente al dominio `sdk-configuration.`.

### Additional endpoints for Browser Profiling {#additional-endpoints-for-browser-profiling}

Cuando [Browser Profiling][1] está habilitado, el SDK también contacta a una API de cuota para determinar si el perfilado está permitido para la sesión actual. Esto utiliza un `quota.` subdominio del origen de ingesta estándar:

| Site | Quota API URL |
|------|-----------------------------------------------------------|
| US1  | `https://quota.browser-intake-datadoghq.com`             |
| US3  | `https://quota.browser-intake-us3-datadoghq.com`         |
| US5  | `https://quota.browser-intake-us5-datadoghq.com`         |
| EU1  | `https://quota.browser-intake-datadoghq.eu`              |
| US1-FED  | `https://quota.browser-intake-ddog-gov.com`          |
| US2-FED  | `https://quota.browser-intake-us2-ddog-gov.com`      |
| AP1  | `https://quota.browser-intake-ap1-datadoghq.com`         |
| AP2  | `https://quota.browser-intake-ap2-datadoghq.com`         |
| UK1  | `https://quota.browser-intake-uk1-datadoghq.com`         |

Si utiliza un [proxy][2] o tiene una [Política de Seguridad de Contenido (CSP)][3], permita también estos `quota.` dominios. Consulte la página [Configuración de Browser Profiling][1] para obtener más detalles.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=browser
[2]: /es/real_user_monitoring/guide/proxy-rum-data
[3]: /es/integrations/content_security_policy_logs
[4]: /es/real_user_monitoring/remote_configuration/
[5]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser#track-websocket-connections