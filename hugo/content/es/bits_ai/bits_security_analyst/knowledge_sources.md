---
description: Proporcione a Bits Security Analyst contexto sobre su organización, situaciones
  específicas y cómo su equipo maneja las investigaciones.
further_reading:
- link: /bits_ai/bits_security_analyst/investigate_signals
  tag: Documentación
  text: Investigue con Bits Security Analyst
title: Fuentes de conocimiento de Bits Security Analyst
---
## Descripción general {#overview}

Las fuentes de conocimiento le dan a Bits Security Analyst un contexto que no puede inferir de sus registros, como sus reglas de autorización, políticas, entorno y los procedimientos que sigue su equipo. Bits aplica este contexto durante las investigaciones, por lo que sus veredictos reflejan cómo funciona su organización.

## Agregue fuentes de conocimiento {#add-knowledge-sources}

Para administrar las fuentes de conocimiento, vaya a **Security** > **Settings** > **Bits Security Analyst** > [**Knowledge Sources**][1]. El contexto general de la organización y el contexto situacional se encuentran en la pestaña **Context**, y las habilidades se encuentran en la pestaña **Skills**.

### Tipos de conocimiento {#types-of-knowledge}

| Tipo | Se aplica a | Úselo para | Ejemplo |
| ---- | ---------- | ---------- | ------- |
| [Contexto general de la organización (bits.md)](#general-org-context-bitsmd) | Toda investigación | Hechos y reglas permanentes sobre su organización | "Datadog es una empresa de observabilidad y seguridad SaaS con oficinas en Nueva York y París. Los ingenieros acceden a la producción a través de la VPN corporativa." |
| [Contexto situacional](#situational-context) | Investigaciones donde el hecho es relevante | Hechos específicos, a menudo temporales | "El equipo rojo está realizando una prueba de penetración contra la cuenta de AWS de ensayo hasta el 31 de marzo." |
| [Habilidades](#skills) | Investigaciones donde el procedimiento es relevante, opcionalmente limitado por etiquetas de señal | Cómo investiga su equipo un tipo de señal | El procedimiento de su equipo para clasificar un correo electrónico de phishing reportado. |

### Contexto general de la organización (bits.md) {#general-org-context-bitsmd}

El contexto general de la organización consiste en instrucciones a nivel de organización que Bits aplica a todas las investigaciones. El contexto general de la organización puede tener hasta 10 000 caracteres. Si está agregando pasos de investigación desde sus SOP o playbooks y se acerca al límite, agréguelos como [habilidades](#skills) en su lugar.

1. En la página [**Knowledge Sources**][1], vaya a la pestaña **Context** y busque **General Org Context (Bits.md)**.
1. Haga clic en **Edit** para que el campo sea editable y luego realice sus cambios.
1. Haga clic en **Guardar**.

### Contexto situacional {#situational-context}

El contexto situacional son hechos específicos de la investigación que Bits aplica en situaciones concretas. Cada entrada puede tener hasta 1 000 caracteres.

1. En la página [**Knowledge Sources**][1], vaya a la pestaña **Context** y haga clic en **Create Context Entry**. En la ventana que se abre, ingrese:
   - **Title**: Un título breve para su entrada.
   - **Context description**: La información que desea que Bits tome en cuenta.
   - **Status**: Elija habilitar esta pieza de contexto o guardarla sin habilitarla.
   - **Expiration date** (opcional): Una fecha para que Bits deje de tomar en cuenta esta pieza de contexto.
1. Haga clic en **Crear entrada**.

### Habilidades {#skills}

Una habilidad le indica a Bits cómo investiga su equipo un tipo de señal, como los procedimientos operativos estándar (SOP) y los playbooks que sus analistas ya siguen. Bits considera las habilidades relevantes durante una investigación para decidir qué verificar. Cada habilidad puede tener hasta 30 000 caracteres.

#### Agregar una habilidad {#add-a-skill}

1. En la página [**Knowledge Sources**][1], vaya a la pestaña **Skills** y haga clic en **New Skill**.
1. Ingrese:
   - **Name**: Un nombre breve para la habilidad.
   - **Procedure**: Cómo investigar este tipo de señal. Puede pegarlo en el cuadro de texto o importarlo desde un archivo.
1. (Opcional) En **Signal tags**, añada etiquetas de clave y valor para limitar cuándo Bits puede considerar esta habilidad. Seleccione una **Key**, seleccione un **Value** y luego haga clic en **Add Tag**. Por ejemplo, `source:cloudtrail` limita la habilidad a señales de CloudTrail.
   - Utilice `*` como valor para que coincida con todos los valores de una clave.
   - Puede añadir hasta 20 etiquetas.
   - Sin etiquetas, Bits puede considerar la habilidad para cualquier señal.
1. Haga clic en **Add Skill**.

**Import File** admite archivos Markdown, PDF o DOCX.

Para desactivar una habilidad sin eliminarla, utilice su interruptor en la columna **Enabled**. Puede buscar en la tabla por nombre de habilidad o etiqueta.

## Ver cuándo Bits utiliza conocimiento en una investigación {#view-when-bits-uses-knowledge-in-an-investigation}

Cuando Bits aplica contexto situacional o habilidades en una investigación, aparecen en la sección **Organization context** en la parte superior de **Investigative steps** de la investigación.

Haga clic en **See Details** en una entrada para ver su contenido, quién la editó por última vez y cuándo, así como enlaces a:

- **Edit Context Entry**: Actualice la entrada directamente desde la investigación.
- **View in Knowledge Sources**: Abre la página Knowledge Sources en una nueva pestaña.

{{< img src="bits_ai/bits_security_analyst_knowledge_applied.png" alt="La sección Organization context de una investigación, que enumera una entrada de contexto situacional y tres habilidades aplicadas durante la investigación" style="width:100%;" >}}

El conocimiento en el que Bits se basa para llegar a su veredicto también aparece como evidencia clave en la **Conclusion** de la investigación.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/knowledge-sources