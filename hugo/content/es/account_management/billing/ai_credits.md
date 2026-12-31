---
aliases:
- /es/bits_ai/ai_credits/
description: Comprenda cómo funcionan los AI Credits, qué productos los consumen,
  los modelos de precios y cómo administrar el uso para su organización.
further_reading:
- link: /account_management/billing/ai_credit_limits/
  tag: Documentación
  text: Límites de crédito de IA
- link: /bits_ai/bits_chat/
  tag: Documentación
  text: Bits Chat
- link: /bits_ai/bits_code/
  tag: Documentación
  text: Bits Code
- link: /bits_ai/bits_investigation/
  tag: Documentación
  text: Bits Investigation
- link: /actions/agents/
  tag: Documentación
  text: Bits Agent Builder
- link: /bits_ai/bits_remediation/
  tag: Documentación
  text: Bits Remediation
- link: /synthetics/bits_testing/
  tag: Documentación
  text: Bits Testing
title: AI Credits
---
## Descripción general {#overview}

Los AI Credits son la forma en que Datadog mide y factura el uso de sus productos de IA. Un AI Credit representa una unidad de trabajo inteligente realizada por un producto de IA de Datadog.

Utilice esta página para comprender qué productos consumen AI Credits, cómo funcionan los precios, cómo realizar un seguimiento del uso y cómo controlar el acceso para su organización.

## Productos de IA facturados en AI Credits {#ai-products-billed-in-ai-credits}

Los siguientes productos consumen AI Credits:

| Producto | Qué hace |
|---|---|
| [Bits Chat][1] | Busque y analice telemetría, cree paneles y notebooks, e inspeccione monitores con lenguaje natural. |
| [Bits Investigation][3] | Investigue alertas automáticamente, correlacione telemetría, identifique las causas raíz, resuma el impacto y aplique medidas correctivas. |
| [Bits Code][2] | Convierta el contexto de Datadog en soluciones más rápidas mediante la generación, revisión y depuración de código asistidas por IA. |
| [Bits Agent Builder][4] | Cree agentes de IA personalizados que automaticen flujos de trabajo de alto valor, como la respuesta a incidentes y la elaboración de informes personalizados. |
| [Bits Database Optimization][11] | Revise e implemente las optimizaciones de consultas de bases de datos identificadas por Bits AI. |
| [Bits Remediation][12] | Solucione problemas directamente desde Datadog mediante acciones correctivas automatizadas sujetas a controles de seguridad. |
| [Bits Testing][13] | Explore su aplicación para identificar los recorridos críticos de los usuarios y generar pruebas Synthetic que cierren las brechas de cobertura. |

## Precios {#pricing}

Consulte la [página de precios de Datadog][5] para conocer las tarifas actuales. Los AI Credits están disponibles en tres niveles de precios y puede usar cualquier combinación.

| Nivel de precios | Cómo funciona |
|---|---|
| Annual Commit | Compromiso de 12 meses, facturado mensualmente. Los créditos se compran en paquetes de 500 por mes. |
| Monthly Commit | Mes a mes, sin compromiso anual. Los créditos se compran en paquetes de 500 por mes. |
| On-Demand | Sin compromiso. Se factura mensualmente según el uso real. |

### Ciclo de facturación {#billing-cycle}

Los AI Credits se restablecen el primer día de cada mes calendario, a las 00:00 UTC. Los créditos Commit no utilizados no se transfieren al mes siguiente.

### Excedentes {#overages}

Si su uso supera su compromiso Commit mensual, los créditos adicionales se facturan automáticamente a la tarifa On-Demand.

## Controles de administrador {#admin-controls}

El seguimiento del uso y el acceso al producto se administran en [**Plan & Usage > AI Credits**][6]. Desde allí, los administradores pueden:

- **Ver el uso**: Vea el consumo de créditos del mes actual, desglosado por producto de IA.
- **Habilitar o deshabilitar productos de IA impulsados por AI Credits**: Un único interruptor a nivel de organización controla todos los productos de IA impulsados por AI Credits. Cuando están deshabilitados, los usuarios aún pueden ver las interfaces de los productos y ver resultados anteriores, pero las nuevas solicitudes están bloqueadas.

{{< img src="account_management/billing/view-ai-credit-usage.png" alt="La página AI Credits muestra el interruptor AI Products habilitado, una sección Cost Overview y una sección Usage Overview con un gráfico de barras desglosado por los AI Credits de Bits Agent Builder, Bits Chat, Bits Code y Bits Investigations." >}}

Para limitar el consumo de AI Credits a nivel de organización, rol, usuario o cuenta de servicio, consulte [AI Credit Limits][8].

En Bits Chat, una respuesta en modo {{< ui >}}Turbo{{< /ui >}} puede consumir hasta el doble de AI Credits que una respuesta en modo {{< ui >}}Standard{{< /ui >}}. El uso de Turbo cuenta para los mismos límites de AI Credits que el resto del uso de Bits Chat. Consulte la sección [Turbo mode][14] de la página de Bits Chat.

### Deshabilitar productos específicos {#disable-specific-products}

Todos los productos de AI Credits están habilitados de forma predeterminada con Datadog Standard Role. Para deshabilitar productos específicos, elimine los siguientes permisos por usuario o rol:

| Producto | Permiso |
|---|---|
| [Bits Chat][1] | Bits Chat Access |
| [Bits Investigation][3] | Bits Investigations Write |
| [Bits Code][2] | Bits Code Write |
| [Bits Agent Builder][4] | Bits Agent Builder Write, Bits Agent Builder Run |
| [Bits Testing][13] | Synthetics Write\* |

\***Nota**: Eliminar el permiso Synthetics Write también impide que el usuario cree, edite o elimine pruebas Synthetic.

Para administrar los permisos, vaya a [**Organization Settings > Roles**][7], seleccione un rol y cambie el estado del permiso correspondiente.

## Enriquecimiento de facturación {#billing-enrichment}

El enriquecimiento de facturación agrega etiquetas al uso de AI Credits de un usuario desde una [tabla de referencia][9], utilizando la dirección de correo electrónico del usuario como clave de unión. Por ejemplo, agregue etiquetas como `vp_name` o `director_name` para desglosar el uso de AI Credits según su estructura organizacional.

Para configurar el enriquecimiento de facturación:

1. Cree una [tabla de referencia][9] que contenga una columna de direcciones de correo electrónico de usuario, además de cualquier otra columna que desee exponer como etiquetas.
2. En [**Bits AI > AI Credits Management > Billing Enrichment**][10], active **Enable billing enrichment**.
3. Seleccione la **Reference table**, la **Email matching column** que Datadog usa para la unión y las **Enrichment columns** que desea exponer como etiquetas. Deje las columnas de enriquecimiento vacías para incluir todas las columnas.

Datadog agrega etiquetas de la tabla de referencia al uso que procesa después de que usted habilita el enriquecimiento de facturación. El uso registrado antes de ese momento no se enriquece.

## Monitorear el uso {#monitor-usage}

| Producto | Métrica | Descripción |
|---|---|---|
| [Bits Chat][1] | `datadog.estimated_usage.bits_chat.ai_credits` | AI Credits consumidos por Bits Chat. |
| [Bits Investigation][3] | `datadog.estimated_usage.bits_investigation.ai_credits` | AI Credits consumidos por Bits Investigation. |
| [Bits Code][2] | `datadog.estimated_usage.bits_code.ai_credits` | AI Credits consumidos por Bits Code. |
| [Bits Agent Builder][4] | `datadog.estimated_usage.bits_agent_builder.ai_credits` | AI Credits consumidos por Bits Agent Builder. |
| [Bits Testing][13] | `datadog.estimated_usage.bits_testing.ai_credits` | AI Credits consumidos por Bits Testing. |

Cada métrica cubre un producto, mientras que la página [**AI Credits Management**][10] muestra el total de todos los productos. Estas métricas son estimaciones. Para el uso facturado, utilice [**Plan & Usage > AI Credits**][6].

**Nota:** La página AI Credits Management muestra el uso solo de la organización en la que ha iniciado sesión. En una organización principal, las métricas `datadog.estimated_usage.*.ai_credits` también incluyen el uso de organizaciones secundarias, etiquetadas con `child_org_name`. Para ver el uso de métricas solo para la organización actual, filtre las métricas en `child_org_name:self`.

## Disponibilidad {#availability}

AI Credits están disponibles para todos los clientes de Datadog, excepto:

Clientes de - **FedRAMP**, para quienes no se admiten los productos de AI Credit.
- Clientes que han optado explícitamente por no usar las funciones de IA a través de su equipo de cuentas.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/bits_ai/bits_chat/
[2]: /es/bits_ai/bits_code/
[3]: /es/bits_ai/bits_investigation/
[4]: /es/actions/agents/
[5]: https://www.datadoghq.com/pricing/?site=us&product=ai-credits#products
[6]: https://app.datadoghq.com/billing/ai-credits
[7]: https://app.datadoghq.com/account/login?next=%2Forganization-settings%2Froles
[8]: /es/account_management/billing/ai_credit_limits/
[9]: /es/reference_tables/
[10]: https://app.datadoghq.com/bits-ai/ai-credits-management
[11]: /es/database_monitoring/bits_database_optimization/
[12]: /es/bits_ai/bits_remediation/
[13]: /es/synthetics/bits_testing/
[14]: /es/bits_ai/bits_chat/#turbo-mode