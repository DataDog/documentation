---
further_reading:
- link: https://docs.aws.amazon.com/step-functions/latest/dg/redrive-executions.html
  tag: Guía para desarrolladores de AWS
  text: Reinicio de ejecuciones de máquinas de estado con redrive en Step Functions
- link: /actions/app_builder/
  tag: Documentación
  text: Datadog App Builder
title: Reanudar ejecuciones de AWS Step Functions con redrive
---
Esta página explica cómo [usar redrive][1] directamente desde Datadog para continuar las ejecuciones fallidas de AWS Step Functions desde el punto de falla sin reiniciar la máquina de estado.

{{< img src="serverless/step_functions/redrive_2.png" alt="Una visualización de una ejecución fallida de Step Function." style="width:100%;" >}}

## Habilitar redrive dentro de Datadog {#enable-redrive-within-datadog}
Para habilitar el uso de redrive en Datadog, configure una [conexión de AWS][3] con [Datadog App Builder][4]. Asegúrese de que sus roles de IAM incluyan permisos que permitan ejecutar una Step Function para la acción de reintento (`StartExecution`) o realizar un redrive de una Step Function para la acción de redrive (`RedriveExecution`).

## Uso {#usage}
Para realizar una acción en una Step Function en Datadog: 
1. Vaya a la página de [Step Functions][2]. 
2. Busque la Step Function en la que desea usar redrive.
3. Abra el panel lateral de esta Step Function. En la pestaña {{< ui >}}Executions{{< /ui >}}, localice la ejecución fallida que desea reanudar con redrive.
4. Haga clic en la etiqueta {{< ui >}}Failed{{< /ui >}} para abrir un cuadro de diálogo de redrive.
5. Haga clic en el botón {{< ui >}}Redrive{{< /ui >}}.

## Rastreo de redrives {#tracing-redrives}
Al monitorear ejecuciones reanudadas con redrive, utilice la vista {{< ui >}}Waterfall{{< /ui >}}, ya que el gran intervalo entre la ejecución original y el redrive puede hacer que la vista {{< ui >}}Flame Chart{{< /ui >}} sea imperceptible.

### Solución de problemas de trazas de redrive faltantes {#troubleshooting-missing-redrive-traces}
Es posible que un redrive no siempre comparta la misma decisión de muestreo que la ejecución original. Para asegurarse de que la ejecución reanudada con redrive también se muestree, puede hacer referencia a la etiqueta de tramo `@redrive:true` en una consulta de retención.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/step-functions/latest/dg/redrive-executions.html
[2]: https://app.datadoghq.com/functions?cloud=aws&entity_view=step_functions
[3]: https://docs.aws.amazon.com/dtconsole/latest/userguide/welcome-connections.html
[4]: /es/actions/app_builder/