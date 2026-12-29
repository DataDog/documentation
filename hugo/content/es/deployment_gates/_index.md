---
algolia:
  tags:
  - cd gates
aliases:
- /es/deployment_gates/explore
description: Reduzca los incidentes de implementación evaluando monitores y Watchdog
  Faulty Deployment Detection durante un despliegue, para que su canalización pueda
  detener los lanzamientos cuando se detecten regresiones.
further_reading:
- link: /deployment_gates/setup
  tag: Documentación
  text: Configure Deployment Gates
- link: https://www.datadoghq.com/blog/deployment-gates/
  tag: Blog
  text: Detecte incidentes y pause automáticamente las implementaciones defectuosas
    con Deployment Gates
- link: continuous_delivery
  tag: Documentación
  text: Aprenda sobre Continuous Delivery Visibility
- link: continuous_delivery/deployments
  tag: Documentación
  text: Aprenda a configurar CD Visibility
- link: https://www.datadoghq.com/blog/deployment-gates/
  tag: Blog
  text: Detecte incidentes y pause automáticamente las implementaciones defectuosas
    con Datadog Deployment Gates
title: Puertas de despliegue
---
Un Deployment Gate es un punto de control automatizado entre sus etapas de implementación. Durante un despliegue en producción, el gate verifica el estado del servicio utilizando señales que Datadog ya recopila. Cuando una [regla](#rules) falla, el gate devuelve un veredicto de error para que su canalización pueda pausar el despliegue. Esto ayuda a evitar que los errores y otros problemas lleguen a una base de usuarios más amplia.

Cuando un gate falla, la página [{{< ui >}}Evaluations{{< /ui >}}][5] muestra la versión implementada, las reglas fallidas y por qué falló cada regla. Puede seguir las trazas asociadas para comenzar a investigar el problema.

{{< img src="/deployment_gates/evaluations_rule_failure.png" alt="La página Deployment Gates Evaluations con un panel lateral que muestra la evaluación fallida de una regla de monitor." style="width:100%" >}}

Para obtener instrucciones de configuración, consulte [Configurar Deployment Gates][3].

## Cómo funcionan los Deployment Gates {#how-deployment-gates-work}

Un Deployment Gate evalúa una o más [reglas](#rules) para decidir si una implementación debe continuar. Se define para un servicio determinado y, opcionalmente, un entorno.

Después de recibir el veredicto de una [evaluación](#evaluations) de gate, su canalización de implementación decide qué hacer a continuación; por ejemplo, detener la implementación o realizar una reversión.

### Dónde se almacenan las configuraciones de gate {#where-gate-configurations-are-stored}

Una configuración de Deployment Gate puede ser:

- **Inline**: El gate se define en el código junto con su configuración de implementación. La configuración del gate se envía con cada solicitud de evaluación. No hay configuración en Datadog.
  - Para crear un gate inline, consulte [Configurar Deployment Gates inline][8].
- **Preconfigurado**: El gate se crea y almacena en Datadog.
  - Para crear un gate preconfigurado, consulte [Configurar Deployment Gates preconfigurados][9].

## Reglas {#rules}

Existen dos tipos de reglas: [reglas de monitor](#monitor-rules) y [reglas de Watchdog Faulty Deployment Detection](#watchdog-faulty-deployment-detection-rules). Un solo gate puede combinar múltiples reglas de diferentes tipos.

Cada regla observa los indicadores de salud durante un período de evaluación configurable de hasta 2 horas.

Para configurar cada tipo de regla, consulte las secciones de Reglas de [Configurar Deployment Gates inline][10] y [Configurar Deployment Gates preconfigurados][11].

### Reglas de monitores {#monitor-rules}

Una regla de monitor verifica el estado de uno o más [monitores][1] que ya haya configurado en Datadog. Seleccione monitores con una [consulta de búsqueda](#monitor-search-queries) o una lista de monitores específicos.

Una regla de monitor falla si cualquier monitor que evalúa está en estado `ALERT` o `NO_DATA` en cualquier momento durante el período de evaluación. También falla si no hay nada que evaluar (por ejemplo, la consulta no coincide con ningún monitor o todos los monitores coincidentes están silenciados), si un ID de monitor específico no existe en su organización o si la regla incluye más de 300 monitores.

{{% collapse-content title="Consultas de búsqueda de monitores" level="h4" id="monitor-search-queries" %}}
Las consultas de búsqueda de monitores utilizan la [sintaxis de búsqueda de monitores][4]. Puede filtrar por etiquetas estáticas (`service:transaction-backend`), etiquetas en la consulta del monitor (`scope:"service:transaction-backend"`) o etiquetas de [agrupación de monitores][6] (`group:"service:transaction-backend"`).

<div class="alert alert-info">Los filtros de etiquetas estáticas (como <code>env</code> o <code>team</code>) y <code>scope</code> los filtros seleccionan qué monitores evaluar, incluidos todos sus grupos. Un <code>group</code> filtro también limita la evaluación a los grupos coincidentes en cada monitor, de modo que las alertas de otros grupos no hagan que la regla falle.</div>

Ejemplos de consultas:

- `env:prod service:transaction-backend`
- `env:prod (service:transaction-backend OR group:"service:transaction-backend" OR scope:"service:transaction-backend")`
- `tag:"use_deployment_gates" team:payment`
- `tag:"use_deployment_gates" AND (NOT group:("team:frontend"))`
{{% /collapse-content %}}

<br>

### Reglas de Watchdog Faulty Deployment Detection {#watchdog-faulty-deployment-detection-rules}

Una regla de [Watchdog Faulty Deployment Detection][2] (FDD) compara la versión desplegada con versiones anteriores del mismo servicio. La regla falla si el análisis detecta nuevos tipos de errores o aumentos significativos en las tasas de error en cualquier [recurso][7].

Las reglas FDD admiten servicios instrumentados con APM que establecen la etiqueta `version` mediante [Unified Service Tagging][13]. Los servicios marcados como `database` o `inferred service` no son compatibles. Para definir el contexto del análisis, puede enumerar los recursos que desea incluir o excluir (como los puntos finales de baja prioridad).

La regla ejecuta un análisis independiente para cada valor de [etiqueta principal adicional][12], además de un análisis agregado. Para analizar solo un valor de etiqueta principal, especifíquelo como `primary_tag` en los atributos de la solicitud de evaluación.

## Evaluaciones {#evaluations}

Una evaluación es una ejecución única de las reglas de un gate frente a una implementación específica. Su canalización solicita una evaluación de gate y Datadog devuelve inmediatamente un ID de evaluación. La evaluación finalmente se resuelve en `pass` o `fail`.

Las evaluaciones tanto de gates inline como de gates preconfigurados aparecen en la página [{{< ui >}}Evaluations{{< /ui >}}][5].

### Modos de evaluación {#evaluation-modes}

Existen dos modos de evaluación: [dry run](#dry-run-mode) y [activo](#active-mode). Puede configurar el modo de evaluación por separado en cada gate y en cada regla. El modo determina si sus veredictos afectan su implementación.

#### Modo dry run {#dry-run-mode}

Utilice el modo dry run para ver qué implementaciones se pausarían y por qué, mientras las implementaciones continúan como de costumbre.

El veredicto de un gate en modo dry run se registra en [{{< ui >}}Evaluations{{< /ui >}}][5], pero no afecta su implementación. Es decir, un gate en modo dry run siempre devuelve `pass` a su canalización. El veredicto de una regla en modo dry run no cuenta para el veredicto del gate asociado.

#### Modo activo {#active-mode}

Utilice el modo activo cuando esté listo para que su flujo de trabajo se pause cuando falle una verificación requerida.

Un gate activo devuelve su veredicto real (`pass` o `fail`) a su canalización. El veredicto de una regla activa cuenta para el veredicto del gate asociado.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/monitors/
[2]: /es/watchdog/faulty_deployment_detection/
[3]: /es/deployment_gates/setup
[4]: /es/monitors/manage/search/
[5]: https://app.datadoghq.com/ci/deployment-gates/evaluations
[6]: /es/monitors/manage/#triggered-monitors
[7]: /es/tracing/services/resource_page/
[8]: /es/deployment_gates/setup/inline
[9]: /es/deployment_gates/setup/preconfigured
[10]: /es/deployment_gates/setup/inline/#rules
[11]: /es/deployment_gates/setup/preconfigured/#rules
[12]: /es/tracing/guide/setting_primary_tags_to_scope/?tab=helm#add-additional-primary-tags-in-datadog
[13]: /es/getting_started/tagging/unified_service_tagging/