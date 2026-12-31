---
description: Establezca límites mensuales de AI Credits a nivel de organización, de
  rol, de usuario o de cuenta de servicio.
further_reading:
- link: /account_management/billing/ai_credits/
  tag: Documentación
  text: AI Credits
title: Límites de crédito de IA
---
## Descripción general {#overview}

Los administradores de la organización pueden establecer topes mensuales de uso de AI Credits para la organización, los roles y los usuarios individuales. Se aplica un límite predeterminado por usuario a cada usuario, y los administradores pueden reemplazarlo para usuarios individuales. Los administradores también pueden establecer límites para cuentas de servicio individuales. Los Créditos de IA se comparten entre [Bits Chat][1], [Bits Investigation][2], [Bits Code][3], [Bits Agent Builder][4] y [Bits Database Optimization][13].

## Permisos {#permissions}

Para ver y establecer límites de AI Credits, un usuario necesita el [`billing_edit` permiso][6].

## Dónde establecer límites {#where-to-set-limits}

Los límites de AI Credits se configuran en [**Bits AI > AI Credits Management**][5].

## Tipos de límites {#types-of-limits}

Puede configurar los siguientes tipos de límites mensuales:

| Tipo de límite | Descripción |
|---|---|
| Límite para toda la organización | Establece un tope al uso total de AI Credits en toda la organización durante el mes. No se establece ningún límite para toda la organización de forma predeterminada. |
| Límite predeterminado por usuario | Establece un tope al uso mensual de AI Credits para cada usuario que no esté cubierto por un límite basado en roles o una anulación. |
| Límite basado en roles | Establece un tope al uso mensual de AI Credits para cada usuario con un [rol][11] determinado. |
| Anulación por usuario | Establece un límite mensual personalizado para un usuario individual y reemplaza cualquier límite basado en roles o límite predeterminado por usuario que se le aplique. |
| Anulación de cuenta de servicio | Establece un límite mensual personalizado para una [cuenta de servicio][12] individual. |

## Cómo se aplican los límites {#how-limits-are-applied}

Cuando se aplica más de un límite, Datadog los verifica en el siguiente orden:

| Verificación | Usuarios | Cuentas de servicio |
|---|---|---|
| Se aplica siempre | Límite de la organización | Límite de la organización |
| Orden de prioridad | 1. Anulación por usuario<br>2. Límite basado en roles más alto<br>3. Límite predeterminado por usuario | 1. Anulación de cuenta de servicio |

Dentro del límite de la organización, Datadog aplica el primer límite en el orden de prioridad que esté establecido y omite el resto.

- Aumentar un límite desbloquea a los usuarios que alcanzaron el límite anterior. Reducir un límite bloquea a los usuarios cuyo uso ya excede el nuevo valor.
- Cuando un usuario o la organización alcanza un límite, los usuarios afectados no pueden usar Bits Chat, Bits Investigation, Bits Code, Bits Agent Builder ni Bits Database Optimization. Un banner muestra la fecha de restablecimiento.
- Cuando se alcanza un límite, las solicitudes para iniciar una investigación a través de la [API de Bits AI][7] devuelven HTTP `429` con el código de error `AI_CREDITS_EXHAUSTED`. Un `429` con el código de error `INVESTIGATION_RATE_LIMIT_EXCEEDED` significa que se alcanzó un [límite de tasa de investigación][8] en su lugar.

### Cuentas de servicio {#service-accounts}

Datadog reporta el uso de la [cuenta de servicio][12] por separado del uso del usuario. Las cuentas de servicio no tienen un límite predeterminado. Los límites basados en roles y el límite predeterminado por usuario no se aplican a las cuentas de servicio, incluso si una cuenta de servicio tiene un rol con un límite.

### Ejemplos {#examples}

#### Cómo el límite de la organización restringe el uso total {#how-the-organization-limit-caps-total-usage}

Estos ejemplos muestran cómo el límite de la organización y el límite por usuario se combinan para limitar el uso total facturable en una organización de 20 usuarios. En la segunda fila, los límites por usuario suman más que el límite de la organización, por lo que el límite de la organización se convierte en el tope efectivo.

| Límite de la organización | Límite por usuario | Usuarios | Uso hipotético máximo | Máximo de AI Credits facturables | Resultado |
|---|---|---|---|---|---|
| 2000 AI Credits | 50 AI Credits por usuario | 20 | 50 × 20 = 1000 AI Credits | 1000 AI Credits | Cada usuario puede usar hasta 50 AI Credits sin otras restricciones. |
| 2,000 Créditos de IA | 200 Créditos de IA por usuario | 20 | 200 × 20 = 4,000 Créditos de IA<sup>*</sup> | 2,000 Créditos de IA | Cada usuario puede usar hasta 200 Créditos de IA hasta que se alcance el límite de 2,000 Créditos de IA para toda la organización. |
| No establecido | 200 AI Credits por usuario | 20 | 200 × 20 = 4000 AI Credits | 4000 AI Credits | Cada usuario puede usar hasta 200 AI Credits sin otras restricciones. |

<sup>*</sup> Un límite de organización configurado actúa como el tope para la organización, independientemente de la suma de los límites hipotéticos por usuario.

#### Qué límite se aplica a un usuario {#which-limit-applies-to-a-user}

En esta organización, el límite del rol Standard es de 200 AI Credits y el límite del rol Admin es de 400 AI Credits. Cada fila muestra un usuario diferente y el límite que se le aplica, según el orden de prioridad en la sección [Cómo se aplican los límites](#how-limits-are-applied).

| Anulación por usuario | Roles del usuario | Límite predeterminado por usuario | Límite aplicado | Por qué |
|---|---|---|---|---|
| 50 AI Credits | Standard y Admin | 100 AI Credits | 50 AI Credits | La anulación se verifica primero, por lo que se aplica aunque sea menor que ambos límites de rol. |
| Ninguno | Standard y Admin | 100 AI Credits | 400 AI Credits | Sin una anulación, se aplica el más alto de los límites de rol del usuario. |
| Ninguno | Standard | 100 AI Credits | 200 AI Credits | Sin anulación, se aplica el límite del rol Standard. |
| Ninguno | Ningún rol con límite | 100 AI Credits | 100 AI Credits | Sin anulación ni límite de rol, se aplica el límite predeterminado por usuario. |
| Ninguno | Ningún rol con límite | No establecido | Límite de la organización | Sin un límite configurado a nivel de usuario, el usuario solo está limitado por el límite de la organización. |

## Atribución de uso {#usage-attribution}

La atribución determina qué límite se aplica a una unidad determinada de uso de IA y a quién se atribuye el gasto de AI Credits. El uso que no proviene de una persona se atribuye a **Autonomous Agents**. Dentro de ese total, el uso de cada cuenta de servicio también se desglosa individualmente.

| Producto | Atribución |
|---|---|
| [Bits Chat][1] | Todo el uso de Bits Chat, incluidos los chats dentro de una investigación, se acumula en la dirección de correo electrónico del usuario que interactúa con Bits Chat. |
| [Bits Investigation][2] | Las investigaciones iniciadas manualmente se acumulan en la dirección de correo electrónico del usuario que inició la acción.<br>Las investigaciones iniciadas a través de la API se acumulan en el usuario o la cuenta de servicio propietaria de la clave de API y cuentan para los límites de esa cuenta.<br>Las investigaciones activadas automáticamente (por ejemplo, desde un monitor que se dispara) se acumulan en **Autonomous Agents**. |
| [Bits Code][3] | Todo el uso de Bits Code se acumula en la dirección de correo electrónico del usuario que interactúa con Bits Code. |
| [Bits Agent Builder][4] | Las ejecuciones de Agent para flujos de trabajo se acumulan en la identidad indicada en la configuración [{{< ui >}}Run as{{< /ui >}}][14] del flujo de trabajo: {{< ui >}}Owner{{< /ui >}}, {{< ui >}}Initiator{{< /ui >}} (el usuario que activó la ejecución) o {{< ui >}}Service Account{{< /ui >}}.<br>Las ejecuciones de Agent que utilizan una cuenta de servicio se acumulan en **Autonomous Agents** y cuentan para los límites de esa cuenta de servicio. Su uso también se desglosa por cuenta de servicio individual. |

## Reciba alertas antes de alcanzar un límite {#get-alerted-before-reaching-a-limit}

Para recibir notificaciones antes de que los usuarios alcancen su límite, utilice las [métricas de uso][10] de AI Credits, agrupadas por `user_handle`, en un [monitor de métricas][9].

## Concesiones de crédito temporales {#temporary-credit-grants}

Los usuarios que se acerquen a su límite mensual de AI Credit pueden solicitar un aumento temporal desde la vista personal de uso de AI Credit. Cada solicitud requiere una justificación.

Los administradores pueden habilitar notificaciones para nuevas solicitudes y especificar los destinatarios de correo electrónico y los canales de Slack que las recibirán.

Datadog notifica al solicitante cuando una concesión aprobada aumenta su límite. La concesión vence al inicio del siguiente mes de uso y se aplica el límite mensual estándar del usuario. Para enviar o gestionar solicitudes mediante programación, utilice los endpoints de preview de la [Usage Metering API][15].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/bits_ai/bits_chat/
[2]: /es/bits_ai/bits_investigation/
[3]: /es/bits_ai/bits_code/
[4]: /es/actions/agents/
[5]: https://app.datadoghq.com/bits-ai/ai-credits-management
[6]: /es/account_management/rbac/permissions/#billing-and-usage
[7]: /es/api/latest/bits-ai/
[8]: /es/bits_ai/bits_investigation/configure/#configure-rate-limits
[9]: /es/monitors/types/metric/
[10]: /es/account_management/billing/ai_credits/#monitor-usage
[11]: /es/account_management/rbac/
[12]: /es/account_management/org_settings/service_accounts/
[13]: /es/database_monitoring/bits_database_optimization/
[14]: /es/actions/workflows/access_and_auth/#workflow-identity
[15]: /es/api/latest/usage-metering/