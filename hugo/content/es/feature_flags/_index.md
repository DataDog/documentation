---
description: Obtenga información sobre los marcadores en Datadog.
further_reading:
- link: https://www.datadoghq.com/blog/experiments
  tag: Blog
  text: Mida el impacto comercial de cada cambio de producto con Datadog Experiments
- link: https://www.datadoghq.com/blog/guardrail-metrics
  tag: Blog
  text: Utilice métricas de protección y deje de supervisar manualmente sus lanzamientos
- link: /getting_started/feature_flags/
  tag: Documentación
  text: Primeros pasos con Feature Flags
- link: /feature_flags/use_cases/
  tag: Documentación
  text: Casos de uso de Feature Flags
- link: /feature_flags/concepts/
  tag: Documentación
  text: Conozca los conceptos básicos de los Feature Flags
- link: /feature_flags/client/
  tag: Documentación
  text: Configure los Feature Flags para aplicaciones del lado del cliente
- link: /feature_flags/server/
  tag: Documentación
  text: Configure los Feature Flags para aplicaciones del lado del servidor
- link: /feature_flags/implementation_patterns/
  tag: Documentación
  text: Explore los patrones de implementación de Feature Flags
- link: /feature_flags/guide/migrate_from_launchdarkly
  tag: Guía
  text: Migre sus Feature Flags desde LaunchDarkly
- link: /feature_flags/guide/migrate_from_statsig
  tag: Guía
  text: Migre sus Feature Flags desde Statsig
- link: /feature_flags/guide/headless_cms
  tag: Guía
  text: Integre Feature Flags con un CMS headless
title: Feature Flags
---
## Descripción general {#overview}

Datadog Feature Flags es el producto de gestión de marcadores de Datadog. Usted crea marcadores en Datadog, entrega la configuración de los marcadores a los SDK de Datadog Feature Flags y evalúa las variantes en su aplicación a través de las API de Datadog u OpenFeature.

Los Feature Flags de Datadog están basados en el estándar [OpenFeature](https://openfeature.dev/docs/reference/intro/), una especificación de código abierto y neutral respecto al proveedor para las API de Feature Flags. Si es nuevo en los conceptos de OpenFeature como proveedores, contexto de evaluación y hooks, consulte la [documentación de conceptos de OpenFeature](https://openfeature.dev/docs/category/concepts).

Los marcadores le permiten activar y desactivar funciones, realizar pruebas A/B/n, implementar gradualmente nuevas funcionalidades y personalizar las experiencias de los usuarios sin necesidad de realizar implementaciones de código extensas. Con los marcadores, puede permitir que su equipo realice cambios dinámicos, itere rápidamente y ofrezca mejores experiencias de usuario.

Si sus marcadores son administrados por LaunchDarkly, Split, ConfigCat u otro proveedor y solo desea que Datadog registre las variantes evaluadas en RUM, consulte [RUM Feature Flag Tracking](/real_user_monitoring/enrich_rum_data/track_feature_flags/) en su lugar.

Utilice un SDK del lado del cliente cuando el marcador se evalúe en un navegador, una aplicación móvil o un cliente de juego. Utilice un SDK del lado del servidor cuando el marcador se evalúe en un servicio de backend. Las versiones compatibles del SDK de servidor reciben la configuración directamente de Datadog de forma predeterminada o a través de Agent Remote Configuration cuando se selecciona explícitamente. Consulte [Fuentes de configuración del SDK de servidor][1].

### Credenciales de un vistazo {#credentials-at-a-glance}

| Credencial | Utilizado por | Dónde va | ¿Sensible? |
| --- | --- | --- | --- |
| Token de cliente | SDK de navegador, móvil y juegos | Configuración de la aplicación cliente | No — seguro para incluir en código de cliente público |
| ID de aplicación | SDKs de cliente respaldados por navegador y RUM | Configuración de la aplicación cliente | No — identificador público |
| Clave de API | SDK de servidor y el Datadog Agent | Configuración de la aplicación para la entrega sin agente; configuración del Agent para Remote Configuration | Sí: mantener solo en el lado del servidor |

No coloque claves de API en aplicaciones de navegador, móviles o de juegos.

### Contexto de evaluación y telemetría {#evaluation-context-and-telemetry}

Los atributos de contexto de evaluación son los valores planos de cadena, número y booleano que Datadog utiliza para las reglas de segmentación y la asignación a grupos en los despliegues. Establezca un `targetingKey` estable, como un ID de usuario, ID de sesión o ID de dispositivo, para que los despliegues porcentuales sean consistentes.

La telemetría de Feature Flags incluye eventos de exposición, métricas de evaluación de marcadores y correlación opcional con RUM, dependiendo del SDK y la configuración.

## Automatice los eventos de los marcadores {#automate-feature-flag-events}

Utilice las [automatizaciones de Feature Flags][2] para ejecutar flujos de trabajo cuando se creen, habiliten, deshabiliten o archiven marcadores, y cuando cambien los despliegues, las aprobaciones o las reglas de segmentación. Por ejemplo, envíe una notificación cuando se pause un despliegue o se deshabilite un marcador.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/feature_flags/concepts/configuration_sources/
[2]: /es/feature_flags/concepts/workflow_automation/