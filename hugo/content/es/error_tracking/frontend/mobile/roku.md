---
code_lang: roku
code_lang_weight: 70
description: Configure el Error Tracking para sus canales de Roku.
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentación
  text: Comience con Error Tracking
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer
  tag: Documentación
  text: Visualice los datos de Error Tracking en el Explorador
site_support_id: roku_error_tracking
title: Informes de fallos y Error Tracking de Roku
type: multi-code-lang
---
## Descripción general {#overview}

Error Tracking procesa los errores recopilados del SDK de Roku.

Habilite los informes de fallos y el Error Tracking de Roku para obtener informes exhaustivos de fallos y tendencias de errores con Real User Monitoring. Con esta función, puede acceder a:

- Paneles y atributos agregados de fallos de Roku
- Análisis de tendencias con Error Tracking de Roku

Sus informes de fallos aparecen en [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Configuración {#setup}

Si aún no ha configurado el SDK de Roku, siga las [instrucciones de configuración en la aplicación][2] o consulte la [documentación de configuración de Roku][3].

1. Añada la versión más reciente del [SDK de Roku][4] a sus dependencias de ROPM (o descargue el archivo zip).
2. Configure el `env` de su aplicación al [inicializar el SDK][5].

Para cualquier error determinado, puede acceder a la ruta del archivo, el número de línea y un fragmento de código de cada frame de la traza de pila correspondiente.

## Limitaciones {#limitations}

El SDK admite la traza de pila en los informes de fallos en Roku OS 13+, mientras que en Roku OS <13, la traza de pila está vacía.

## Pruebe su implementación {#test-your-implementation}

Para verificar su configuración de informes de fallos y Error Tracking de Roku, debe provocar un fallo en su aplicación y confirmar que el error aparece en Datadog.

Para probar su implementación:

1. Ejecute su aplicación en un dispositivo Roku.
2. Ejecute código que provoque un fallo. Por ejemplo:

   ```brightscript
   sub explodingMethod()
       x = 1
       print x.foo
   ```

3. Después de que ocurra el fallo, reinicie su aplicación y espere a que el SDK de Roku cargue el informe de fallo en [{{< ui >}}Error Tracking{{< /ui >}}][1].

### Reenvíe errores a Datadog {#forward-errors-to-datadog}

Siempre que realice una operación que pueda generar una excepción, puede reenviar el error a Datadog añadiendo el siguiente fragmento de código:

```brightscript
    try
        doSomethingThatMightThrowAnException()
    catch error
        m.global.datadogRumAgent.callfunc("addError", error)
    end try
```

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: https://docs.datadoghq.com/es/real_user_monitoring/setup/install/?platform=roku
[4]: https://github.com/DataDog/dd-sdk-roku
[5]: https://docs.datadoghq.com/es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}