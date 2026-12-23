---
aliases:
- /es/service_management/incident_management/investigate/timeline/
further_reading:
- link: /incident_response/incident_management/investigate/
  tag: Documentación
  text: Investigar incidentes
title: Línea de tiempo
---
## Descripción general {#overview}

{{< img src="/incident_response/incident_management/investigate/timeline/timeline_tab.png" alt="Ejemplo de incidente que muestra la pestaña Timeline" style="width:100%;" >}}

Incident Timeline es la fuente principal de información sobre el trabajo realizado durante un incidente. A medida que se realizan acciones, se añaden nuevas celdas a la cronología en orden cronológico para capturar los cambios realizados, la persona que realizó el cambio y la hora en que se realizaron los cambios.

De forma predeterminada, las celdas de la cronología se ordenan según `oldest first`, pero puede cambiar el orden a `newest first` con el botón situado en la parte superior de la cronología.

## Tipos de contenido {#content-types}

Cada celda tiene su propio tipo de contenido que indica el tipo de información que contiene la celda:

|  Tipo de contenido      | Descripción                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| Nota del respondedor     | Una nota escrita manualmente por un respondedor de incidentes. Las notas del respondedor tienen los siguientes subtipos:<br>- *Graph*: La nota del respondedor contiene uno o más gráficos de Datadog<br>- *Link*: La nota del respondedor contiene un hipervínculo<br>- *Code*: La nota del respondedor contiene texto delimitado por la sintaxis de bloques de código de Markdown
| Actualización de incidente    | Cualquier cambio realizado en las propiedades de un incidente (incluyendo estado y gravedad) o su impacto.
| Actualización de integración | Cualquier cambio realizado a través de las [integraciones][1] del producto Incident Management.
| Tarea               | Cualquier cambio realizado en las tareas de un incidente en la sección Post-Incident de la página Incident Details.
| Notificación enviada  | Una actualización cuando un respondedor de incidentes envía una notificación manual.
| Chat de reunión       | Cualquier mensaje enviado en el chat de una reunión de videoconferencia.
| Resumen de reunión    | Resúmenes generados por IA de una reunión de incidente, publicados durante y después de la reunión. Consulte [Resúmenes de reuniones][2].
| Transcripción de reunión | Un enlace al notebook de la transcripción en vivo de la reunión, con el estado de grabación **LIVE** o **ENDED**. Consulte [Transcripciones de reuniones en vivo][3].

### Notas del respondedor {#responder-notes}

Agregue notas del respondedor directamente a la cronología mediante el cuadro de texto situado debajo de las pestañas de las secciones de la página Incident Details. También puede agregar notas del respondedor [a la cronología desde Slack][4]. Al crear una nota del respondedor, puede ajustar su marca de tiempo para registrar información importante que correspondía a un momento anterior en el orden cronológico de la cronología. 

Puede editar el contenido o la marca de tiempo de las notas del respondedor que redacte, o eliminarlas por completo. También puede copiar un enlace a una celda específica para compartirlo con sus compañeros de equipo. 

### Celdas de gráfico {#graph-cells}

Las definiciones de los gráficos se almacenan mediante URL para compartir gráficos si esta opción está habilitada en [Organization Settings][5]. Durante las 24 horas posteriores a la incorporación de una celda de gráfico a la cronología, esta conserva los mismos estados interactivos al pasar el cursor que se encuentran en Dashboards, Notebooks y otras páginas. Después de 24 horas en la cronología, el gráfico se reemplaza por imágenes estáticas que muestran lo que aparecía en él. Esto garantiza que los gráficos con datos de retención breve tengan copias de seguridad que pueda consultar después de que caduquen sus datos en vivo.

### Imágenes {#images}

Para cargar una imagen y alojarla en Datadog, arrastre un archivo de imagen al cuadro de texto situado encima de la cronología. Esto agrega la imagen como una celda individual a la cronología.

También puede agregar una imagen a una celda existente:  
{{< img src="/incident_response/incident_management/investigate/timeline/timeline_cell_add_image.png" alt="Descripción de su imagen" style="width:100%;" >}}
1. Haga clic en el icono de lápiz para editar una celda.  
2. Haga clic en el icono de imagen y busque la imagen en su directorio de archivos.  
3. Puede usar cualquiera de las siguientes opciones para cargar una imagen para que sea alojada por Datadog:  
    * Arrastre un archivo de imagen al área de carga.
    * Haga clic en **Choose File** y busque la imagen en su directorio de archivos.
    * Pegue una URL de acceso público para la imagen.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /es/incident_response/incident_management/#integrations
[2]: /es/incident_response/incident_management/investigate/meeting_summaries_and_transcripts/#meeting-summaries
[3]: /es/incident_response/incident_management/investigate/meeting_summaries_and_transcripts/#live-meeting-transcripts
[4]: /es/integrations/slack/?tab=slackapplicationus#using-datadog-incidents
[5]: https://app.datadoghq.com/organization-settings/public-sharing/settings