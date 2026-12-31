---
aliases:
- /es/internal_developer_portal/plugins/
description: Cree e implemente aplicaciones personalizadas localmente utilizando un
  flujo de trabajo de desarrollo basado en código con React, funciones de backend
  y una CLI.
further_reading:
- link: https://www.datadoghq.com/blog/internal-applications-datadog-apps/
  tag: Blog
  text: Envíe aplicaciones internas desde su AI Agent con Datadog Apps
- link: https://www.youtube.com/watch?v=HEDjpMyqkSE
  tag: Video
  text: Demostración de Datadog Apps
- link: /actions/app_builder/
  tag: Documentación
  text: App Builder
- link: /actions/app_builder/embedded_apps/
  tag: Documentación
  text: Incrustar aplicaciones de App Builder
- link: /account_management/org_settings/custom_landing/#use-a-datadog-app-as-the-landing-page
  tag: Documentación
  text: Use una app como landing page
- link: /actions/app_builder/access_and_auth/
  tag: Documentación
  text: Acceso y autenticación
- link: https://www.datadoghq.com/blog/internal-applications-datadog-apps/
  tag: Blog
  text: Envíe aplicaciones internas desde su AI Agent con Datadog Apps
- link: https://www.datadoghq.com/blog/datadog-apps/
  tag: Blog
  text: Cree la experiencia de Datadog que su equipo necesita con Datadog Apps
title: Apps
---
## Descripción general {#overview}

Con Apps, usted crea aplicaciones localmente como código con React y TypeScript (o JavaScript), utilizando su flujo de trabajo de desarrollo estándar.

Las aplicaciones utilizan el mismo [modelo de permisos][1] que las [aplicaciones de App Builder][2]. También puede integrarlas en otros productos de Datadog, como [tableros y el Internal Developer Portal][3].

Elija Apps cuando necesite:

- **Colaboración en equipo**: varios ingenieros contribuyendo a la misma aplicación, con revisión de código e historial de versiones a través de su control de código fuente existente.
- **Control de código fuente y CI/CD**: almacene su aplicación en GitHub e impleméntela automáticamente al realizar una fusión.
- **Desarrollo asistido por IA**: utilice sus herramientas locales preferidas (como Cursor, GitHub Copilot o Claude) para generar y refinar código.
- **Proveedores de nube y API personalizados**: intégrese con servicios más allá del [Action Catalog][4] utilizando su propio código de backend.
- **Interfaz de usuario y lógica complejas**: control total de React y TypeScript sobre componentes, estado y renderizado.

Para crear una app, consulte [Crear y desarrollar apps][5].

Para las funciones de backend, los secrets, los componentes de UI y las visualizaciones de Datadog, consulte [Referencia de desarrollo de apps][9].

## Publique y administre sus aplicaciones {#publish-and-manage-your-apps}

Después de cargar una app, esta aparece en su [lista de apps][6]. Desde la lista, puede:

- [Publicar su app][7]
- [Editar el nombre y la descripción de la app][7]
- Administrar [permisos][8]
- [Integrar la aplicación][3] en paneles, cuadernos y el Internal Developer Portal

<div class="alert alert-danger">
Las siguientes funciones no están disponibles para aplicaciones creadas localmente:
<ul>
<li>Edición de la UI con componentes de arrastrar y soltar</li>
<li>Variables, eventos y expresiones administrados en la UI de App Builder</li>
</ul>
Para cambiar la UI o la lógica de una aplicación, actualice el código en su proyecto local y vuelva a cargar.
</div>

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/actions/app_builder/access_and_auth/
[2]: /es/actions/app_builder/
[3]: /es/actions/datadog_apps/embed_apps/
[4]: /es/actions/actions_catalog/
[5]: /es/actions/datadog_apps/build/
[6]: https://app.datadoghq.com/app-builder/apps/list
[7]: /es/actions/app_builder/build/#customize-your-app
[8]: /es/actions/app_builder/access_and_auth/#app-permissions
[9]: /es/actions/datadog_apps/development_reference/