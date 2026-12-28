---
aliases:
- /es/llm_observability/improve/experiments/
- /es/llm_observability/experiments_preview
- /es/llm_observability/experiments/
description: Una descripción general de la función de Offline Experiments de Agent
  Observability.
further_reading:
- link: /llm_observability/guide/offline_experiments
  tag: Documentación
  text: Configure y utilice Agent Observability Offline Experiments
- link: https://www.datadoghq.com/blog/llm-experiments/
  tag: Blog
  text: Cree y haga un seguimiento de experimentos de LLM con Datadog
- link: https://www.datadoghq.com/blog/llm-otel-semantic-convention
  tag: Blog
  text: Datadog LLM Observability admite de forma nativa las convenciones semánticas
    de GenAI de OpenTelemetry
- link: https://www.datadoghq.com/blog/manage-ai-cost-and-performance-with-datadog/
  tag: Blog
  text: 'Impulsar el ROI de la IA: cómo Datadog conecta el costo, el rendimiento y
    la infraestructura para que usted pueda escalar de manera responsable'
- link: https://www.datadoghq.com/blog/llm-observability-at-datadog-nlq
  tag: Blog
  text: Cómo redujimos nuestro tiempo de depuración de agentes NLQ de horas a minutos
    con LLM Observability
- link: https://www.datadoghq.com/blog/offline-llm-evaluations/
  tag: Blog
  text: 'Evaluación offline para agentes de IA: mejores prácticas'
- link: https://www.datadoghq.com/blog/datadog-google-cloud-ai-stack/
  tag: Blog
  text: Evalúe, optimice y asegure su pila de IA de Google Cloud con Datadog
- link: https://www.datadoghq.com/blog/llm-experimentation-autoresearch/
  tag: Blog
  text: Cómo hicimos que un agente de optimización de consultas SQL fuera un 59% más
    preciso utilizando autoresearch y Agent Observability
- link: https://www.datadoghq.com/blog/from-traces-to-experiments-a-loop-for-improving-ai-agents/
  tag: Blog
  text: 'De las trazas a los experimentos: un ciclo para mejorar los agentes de IA'
- link: https://www.datadoghq.com/blog/cost-agent-observability/
  tag: Blog
  text: Optimice los costos de IA con Agent Observability
- link: https://www.datadoghq.com/blog/fine-tuning-patterns-baseten/
  tag: Blog
  text: Cómo ajustamos un modelo más rápido para Patterns en Baseten
title: Offline Experiments
---
{{< img src="llm_observability/experiments/Experiments_LLMO.png" alt="Agent Observability, vista de experimento. Encabezado: \"Comparación de 6 experimentos sin conexión en 9 campos\". Visualización de gráfico de líneas que muestra la precisión, exactitud, duración, costo estimado y otras métricas de varios experimentos sin conexión." style="width:100%;" >}}

Agent Observability [Offline Experiments][1] admite todo el ciclo de vida de la creación de aplicaciones y agentes de LLM. Le ayuda a comprender cómo los cambios en los prompts, modelos, proveedores o la arquitectura del sistema afectan el rendimiento. Con esta función, puede:

- Crear y versionar datasets
- Ejecutar y gestionar experimentos sin conexión
- Comparar resultados para evaluar el impacto

{{< youtube id="8Ofb9215Xzw" title="¿Puede un LLM más económico ofrecer la misma calidad? Pruébelo con Datadog Agent Observability" >}}
<br/>

## Configurar experimentos sin conexión {#set-up-offline-experiments}

Siga la guía [Configure y use Offline Experiments de Agent Observability][3] para instalar el SDK, configurar las credenciales, crear datasets, definir tareas y evaluadores, ejecutar experimentos sin conexión y revisar los resultados.

## Cookbooks {#cookbooks}

Para obtener ejemplos detallados de lo que puede hacer con Offline Experiments, consulte los [Jupyter notebooks][2] proporcionados por Datadog.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/testing/experiments
[2]: https://github.com/DataDog/llm-observability/tree/main/experiments/notebooks
[3]: /es/llm_observability/guide/offline_experiments/