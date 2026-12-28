---
description: Actúe sobre las investigaciones de Bits Security Analyst ajustando reglas
  ruidosas, ejecutando acciones de mitigación y utilizando flujos de trabajo de mitigación
  personalizados.
further_reading:
- link: /bits_ai/bits_security_analyst/configure#connect-services-for-mitigation-actions
  tag: Documentación
  text: Conecte servicios para acciones de mitigación
- link: /security/suppressions
  tag: Documentación
  text: Supresiones
title: Responda con Bits Security Analyst
---
## Descripción general {#overview}

Cuando Bits Security Analyst llega a un veredicto, sugiere cómo responder en la sección **Suggested Next Steps** de la investigación. Dependiendo de la señal, Bits puede sugerir:

- [Ajustar una regla ruidosa](#tune-noisy-rules), cuando una regla produce señales benignas repetidamente.
- [Ejecutar una acción de mitigación](#run-mitigation-actions), cuando una señal es sospechosa o maliciosa.
- [Ejecutar un flujo de trabajo de mitigación personalizado](#use-custom-mitigation-workflows) que su equipo haya definido, cuando el veredicto y la señal coinciden con su activador.

## Ajuste reglas ruidosas {#tune-noisy-rules}

Cuando una regla de detección produce investigaciones benignas repetidamente, Bits recomienda una supresión para esa regla. Cada recomendación muestra el patrón que coincidió, el razonamiento detrás de él y cuántas señales anteriores habría cubierto la supresión.

{{< img src="bits_ai/bits_security_analyst_example_tuning_suggestions_01.png" alt="La sección Rule Tuning Recommendations de una investigación, que incluye dos supresiones sugeridas con qué cambiar y por qué, cada una con un botón Create Suppression" style="width:100%;" >}}

### Aplique una recomendación de ajuste de reglas {#apply-a-rule-tuning-recommendation}

1. Dentro de una investigación, vaya a **Suggested Next Steps**.
1. Revise la recomendación, incluido el patrón coincidente y las señales que habría cubierto.
1. Haga clic en **+ Create Suppression**. Se abre una ventana con la supresión precargada a partir de la recomendación.
1. (Opcional) Edite la supresión antes de guardarla.
1. Guarde la supresión.

### Establezca el umbral de ajuste de reglas {#set-the-rule-tuning-threshold}

El umbral de ajuste de reglas establece qué parte del volumen de señales de una regla debe filtrar una supresión antes de que Bits la sugiera. De forma predeterminada, Bits sugiere una supresión de regla si filtra al menos el 5 % de las señales de la regla, y al menos 5 señales, en los últimos 30 días.

1. En Datadog, vaya a **Security** > **Settings** > **Bits Security Analyst** > [**Analyst Configuration**][3].
1. En **Rule Tuning Threshold**, seleccione **Minimum signals filtered**:
   - **Default**: 5 % o más
   - **Moderate**: 10 % o más
   - **Significant**: 25 % o más
   - **Major**: 50 % o más
   - **Custom**: Establezca su propio porcentaje
1. Haga clic en **Guardar**.

## Ejecutar acciones de mitigación {#run-mitigation-actions}

Cuando una señal es sospechosa o maliciosa, Bits presenta acciones de mitigación o remediación para que el usuario final las revise y ejecute dentro del panel de investigación.

Para ejecutar una acción, [conecte el servicio][1] donde se ejecuta.

### Ejecutar una acción de mitigación {#run-a-mitigation-action}

1. Dentro de una investigación, vaya a **Suggested Next Steps**.
1. Revise la acción recomendada y sus detalles prellenados, como el usuario o la dirección IP a la que apunta.
1. Haga clic en el botón de la acción recomendada para ejecutarla.
1. La investigación registra que la acción se ejecutó, quién la ejecutó y cuándo.

## Usar flujos de trabajo de mitigación personalizados {#use-custom-mitigation-workflows}

Los flujos de trabajo de mitigación le permiten incorporar sus propios flujos de trabajo de [Workflow Automation][2] en Bits Security Analyst. Cuando el veredicto de una investigación y la señal coinciden con el activador de un flujo de trabajo, Bits ofrece ese flujo de trabajo en la sección **Suggested Next Steps** de la investigación.

Para administrar los flujos de trabajo de mitigación, vaya a **Security** > **Settings** > **Bits Security Analyst** > **Mitigation Workflows**.

### Crear un flujo de trabajo de mitigación {#create-a-mitigation-workflow}

1. En la página **Mitigation Workflows**, haga clic en **New Mitigation Workflow**.
1. En el campo **Mitigation workflow name**, ingrese un nombre.
1. En **Trigger**, elija cuándo Bits ofrece el flujo de trabajo:
   - **Verdict**: Los veredictos a los que se aplica el flujo de trabajo, como **Suspicious or malicious**.
   - **Signals**: Seleccione **All signals** o **Matching tags** para ofrecer el flujo de trabajo solo para señales con etiquetas específicas, como `source:cloudtrail`.
1. En **Workflow**, haga clic en **Clone existing workflow**. En la ventana **Choose existing workflow**, busque o seleccione uno de sus flujos de trabajo de Security. Los flujos de trabajo sugeridos aparecen en la parte superior de la lista. Haga clic en **Copy This Workflow**.

   Bits copia el flujo de trabajo en el activador de Bits Security Analyst. Su flujo de trabajo original no cambia.
1. Haga clic en **Create Mitigation Workflow**.

La copia obtiene el acceso del flujo de trabajo original, con usted agregado como editor. Para administrar quién puede ejecutarlo, abra el flujo de trabajo en [Workflow Automation][2].

### Ejecutar un flujo de trabajo de mitigación {#run-a-mitigation-workflow}

1. Abra una investigación con un veredicto y una señal coincidentes, y vaya a **Suggested Next Steps**.
1. Revise el flujo de trabajo sugerido y luego haga clic en **Run**.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/bits_ai/bits_security_analyst/configure#connect-services-for-mitigation-actions
[2]: /es/actions/workflows
[3]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/analyst-configuration