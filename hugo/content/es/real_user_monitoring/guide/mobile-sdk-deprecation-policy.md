---
description: Comprenda la política de obsolescencia de los SDK móviles de Datadog,
  incluidos los cronogramas, los períodos de soporte y la guía de migración para los
  SDK de RUM.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentación
  text: Visualice sus datos de RUM en el explorador
- link: /real_user_monitoring/guide/mobile-sdk-upgrade
  tag: Documentación
  text: Actualice su SDK móvil de Datadog
title: Política de obsolescencia de los SDK móviles de RUM
---
## Descripción general {#overview}

Datadog comprende la importancia de mantener un ecosistema de desarrollo móvil sólido y actualizado para usted. La siguiente política de obsolescencia móvil garantiza la mejora continua y la estabilidad de los SDK móviles de Datadog. Estas prácticas de obsolescencia se alinean con las mejores prácticas de la industria, al tiempo que garantizan un período de transición razonable para usted.

## Control de versiones {#versioning}
Los SDK móviles de Datadog siguen el [control de versiones semántico][1]. Un cambio en la versión principal indica un cambio que no es compatible con versiones anteriores en la API pública o en el comportamiento.

Al actualizar de una versión principal a la siguiente, es importante seguir de cerca las [guías de actualización del SDK][2].

## Ciclo de vida de las versiones principales del SDK {#lifecycle-of-major-sdk-versions}

### Lanzamiento de disponibilidad general (GA) {#general-availability-ga-release}

* **Fecha de inicio**: El lanzamiento de GA marca el momento en que una versión principal de un SDK se lanza oficialmente y queda disponible.
* **Nivel de soporte**: Durante la fase de GA, la versión principal cuenta con soporte completo, lo que incluye la adición de nuevas funciones y correcciones de errores.

### Fase de obsolescencia {#deprecation-phase}

* **Fecha de inicio**: La fase de obsolescencia comienza inmediatamente después del lanzamiento de la siguiente versión principal de disponibilidad general (GA).
* **Nivel de soporte**: En esta fase, el enfoque principal es corregir errores críticos y garantizar la estabilidad de la versión principal obsoleta. Aunque no se planean nuevas funciones, continuamos brindando soporte para problemas críticos.

### Fin de soporte (EOS) {#end-of-support-eos}

* **Fecha de inicio**: Seis meses después del lanzamiento de la siguiente versión principal de disponibilidad general (GA), comienza la fase de fin de soporte (EOS).
* **Nivel de soporte**: En esta fase, dejamos de proporcionar soporte para la versión principal que llegó al fin de soporte (EOS). No se lanzan correcciones de errores ni actualizaciones para la versión.

## Duración mínima de soporte {#minimum-support-duration}
Para garantizar un plazo razonable para las migraciones y permitir la planificación, garantizamos una duración mínima de soporte para cada versión principal. Esto significa que cada versión principal cuenta con soporte completo durante al menos seis meses después de su lanzamiento de disponibilidad general (GA).

Durante este periodo de soporte, proporcionamos nuevas funciones y correcciones de errores, además de abordar problemas críticos.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://semver.org/
[2]: /es/real_user_monitoring/guide/mobile-sdk-upgrade