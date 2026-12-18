## Reporte automático de errores {% #automated-error-reporting %}

Después de habilitar RUM, el SDK de Roku captura automáticamente los fallos y los reporta la próxima vez que se inicie su canal.

## Reporte manual de errores {% #manual-error-reporting %}

Para reportar un error siempre que una operación pueda generar una excepción, envíelo a Datadog:

```text
try
    doSomethingThatMightThrowAnException()
catch error
    m.global.datadogRumAgent.callfunc("addError", error)
end try
```

En Roku OS 13+, puede acceder a la ruta del archivo, el número de línea y un fragmento de código para cada marco de la traza de pila. Consulte [Reporte de fallos de Roku y Error Tracking][1] para conocer las limitaciones en versiones anteriores del sistema operativo.

Para conocer los atributos recopilados, consulte [Datos recopilados][2].

## Cargue símbolos de depuración para obtener trazas de pila desofuscadas {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

El SDK de Roku no requiere la carga de símbolos. En Roku OS 13 y versiones posteriores, los reportes de fallos y errores incluyen la ruta del archivo, el número de línea y un fragmento de código para cada marco de la traza de pila. En versiones anteriores de Roku OS, la traza de pila está vacía. Para obtener más información, consulte [Reporte de fallos de Roku y Error Tracking][1].

[1]: /es/error_tracking/frontend/mobile/roku/
[2]: /es/real_user_monitoring/setup/data_collected/?platform=roku#error-attributes
