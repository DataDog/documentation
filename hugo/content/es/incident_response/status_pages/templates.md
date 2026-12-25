---
description: Guarde títulos y mensajes de avisos, así como componentes afectados,
  para reutilizarlos y publicar avisos en la página de estado más rápido.
further_reading:
- link: /incident_response/status_pages/
  tag: Documentación
  text: Datadog Status Pages
title: Plantillas de aviso
---
Las plantillas le permiten guardar lenguaje preconfigurado para avisos de degradación y ventanas de mantenimiento que publica repetidamente, como una actividad de mantenimiento recurrente o un tipo conocido de interrupción del servicio. Cuando publique un aviso, seleccione una plantilla para rellenar previamente el título del aviso, los mensajes por estado y los componentes afectados en lugar de escribirlos cada vez.

## Crear una plantilla {#create-a-template}

1. Desde su página de estado, haga clic en **Configuración** y seleccione la pestaña **Plantillas**.
1. En la sección **Plantillas de degradación** o **Plantillas de mantenimiento**, haga clic en **Agregar plantilla**.
1. Proporcione los siguientes detalles:

   | Campo | Descripción |
   | ---- | ---- |
   | **Nombre de la plantilla** | Nombre interno utilizado para identificar la plantilla al seleccionarla. No se muestra en la página de estado publicada. |
   | **Título del aviso** | Título predeterminado que se completa automáticamente cuando se utiliza la plantilla. |
   | **Mensajes** | Un mensaje para cada estado del aviso. Las plantillas de degradación admiten **Investigando**, **Identificado**, **Monitoreando** y **Resuelto**. Las plantillas de mantenimiento admiten **Programado**, **En curso** y **Completado**. |
   | **Componentes** | Componentes que se preseleccionarán cuando se utilice la plantilla. Para las plantillas de degradación, también puede establecer un estado inicial para cada componente. |

1. Haga clic en **Guardar**.

{{< img src="incident_response/status_pages/create_degradation_template.png" alt="Crear una plantilla de degradación con un título, mensajes por estado utilizando variables de plantilla y componentes afectados" style="width:100%;" >}}

## Insertar variables de plantilla {#insert-template-variables}

Inserte una variable en un mensaje de plantilla para que Datadog la resuelva cuando la plantilla se aplique a un aviso. Dependiendo de la variable, Datadog completa el valor automáticamente o le pide al editor que proporcione uno. El panel **Variables de mensaje** junto a los campos de mensaje enumera las variables disponibles:

| Variable | Descripción |
| ---- | ---- |
| `{{date}}` | Prompts the publisher to select a date and time when the template is applied. |
| `{{components_impacted}}` | Completa automáticamente la lista de componentes seleccionados en el aviso. |

Para insertar una variable, escriba `{{` en un campo de mensaje y seleccione una variable de la lista, o haga clic en una variable en el panel **Variables de mensaje** para insertarla en el cursor.

## Aplicar una plantilla a un aviso {#apply-a-template-to-a-notice}

Desde el modal **Publicar aviso**, seleccione una plantilla del menú desplegable **Plantilla** para completar previamente el aviso con su título, mensajes y componentes.

La aplicación de una plantilla completa previamente los campos del aviso, los cuales permanecen editables. Para descartar sus ediciones y restaurar el contenido original de la plantilla, haga clic en **Restablecer valores**.

{{< img src="incident_response/status_pages/apply_template_to_notice.png" alt="Modal de Publicar aviso con una plantilla aplicada, completando previamente el título del aviso, el mensaje y los componentes afectados" style="width:60%;" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}