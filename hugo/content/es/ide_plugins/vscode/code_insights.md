---
further_reading:
- link: /security/code_security/
  tag: Documentación
  text: Más información sobre Code Security
- link: /tests/explorer/
  tag: Documentación
  text: Aprenda más sobre Test Optimization
title: Code Insights
type: documentation
---
## Descripción general {#overview}

**Code Insights** lo mantienen informado sobre las vulnerabilidades de código y bibliotecas reportadas por [Code Security][2] que son relevantes para su base de código.

La extensión identifica vulnerabilidades en el código con líneas onduladas de colores; pase el cursor sobre la línea para obtener más detalles.

{{< img src="/ide_plugins/vscode/code-insights-inline-hover.mp4" alt="Pasar el cursor sobre la información de código en línea" style="width:100%" video=true >}}

La vista **Code Insights** en la barra lateral de Datadog enumera todos los problemas encontrados en el repositorio. Seleccione un elemento para ver la información completa. Utilice los enlaces para abrir el código fuente relacionado o la información en Datadog.

Puede agrupar la información de código por tipo, archivo, prioridad o servicio. También puede ignorar información de código individual y configurar filtros para ver la que más le interese.

{{< img src="/ide_plugins/vscode/code-insights-2.png" alt="La vista Code Insights." style="width:100%;" >}}

Para obtener información específica sobre el archivo abierto en el editor activo, consulte la vista **File Insights** en el explorador de archivos del IDE. Esta vista también enumera los problemas detectados por [Code Security][4] dentro del archivo.

{{< img src="/ide_plugins/vscode/file_insights_view.mp4" alt="Vista File Insights" style="width:100%" video=true >}}

Code Insights también muestra pruebas inestables detectadas por [Test Optimization][3]. Este tipo de información tiene soporte limitado.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: /es/security/code_security/
[3]: /es/tests/explorer/
[4]: /es/ide_plugins/vscode/code_security/