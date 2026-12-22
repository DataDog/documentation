---
description: Establezca un panel, una Datadog App u otra página como la página de
  inicio de su organización para controlar la primera impresión y la información que
  los usuarios ven al iniciar sesión en Datadog.
title: Página de inicio personalizada de la organización
---
## Descripción general {#overview}

La página de inicio de la organización de Datadog es la primera página que sus usuarios ven cuando inician sesión en Datadog o navegan a la página raíz de Datadog. Datadog establece una página de inicio predeterminada para su organización. Si utiliza APM, Datadog establece la raíz de APM como la página de inicio. Si no utiliza APM, entonces la lista de paneles es la página de inicio predeterminada.

Como alternativa a la página predeterminada, Datadog permite a los administradores establecer un panel, una Datadog App u otra página elegible como la página de inicio para la organización.

Solo los usuarios con el rol Datadog Admin Role o el permiso Org Management (`org_management`) pueden establecer la página de inicio personalizada para una organización. Las páginas de inicio personalizadas no están disponibles durante los períodos de prueba gratuitos.

Los usuarios individuales también pueden establecer una página de inicio personal que se aplique solo a su propia cuenta. Una página de inicio personal tiene prioridad sobre la página de inicio de la organización.

## Establezca una página de inicio personalizada para toda la organización {#set-an-org-wide-custom-landing-page}

Para establecer una página de inicio personalizada, siga los pasos a continuación:

1. Navegue a [Organization settings][1].
2. Desde las pestañas de la izquierda, seleccione [**Preferences**][2].
3. En la sección Datadog Homepage, seleccione una de las opciones disponibles o una página de producto específica desde la tarjeta Product Page.
4. Haga clic en el botón {{< ui >}}Save{{< /ui >}}.

Para restaurar la página de inicio predeterminada, seleccione {{< ui >}}Datadog Default{{< /ui >}} y haga clic en {{< ui >}}Save{{< /ui >}}.

## Establezca una página de inicio personal {#set-a-personal-landing-page}

Cualquier usuario puede establecer una página de inicio personal que se aplique solo a su propia cuenta. Una página de inicio personal anula la página de inicio de la organización para ese usuario.

Para configurar una página de inicio personal:

1. Vaya a [**Personal Settings > Home Page**][3].
2. Seleccione una de las opciones disponibles o una página de producto específica desde la tarjeta Product Page.
3. Haga clic en el botón {{< ui >}}Save{{< /ui >}}.

Para restaurar la página de inicio de la organización, seleccione {{< ui >}}Org Default{{< /ui >}} y haga clic en {{< ui >}}Save{{< /ui >}}.

### Use una Datadog App como página de inicio {#use-a-datadog-app-as-the-landing-page}

Para usar una [Datadog App][4] como página de inicio personal o de toda la organización, seleccione {{< ui >}}App{{< /ui >}}, luego busque y seleccione la aplicación. La opción {{< ui >}}App{{< /ui >}} requiere el permiso Apps View (`apps_run`), y la lista incluye solo las aplicaciones publicadas a las que tiene acceso.

Configurar una aplicación como página de inicio no otorga acceso a la aplicación ni a sus [conexiones][5]. Los usuarios que no pueden acceder a la aplicación, o cuya aplicación de página de inicio se eliminó o dejó de estar publicada, no pueden usarla como su página de inicio. Si la aplicación seleccionada deja de estar disponible, la página de configuración muestra un mensaje. Seleccione otra aplicación o una opción de página de inicio diferente.

[1]: https://app.datadoghq.com/organization-settings/
[2]: https://app.datadoghq.com/organization-settings/preferences
[3]: https://app.datadoghq.com/personal-settings/home-page
[4]: /es/actions/datadog_apps/
[5]: /es/actions/connections/