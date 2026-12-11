---
description: Utilice Feature Flags del lado del servidor con el rastreo de APM y Infrastructure
  Monitoring desactivados.
further_reading:
- link: /feature_flags/server/
  tag: Documentación
  text: Feature Flags del lado del servidor
- link: /agent/configuration/infrastructure-modes/
  tag: Documentación
  text: Modos de infraestructura del Agent
- link: /remote_configuration/
  tag: Documentación
  text: Remote Configuration
title: Configure Feature Flags con entrega mediante Agent sin rastreo de APM ni Infrastructure
  Monitoring
---
## Descripción general {#overview}

Para un nuevo despliegue, utilice las [guías de introducción a la entrega sin agente][5]. No requieren un Datadog Agent. Esta guía cubre los despliegues que mantienen la entrega mediante Agent.

Los Feature Flags del lado del servidor se pueden desplegar utilizando el SDK de Datadog y el Datadog Agent. De forma predeterminada, esta configuración también envía trazas de [APM][1] y datos de [Infrastructure Monitoring][2]. Para evaluar solo los marcadores, desactive ambos.

Con el rastreo de APM activado, puede comparar las tasas de error y la latencia de cada variante del marcador durante un despliegue canary, lo que le ayuda a detectar problemas antes de un lanzamiento completo.

Esta guía explica cómo desactivar el rastreo de APM y Infrastructure Monitoring.

## Requisitos previos {#prerequisites}

- **Datadog Agent**: [Instale el Agent][3]. Desactivar Infrastructure Monitoring requiere la versión 7.77.0 o posterior del Agent.
- **Remote Configuration**: La configuración de los marcadores llega a su servicio a través de [Remote Configuration][4]. Debe estar habilitada para su organización y para la clave de API que utiliza el Agent.
- **SDK compatible**: Configure su servicio para [Feature Flags del lado del servidor][5]. El rastreo se desactiva a través de la [configuración del SDK de Datadog][6], como se describe en los siguientes pasos.

## Configuración {#setup}

La configuración requiere dos cambios: uno en el Datadog Agent y otro en su servicio.

### Desactive Infrastructure Monitoring en el Datadog Agent {#disable-infrastructure-monitoring-on-the-datadog-agent}

Utilice la misma instalación del Agent que usa para APM. Establezca el modo de infraestructura en `none` con cualquiera de estas opciones:

- Variable de entorno: `DD_INFRASTRUCTURE_MODE=none`
Ajuste - `datadog.yaml`: `infrastructure_mode: none`

En este modo, el Agent no ejecuta comprobaciones de infraestructura ni envía métricas del sistema. Para obtener más información, consulte [Modos de infraestructura del Agent][7].

<div class="alert alert-warning">No desactive APM en el Agent (<code>DD_APM_ENABLED=false</code>). Su servicio obtiene la configuración de marcadores a través del puerto de trazas del Agent (<code>8126</code> de forma predeterminada). Si APM está desactivado en el Agent, ese puerto se cierra y cada evaluación de un marcador devuelve su valor predeterminado. Su servicio no envía ninguna traza porque usted desactiva el rastreo en la siguiente sección.</div>

### Desactive el rastreo y active los marcadores en el servicio {#disable-tracing-and-enable-feature-flags-on-the-service}

Establezca estas variables de entorno en el servicio:

{{< code-block lang="bash" >}}
DD_TRACE_ENABLED=false
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
DD_ENV=<YOUR_ENVIRONMENT>

# Required only if the Agent runs on a different host than the service
DD_AGENT_HOST=<AGENT_ADDRESS>
{{< /code-block >}}

`DD_TRACE_ENABLED=false` desactiva el rastreo, por lo que el servicio no envía trazas. El SDK sigue recibiendo la configuración de marcadores a través de Remote Configuration, por lo que la evaluación de marcadores sigue funcionando.

`DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` indica al SDK que obtenga la configuración de marcadores del Agent. Sin ella, los SDK compatibles utilizan de forma predeterminada la entrega sin agente, que no utiliza el Agent.

`DD_ENV` debe coincidir con uno de los entornos configurados para sus marcadores en Datadog. Si no coincide, los marcadores devuelven sus valores predeterminados.

Para un despliegue existente con configuraciones de habilitación heredadas, siga [Migrar una configuración existente de Remote Configuration][10].

## Verifique la configuración {#verify-the-setup}

Después de reiniciar el Agent y el servicio, confirme lo siguiente:

1. **Los marcadores se evalúan según lo esperado**: Evalúe un marcador que tenga una variante no predeterminada destinada al entorno del servicio. El servicio devuelve la variante destinada al entorno, no el valor predeterminado.
2. **El servicio no envía trazas**: En la vista Live Search de [Trace Explorer][9], filtre por el nombre del servicio y el entorno. No aparecen nuevos spans para el servicio.
3. **El Agent no envía métricas de infraestructura**: En [Infrastructure List][8], el servidor no informa métricas del sistema, como las de CPU o memoria.

Si cada marcador devuelve su valor predeterminado, confirme que APM esté habilitado en el Agent, que `DD_ENV` coincida con un entorno de marcadores y que el servicio pueda comunicarse con el Agent en el puerto `8126`.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/
[2]: /es/infrastructure/
[3]: /es/agent/
[4]: /es/remote_configuration/
[5]: /es/feature_flags/server/
[6]: /es/tracing/trace_collection/library_config/
[7]: /es/agent/configuration/infrastructure-modes/
[8]: https://app.datadoghq.com/infrastructure/hosts
[9]: https://app.datadoghq.com/apm/traces

[10]: /es/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup