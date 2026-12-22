---
description: Configure lo que Bits AI sabe sobre su organización, cómo se integra
  con sus herramientas y cómo lo utiliza su equipo.
further_reading:
- link: /bits_ai/
  tag: Documentación
  text: Descripción general de Bits AI
- link: /account_management/billing/ai_credits/
  tag: Documentación
  text: AI Credits
title: Bits AI Settings
---
## Descripción general {#overview}

Utilice Bits AI Settings para controlar lo que Bits sabe sobre su organización, cómo se conecta Bits a sus herramientas y cómo su equipo utiliza Bits.

Para abrir Bits AI Settings, vaya a [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][16]. Para encontrar una configuración específica, utilice la barra de búsqueda.

Para ver su propio uso de AI Credits durante el período de facturación actual, consulte {{< ui >}}My Bits Usage{{< /ui >}} en el menú de configuración.

## Configuración de conocimiento {#knowledge-settings}

La configuración de conocimiento le da a Bits contexto sobre su organización, para que Bits pueda usar su terminología, seguir sus convenciones y aprender del trabajo anterior.

### Bits.md {#bitsmd}

Bits.md es un archivo Markdown que proporciona a Bits contexto estructurado sobre su entorno. Úselo para agregar conocimiento específico del equipo, como convenciones de etiquetado, patrones arquitectónicos, términos del glosario y mejores prácticas de investigación. También puede indicarle a Bits cuándo usar los servidores MCP externos que conecte en [Integrations](#integrations). Este contexto ayuda a Bits a construir consultas más precisas y a utilizar los mismos términos que usa su equipo.

Puede configurar Bits.md en dos niveles:

- **Preferencias a nivel de usuario**: Instrucciones personales que adaptan cómo Bits le responde, como su preferencia de idioma.
- **Preferencias a nivel de organización**: Instrucciones que se aplican en toda su organización, como el contexto que es exclusivo de sus sistemas.

Bits.md se aplica solo a [Bits Chat][9] y [Bits Investigation][10]. Para cada nivel, elija si las instrucciones se aplican a las investigaciones, a Chat o a ambos. Bits también puede ayudarle a escribir o perfeccionar su Bits.md.

Para obtener más información, consulte [Bits.md][1].

### Habilidades {#skills}

Las habilidades son conocimientos de dominio e instrucciones reutilizables para Bits y otros agentes de IA. Las habilidades brindan a los agentes un contexto específico para la tarea, por lo que no necesita repetir la misma información en cada mensaje. Por ejemplo, cree una habilidad que describa su proceso de respuesta a incidentes o sus convenciones de propiedad de servicio.

Para obtener más información, consulte [Skills Library][2].

### Memorias {#memories}

Bits Investigation aprende de sus comentarios para mejorar futuras investigaciones. Bits selecciona memorias relevantes para aplicar correcciones pasadas, reutilizar consultas efectivas y priorizar los pasos de investigación.

Para obtener más información, consulte [Feedback and memories][3].

## Configuración de administración {#administration-settings}

La configuración de administración controla cómo se conecta Bits a sus herramientas y qué puede hacer Bits.

### Integrations {#integrations}

Integrations conecta Bits Investigation con sus datos de observabilidad y su código fuente. También puede conectar integraciones MCP personalizadas y listas para usar.

Para obtener más información, consulte [Integrations and Settings][4].

### Barreras de protección {#guardrails}

Las barreras de seguridad son reglas que controlan qué acciones de remediación puede realizar Bits en su infraestructura después de una investigación. Cada barrera de seguridad se aplica a las acciones y los recursos específicos que coinciden con su contexto. Por ejemplo, puede crear una barrera de seguridad que permita a Bits revertir implementaciones para `service:checkout` después de que alguien del equipo de finalización de compra apruebe la acción.

Para obtener más información, consulte [Bits Guardrails][5].

### Historial de acciones {#action-history}

El historial de acciones es un registro auditable de cada acción que ha realizado Bits. Para cada acción, puede ver sus detalles de ejecución, la barrera de seguridad que la cubrió y la investigación que condujo a ella.

Para obtener más información, consulte [Revisar historial de acciones][15].

### Uso de créditos {#credit-usage}

Use la configuración de uso de créditos para rastrear y controlar el uso de AI Credits de su organización. Los AI Credits se comparten entre Bits Chat, Bits Investigation, Bits Code, Bits Agent Builder y Bits Database Optimization.

Desde la [configuración de uso de créditos][17], puede:

- **Ver uso**: Vea un desglose del uso de [AI Credits][6] durante el período de facturación actual por usuario, equipo y agentes autónomos, y por producto de Bits. El uso que no proviene de una persona cuenta para {{< ui >}}Autonomous Agents{{< /ui >}}. Por ejemplo, las investigaciones activadas automáticamente cuentan para los agentes autónomos.
- **Establecer límites**: Establezca límites mensuales de AI Credits para su organización, para roles, para usuarios individuales y para cuentas de servicio. Establecer límites requiere el permiso `billing_edit`. Para obtener más información, consulte [Límites de AI Credits][12].
- **Enriquecer datos de facturación**: Use [{{< ui >}}Billing enrichment{{< /ui >}}][18] para agregar etiquetas a sus datos de uso de AI Credits. Por ejemplo, agregue una etiqueta de equipo o de centro de costos. Para obtener más información, consulte [Enriquecimiento de facturación][13].

Para recibir notificaciones antes de que los usuarios alcancen un límite, cree un monitor de métricas sobre las métricas de uso de AI Credits. Para obtener más información, consulte [Monitorear uso][14].

### Investigaciones de monitores heredados {#legacy-monitor-investigations}

Use [{{< ui >}}Legacy Monitor Investigations{{< /ui >}}][19] solo para administrar monitores para los cuales habilitó previamente investigaciones automáticas de forma individual. Para configurar nuevas investigaciones automáticas para uno o más monitores, [cree un contexto de Autonomous Ops][20].

Haga clic en {{< ui >}}Open Monitor Management{{< /ui >}} para ver o desactivar las investigaciones automáticas existentes. Estas investigaciones permanecen activas hasta que usted las deshabilite. No puede habilitar investigaciones automáticas para monitores adicionales desde esta página.

Para estos monitores, una investigación automática comienza cuando un monitor cambia al estado de alerta. Los cambios al estado de advertencia o sin datos, [renotificaciones](/monitors/notify/#renotify) y notificaciones de prueba no activan investigaciones automáticas.

### Avanzado {#advanced}

Utilice la configuración Avanzada para establecer límites de tasa para Bits Investigation. Para obtener más información, consulte [Configurar límites de tasa][8].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/bits_ai/bits_investigation/knowledge_sources/#bitsmd
[2]: /es/bits_ai/skills_library/
[3]: /es/bits_ai/bits_investigation/knowledge_sources/#feedback-and-memories
[4]: /es/bits_ai/bits_investigation/configure/
[5]: /es/bits_ai/bits_remediation/guardrails/
[6]: /es/account_management/billing/ai_credits/
[8]: /es/bits_ai/bits_investigation/configure/#configure-rate-limits
[9]: /es/bits_ai/bits_chat/
[10]: /es/bits_ai/bits_investigation/
[12]: /es/account_management/billing/ai_credit_limits/
[13]: /es/account_management/billing/ai_credits/#billing-enrichment
[14]: /es/account_management/billing/ai_credits/#monitor-usage
[15]: /es/bits_ai/bits_remediation/#review-action-history
[16]: https://app.datadoghq.com/bits/settings
[17]: https://app.datadoghq.com/bits/settings/usage
[18]: https://app.datadoghq.com/bits/settings/usage?tab=enrichment
[19]: https://app.datadoghq.com/bits/settings/legacy-monitor-investigations
[20]: /es/bits_ai/bits_autonomous_operations/#create-a-scope