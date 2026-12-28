---
description: Comparta datos y vistas entre múltiples organizaciones de Datadog mediante
  Cross-Org Visibility, Shared Dashboards y Organization Groups.
further_reading:
- link: /account_management/multi_organization/
  tag: Documentación
  text: Gestión de cuentas de múltiples organizaciones
- link: /dashboards/sharing/
  tag: Documentación
  text: Compartir dashboards
- link: /dashboards/sharing/shared_dashboards/#embedded-shared-dashboards
  tag: Documentación
  text: Incrustación de Dashboard
title: Uso compartido entre organizaciones
---
## Descripción general {#overview}

Si su empresa utiliza [múltiples organizaciones de Datadog][1], necesita compartir datos o vistas entre ellas. Un equipo de Observabilidad central puede necesitar una vista unificada del estado en todas las organizaciones. Un ejecutivo puede querer un único panel que muestre métricas de negocio de múltiples divisiones. Una adquisición puede necesitar integrarse gradualmente sin fusionar organizaciones de inmediato.

Esta sección cubre los mecanismos disponibles para compartir entre organizaciones y cuándo usar cada uno.

## Cross-Org Visibility {#cross-org-visibility}

[Cross-Org Visibility][2] le permite consultar y mostrar datos de múltiples organizaciones secundarias en paneles de una organización conectada (normalmente la organización principal). Esto es útil para la generación de informes centralizada sin necesidad de que los usuarios cambien entre organizaciones.

### Casos de uso {#use-cases}

- **Paneles de Observabilidad central o SRE** que muestran el estado del sistema en todas las organizaciones en una sola vista
- **Informes ejecutivos** con métricas agregadas entre divisiones o subsidiarias
- **Integración posterior a la adquisición** donde los datos de la organización adquirida deben ser visibles junto con los datos existentes antes de una migración completa

### Cómo funciona {#how-it-works}

La Visibilidad entre organizaciones le permite crear widgets de panel que extraen datos de organizaciones conectadas. Los datos permanecen en su organización fuente, lo que significa que se consultan en el momento de la representación, no se copian. Los usuarios que ven el panel necesitan acceso a la organización donde reside el panel, pero no necesitan cuentas en las organizaciones fuente.

### Limitaciones {#limitations}

- Cross-Org Visibility está disponible para paneles. No todos los productos de Datadog admiten consultas entre organizaciones.
- El rendimiento de las consultas puede diferir de las consultas de una sola organización, particularmente para grandes agregaciones en muchas organizaciones.
- Los controles de acceso a los datos dentro de la organización fuente siguen aplicándose: los usuarios no pueden compartir datos a los que no tienen acceso. Si un conjunto de datos está restringido en la organización fuente, permanece restringido cuando se consulta entre organizaciones.
- Cross-Org Visibility requiere configuración por parte de su equipo de cuenta de Datadog. Comuníquese con su Gerente de éxito del cliente para habilitarla.

## Shared Dashboards {#shared-dashboards}

[Shared Dashboards][3] le permite dar acceso a paneles individuales a usuarios fuera de su organización de Datadog, incluso a quienes no tienen una cuenta de Datadog.

### Uso compartido público {#public-sharing}

Puede generar una URL pública para cualquier panel, haciéndolo visible para cualquier persona con el enlace. Esto es útil para:

- Páginas de estado o pantallas operativas visibles para partes interesadas externas
- Integración de paneles en wikis o portales internos que no requieren autenticación de Datadog
- Compartir una vista específica con un cliente o socio

Las URL públicas se pueden revocar en cualquier momento. Proporcionan acceso de solo lectura al panel tal como fue configurado. Los espectadores no pueden navegar a otras páginas de Datadog ni editarlas.

### Uso compartido solo por invitación {#invite-only-sharing}

Para los casos en los que desee compartir un panel sin exponerlo a la internet abierta, puede restringir el acceso a direcciones de correo electrónico o dominios de correo electrónico específicos. Los invitados acceden al panel a través de un enlace enviado a su correo electrónico, sin necesidad de una cuenta de Datadog.

### Paneles integrados {#embedded-dashboards}

Los Dashboards se pueden [integrar][4] en aplicaciones o portales externos, o incluso en los paneles de Datadog de otra organización, mediante iframes. Esto es útil para integrar vistas de Datadog en herramientas internas, portales de clientes o plataformas ITSM. Los paneles integrados heredan los mismos controles de acceso que los paneles compartidos.

## Organization Groups {#organization-groups}

Para las empresas con muchas organizaciones de Datadog, [Organization Groups][5] proporciona una capa de gobernanza en toda su implementación multi-org. Organization Groups le permite administrar políticas, configuraciones y controles de acceso de forma centralizada y distribuirlos a las organizaciones secundarias, lo que reduce la necesidad de configurar cada organización individualmente.

Si su empresa administra muchas organizaciones y tiene dificultades para mantener una configuración uniforme, comuníquese con su equipo de cuenta de Datadog para obtener más información sobre Organization Groups.

## Recomendaciones {#recommendations}

- **Utilice Cross-Org Visibility para paneles centralizados.** Si su equipo directivo o de operaciones necesita una vista unificada de todas las organizaciones, Cross-Org Visibility es la opción adecuada. No proporcione a los usuarios cuentas en organizaciones a las que no necesiten acceder directamente.
- **Sea deliberado con el uso compartido público.** Los paneles compartidos con URL públicas son potentes, pero conllevan riesgos. Revise periódicamente qué paneles se comparten públicamente y revoque las URL que ya no sean necesarias.
- **Utilice el uso compartido solo por invitación para paneles confidenciales.** Si el panel contiene datos que no deberían ser accesibles públicamente, restrinja el acceso a direcciones de correo electrónico o dominios específicos en lugar de utilizar una URL pública.
- **Planifique la gobernanza entre organizaciones.** Si administra muchas organizaciones, utilice Organization Groups para reducir las diferencias de configuración y centralizar la gestión de políticas.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/multi_organization/
[2]: /es/account_management/org_settings/cross_org_visibility/
[3]: /es/dashboards/sharing/
[4]: /es/dashboards/sharing/shared_dashboards/#embedded-shared-dashboards
[5]: /es/account_management/organization_groups/