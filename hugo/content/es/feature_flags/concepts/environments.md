---
description: Aprenda cómo los entornos de Feature Flags de Datadog aíslan la configuración
  de flags a través de las etapas de implementación.
further_reading:
- link: /getting_started/feature_flags/
  tag: Documentación
  text: Primeros pasos con Feature Flags
- link: /feature_flags/concepts/variants_and_flag_types
  tag: Documentación
  text: Variantes y tipos de marcadores
- link: /feature_flags/concepts/targeting_rules
  tag: Documentación
  text: Reglas y filtros de segmentación
- link: /feature_flags/concepts/permissions/#environment-permissions
  tag: Documentación
  text: Permisos de entorno
title: Entornos
---
## Descripción general {#overview}

Los entornos representan diferentes etapas de implementación o modos en su ciclo de vida de entrega de software, como Development, Staging y Production. La configuración de flags está aislada por entorno. Un flag puede habilitarse, deshabilitarse, tener su configuración sobrescrita o recibir reglas de segmentación en un entorno sin afectar a otros entornos.

## Administrar entornos {#manage-environments}

Administre los entornos desde **Feature Flags > Settings > Environments**:

{{< img src="feature_flags/concepts/environments-list-2.png" alt="Lista de entornos en la configuración de Feature Flags." style="width:100%;" >}}

### Agregar un entorno {#add-an-environment}

1. Navegue a [**Feature Flags > Settings > Environments**][1].
2. Haga clic en **Create Environment**.
3. Configure el nombre del entorno, las consultas y si es un entorno de producción.

### Editar un entorno {#edit-an-environment}

1. Navegue a [**Feature Flags > Settings > Environments**][1].
2. Haga clic en el entorno que desea editar.
3. Actualice la configuración del entorno y guarde.

### Eliminar un entorno {#delete-an-environment}

1. Navegue a [**Feature Flags > Settings > Environments**][1].
2. Pase el cursor sobre el entorno que desea eliminar, luego haga clic en el icono de papelera.

Eliminar un entorno también elimina sus [permisos de entorno][2].

## Permisos de entorno {#environment-permissions}

Utilice [permisos de entorno][2] para controlar quién puede cambiar flags en un entorno y quién puede editar o eliminar el entorno en sí. Si un entorno tiene permisos de entorno, editarlo o eliminarlo requiere acceso de Editor al entorno.

## Entornos predeterminados {#default-environments}

De forma predeterminada, Datadog crea tres entornos para su organización:

- **Development**
- **Staging**
- **Production**

Puede modificar estos entornos o agregar otros nuevos para que coincidan con la forma en que su equipo implementa el código.

## Entornos de producción {#production-environments}

Marque un entorno como **production** para indicar que los cambios en ese entorno pueden afectar a los clientes. Los entornos de producción admiten controles de gobernanza adicionales, como aprobaciones de cambios obligatorias.

## Consultas de entorno {#environment-queries}

Cada entorno se configura con un **nombre** y un conjunto de **consultas**. Las consultas son las cadenas `env` o `DD_ENV` que sus aplicaciones envían en tiempo de ejecución.

Tener varias consultas por entorno le permite mantener el valor `env` consistente con el entorno que pasa a RUM, APM o StatsD. Por ejemplo, podría tener `staging-eu` y `staging-us` como valores `env` separados en su telemetría, pero asignar ambos a un único entorno de **Staging** en Feature Flags. De esa manera, no necesita duplicar la configuración de flags en varios entornos de Staging cuando desea habilitar un flag en todo Staging.

## Conectar entornos en el SDK {#connect-environments-in-the-sdk}

El valor `env` que utilice debe coincidir con una consulta configurada para el entorno de Feature Flags que desee, como `staging-us` o `production`. Si ya configuró `env` o `DD_ENV` para RUM, APM o rastreo, use el *mismo valor* para Feature Flags.

### Aplicaciones del lado del cliente {#client-side-applications}

Establezca `env` cuando inicialice el proveedor de Datadog OpenFeature (mismo valor que RUM):

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  clientToken: '<CLIENT_TOKEN>',
  applicationId: '<APPLICATION_ID>',
  site: 'datadoghq.com',
  env: 'staging-us', // Must match an environment query in Feature Flags
  service: '<SERVICE_NAME>',
  version: '1.0.0',
});

await OpenFeature.setProviderAndWait(provider);
```

### Aplicaciones del lado del servidor {#server-side-applications}

Establezca `DD_ENV` en su entorno de implementación (shell, contenedor u orquestador), no en el código de la aplicación:

{{< code-block lang="bash" >}}
export DD_ENV=staging-us  # Must match an environment query in Feature Flags
export DD_API_KEY='<DATADOG_API_KEY>'
# Required only for PHP
# export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
{{< /code-block >}}

Estos ajustes se aplican a todos los SDK de servidor. PHP también requiere una selección de fuente explícita. Si su organización utiliza un sitio distinto a `datadoghq.com`, establezca `DD_SITE`. Consulte [Server-Side Feature Flags](/feature_flags/server/) para la configuración específica del lenguaje.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/feature-flags/settings/environments
[2]: /es/feature_flags/concepts/permissions/#environment-permissions