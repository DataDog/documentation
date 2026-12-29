---
description: Enseñe a Bits Maintenance cómo su equipo realiza las actualizaciones
  con instrucciones de actualización y gestione las memorias que registra a partir
  de sus respuestas.
further_reading:
- link: /bits_ai/bits_maintenance/
  tag: Documentación
  text: Bits Maintenance
- link: /bits_ai/bits_maintenance/setup/
  tag: Documentación
  text: Configurar Bits Maintenance
- link: /bits_ai/bits_maintenance/campaigns_plans/
  tag: Documentación
  text: Campañas y planes de Bits Maintenance
- link: /containers/monitoring/
  tag: Documentación
  text: Container Monitoring
title: Instrucciones de actualización y memorias
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="¡Únase a la vista previa!" >}}
Bits Maintenance está en versión preliminar. Utilice este formulario para solicitar acceso.
{{< /callout >}}

Utilice las instrucciones de actualización y las memorias para enseñar a [Bits Maintenance][1] cómo trabaja su equipo. Bits utiliza esta información al desarrollar [campañas y planes][2] para su equipo.

## Instrucciones de actualización {#upgrade-instructions}

Proporcione instrucciones de actualización a Bits Maintenance para enseñarle cómo su equipo realiza las actualizaciones, como quién hace qué, en qué orden y qué repositorios o flujos de trabajo utilizar.

Bits Maintenance tiene instrucciones de actualización predeterminadas, las cuales combina con las instrucciones que usted proporciona para crear campañas de actualización. Vea las instrucciones predeterminadas en {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Upgrade Instructions{{< /ui >}} > {{< ui >}}View Default Instructions{{< /ui >}}.

### Agregar instrucciones de actualización {#add-upgrade-instructions}

Para agregar instrucciones de actualización:
1. Navegue a {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Upgrade Instructions{{< /ui >}}.
1. Haga clic en {{< ui >}}Create Instructions{{< /ui>}}.
1. Complete los campos:
    - {{< ui >}}Instructions name{{< /ui>}}: Ingrese un identificador para estas instrucciones de actualización.
    - {{< ui >}}Match upgrades by tags (optional){{< /ui>}}: Para definir el contexto de aplicación de estas instrucciones de actualización a clústeres, proyectos, espacios de nombres o entornos específicos, seleccione una o más etiquetas. Deje vacío para aplicar a todas las actualizaciones.
    - {{< ui >}}Your runbook{{< /ui>}}: Describa su proceso de actualización, como quién hace qué, en qué orden y qué repositorios o flujos de trabajo utilizar.
1. Haga clic en {{< ui >}}Create Draft for Review{{< /ui >}}.
    - Bits Maintenance convierte las instrucciones que ingresó en una plantilla de plan.

{{< img src="bits_ai/maintenance/upgrade_instructions.png" alt="Un conjunto de instrucciones de actualización llamado Platform Component Upgrades, que muestra pasos integrados y personalizados agrupados en las secciones Before the upgrade y Upgrade changes and merge gates" style="width:100%;" >}}

## Memorias {#memories}

A medida que Bits Maintenance crea o ejecuta un plan, puede hacer una pausa para plantearle una pregunta. Si selecciona {{< ui >}}Remember this answer{{< /ui >}} al responder, Bits registra su respuesta como una memoria para que no tenga que responder la misma pregunta de nuevo.

Para ver las memorias que Bits ha recopilado, o para eliminar una memoria, navegue a {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Memories{{< /ui>}}.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/bits_ai/bits_maintenance/
[2]: /es/bits_ai/bits_maintenance/campaigns_plans/