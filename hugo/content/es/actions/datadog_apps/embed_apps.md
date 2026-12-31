---
description: Incruste una aplicación de Datadog publicada en paneles, notebooks, la
  página de inicio del Internal Developer Portal, el panel lateral de Catalog, páginas
  de servicio de APM y colas de anotación de Agent Observability.
further_reading:
- link: /actions/datadog_apps/
  tag: Documentación
  text: Datadog Apps
- link: /actions/app_builder/embedded_apps/
  tag: Documentación
  text: Incrustar aplicaciones de App Builder
- link: https://www.npmjs.com/package/@datadog/apps-frontend
  tag: Sitio externo
  text: paquete @datadog/apps-frontend en npm
title: Incrustar aplicaciones
---
Incruste [Datadog Apps][1] en otros productos de Datadog para colocar herramientas operativas directamente en las superficies donde los usuarios investigan problemas y toman medidas. Una aplicación incrustada puede mostrar su experiencia existente o responder al contexto en vivo proporcionado por su servidor, como el rango de tiempo y las variables de plantilla del Dashboard.

## Requisitos previos {#prerequisites}

- Una aplicación de Datadog creada, cargada y publicada
- Permiso para usar la aplicación y editar la superficie de destino

Para obtener información sobre cómo crear, cargar y publicar una aplicación, consulte [Datadog Apps][1].

## Incrustar una aplicación {#embed-an-app}

<div class="alert alert-info">Solo puede incrustar una aplicación en la interfaz de usuario de Datadog. Los agentes de IA no pueden incrustar aplicaciones.</div>

Después de cargar y publicar una aplicación, puede agregarla a una superficie de Datadog compatible sin cambiar la aplicación.

Puede incrustar una aplicación desde la propia aplicación o desde la superficie donde desea que aparezca.

### Incrustar desde la aplicación {#embed-from-the-app}

1. En la [Lista de aplicaciones][2], abra la aplicación publicada que desea incrustar.
1. En la parte superior de la página, haga clic en **+ Agregar al Dashboard**, o haga clic en la flecha hacia abajo junto a ella y seleccione un tipo de destino en el menú.
1. Seleccione el destino y luego haga clic en **Guardar**.

### Incrustar desde el destino {#embed-from-the-destination}

{{< tabs >}}
{{% tab "Dashboard" %}}

1. Abra el Dashboard donde desea agregar la aplicación.
1. Haga clic en **Add Widgets** para abrir la bandeja de widgets.
1. Seleccione la pestaña **Apps** y, luego, arrastre el widget **Apps** al Dashboard.
1. En el editor, elija la aplicación en el menú desplegable **Select app**. Para limitar la lista a las aplicaciones que posee, habilite **My Apps Only**.
1. Cambie el tamaño del widget y, luego, guarde el Dashboard.

{{% /tab %}}
{{% tab "Notebook" %}}

1. Abra el notebook donde desea agregar la aplicación.
1. Agregue una celda y seleccione el tipo de celda **Apps**.
1. Elija la aplicación en el menú desplegable.
1. Guarde el notebook.

La celda **Apps** utiliza el intervalo de tiempo del notebook. Para leer el intervalo de tiempo en la aplicación, utilice la entrada `datadogNotebook`.

{{% /tab %}}
{{% tab "Panel lateral del Catalog" %}}

1. Navegue a [Catalog][1] y seleccione un servicio.
1. En el panel lateral del servicio, seleccione la pestaña **+ Add App**.
1. Elija la aplicación en el menú desplegable. Para limitar la lista a las aplicaciones que posee, habilite **My Apps Only**.

[1]: https://app.datadoghq.com/services

{{% /tab %}}
{{% tab "Página de servicio de APM" %}}

1. Abra la página de servicio de APM para el servicio.
1. En la navegación izquierda, haga clic en **Add app** bajo el modo donde desea que aparezca la aplicación: **Info**, **Health**, **Govern** o **Configuration**.
1. En el cuadro de diálogo **Add an App**, elija la aplicación del menú desplegable **Select an app** y luego haga clic en **Add**.

La aplicación aparece como su propia sección en ese modo. Para leer el servicio, el entorno y el rango de tiempo en la aplicación, utilice la entrada `datadogServicePage`.

{{% /tab %}}
{{% tab "Cola de anotación de Agent Observability" %}}

1. Abra una interacción en una cola de anotación.
1. Abra el menú de vista.
1. En **My Custom Views** o **All Custom Views**, seleccione la aplicación.

La aplicación reemplaza la visualización predeterminada de la interacción. Para obtener más información, consulte [Vistas de anotación][1]. Para leer la traza y el tramo seleccionado en la aplicación, utilice la entrada `datadogAnnotationInteraction`.

[1]: /es/llm_observability/investigate/annotation_queues/#annotation-views

{{% /tab %}}
{{< /tabs >}}

Después de incrustar la aplicación, opcionalmente [configure la aplicación](#customize-the-embedded-experience) para que responda al contexto, tema o estado del enlace compartido de su servidor. Luego [verifíquela](#verify-the-app). Una aplicación incrustada muestra la versión publicada más recientemente, así que publique sus cambios antes de incrustarla.

## Personalice la experiencia incrustada {#customize-the-embedded-experience}

Si aún no lo ha hecho, instale el paquete [`@datadog/apps-frontend`][3] en la aplicación:

```shell
npm install @datadog/apps-frontend
```

Para hacer que una aplicación incrustada responda a su host de Datadog, mantenga `DatadogAppProvider` en la raíz de la aplicación. El proveedor establece la comunicación con el servidor de Datadog, pone las entradas del servidor a disposición de los hooks y conserva el estado de la URL de la aplicación en los enlaces compartidos de Datadog.

```typescript
import { DatadogAppProvider } from '@datadog/apps-frontend/embedding/react';

export function Root() {
  return (
    <DatadogAppProvider>
      <App />
    </DatadogAppProvider>
  );
}
```

El andamiaje estándar de las aplicaciones de Datadog incluye este proveedor de forma predeterminada. Cada hook `@datadog/apps-frontend` debe renderizarse debajo de él, así que mantenga el proveedor en su lugar cuando reestructure la aplicación.

### Leer entradas del host {#read-host-inputs}

Las entradas del servidor son valores y funciones suministrados por el producto de Datadog que contiene la aplicación. Por ejemplo, un Dashboard puede proporcionar su rango de tiempo actual y variables de plantilla, mientras que el panel lateral del Catalog puede proporcionar el servicio que está mostrando.

Los valores del servidor se actualizan automáticamente cuando cambia el contexto del producto circundante.

Importe `useDatadogAppInput` y el esquema de entrada para la superficie del producto relevante:

```typescript
import { useDatadogAppInput } from '@datadog/apps-frontend/inputs/react';
import {
  datadogAnnotationInteraction,
  datadogDashboard,
  datadogNotebook,
  datadogServicePage,
  datadogServicePanel,
  datadogTheme,
} from '@datadog/apps-frontend/inputs/schema';
```

Para ver las definiciones completas de TypeScript, consulte la [`@datadog/apps-frontend` fuente en npm][4].

#### Estados de entrada {#input-states}

`useDatadogAppInput` devuelve un objeto de estado cuyo `status` es `pending`, `ready`, `unavailable` o `failed`. Los valores están disponibles en `fields` solo cuando el estado es `ready`.

`unavailable` es un resultado normal en lugar de un error. Significa que la aplicación se está ejecutando en una superficie que no proporciona esa entrada, como leer `datadogDashboard` dentro de un notebook. Renderice una alternativa para este caso.

Por ejemplo:

```typescript
function PanelHeader() {
  const panel = useDatadogAppInput(datadogServicePanel);

  switch (panel.status) {
    case 'pending':
      return <Spinner />;
    case 'unavailable':
      return <p>Open this app from a Catalog side panel.</p>;
    case 'failed':
      return <p>{panel.error.message}</p>;
    case 'ready':
      return (
        <header>
          {panel.fields.service}
          <button onClick={() => panel.fields.close()}>×</button>
        </header>
      );
  }
}
```

### Entradas disponibles {#available-inputs}

{{< tabs >}}
{{% tab "Tema" %}}

Utilice `datadogTheme` para responder al tema que utiliza actualmente el host de Datadog.

```typescript
const theme = useDatadogAppInput(datadogTheme);
```

Cuando el estado es `ready`, `fields` proporciona:

```typescript
{
  theme: 'light' | 'dark';
}
```

El valor se actualiza cuando el usuario cambia el tema de Datadog.

Si la aplicación utiliza [DRUIDS][1], puede utilizar `DruidsEnvironmentWithThemeInput` para aplicar el tema del servidor automáticamente:

```typescript
import { DruidsEnvironmentWithThemeInput } from '@datadog/apps-frontend/druids/react';

<DatadogAppProvider>
  <DruidsEnvironmentWithThemeInput defaultThemePreference="light">
    <App />
  </DruidsEnvironmentWithThemeInput>
</DatadogAppProvider>
```

[1]: /es/actions/datadog_apps/development_reference/#ui-components

{{% /tab %}}
{{% tab "Dashboard" %}}

Utilice `datadogDashboard` para leer el rango de tiempo y las variables de plantilla actuales de un Dashboard.

```typescript
const dashboard = useDatadogAppInput(datadogDashboard);
```

Cuando el estado es `ready`, `fields` proporciona:

```typescript
{
  dashboard: {
    timeframe: {
      start: number;
      end: number;
      isLive: boolean;
    };
    templateVariables: {
      name: string;
      value: string;
      values?: string[];
      prefix?: string;
      default?: string;
    }[];
  };
}
```

Utilice el rango de tiempo para limitar las consultas de la aplicación al Dashboard. Utilice las variables de plantilla para aplicar los mismos filtros de servicio, entorno, equipo u otros filtros utilizados por el Dashboard circundante.

{{% /tab %}}
{{% tab "Notebook" %}}

Utilice `datadogNotebook` para leer el rango de tiempo y las variables de plantilla actuales de un notebook.

```typescript
const notebook = useDatadogAppInput(datadogNotebook);
```

Cuando el estado es `ready`, `fields` proporciona:

```typescript
{
  notebook: {
    timeframe: {
      start: number;
      end: number;
      isLive: boolean;
    };
    templateVariables: {
      name: string;
      value: string;
      values?: string[];
      availableValues?: string[];
      prefix?: string;
      default?: string;
    }[];
  };
}
```

Utilice este contexto para mantener la aplicación sincronizada con el rango de tiempo y los filtros aplicados al notebook circundante.

{{% /tab %}}
{{% tab "Panel lateral del Catalog" %}}

Utilice `datadogServicePanel` para identificar el servicio que se muestra en el panel lateral del Catalog.

```typescript
const servicePanel = useDatadogAppInput(datadogServicePanel);
```

Cuando el estado es `ready`, `fields` proporciona:

```typescript
{
  service: string;
  close: () => undefined;
}
```

Utilice `service` para ajustar el contenido de la aplicación al contexto del servicio seleccionado. Llame a `close()` cuando una acción de la aplicación deba cerrar el panel lateral.

{{% /tab %}}
{{% tab "Página de servicio de APM" %}}

Utilice `datadogServicePage` para leer el servicio y los filtros que se muestran en una página de servicio de APM.

```typescript
const servicePage = useDatadogAppInput(datadogServicePage);
```

Cuando el estado es `ready`, `fields` proporciona:

```typescript
{
  scopeFilter: {
    service: string;
    // null when the page shows every environment.
    env: string | null;
    // null when the page shows every version.
    version: string | null;
    // Empty when the page shows every operation.
    operationName: string;
    // For example, 'server' or 'consumer'. null when the page doesn't filter by span kind.
    spanKind: string | null;
    primaryTags: {
      field: string;
      value: string | null;
    }[];
    // Unix timestamps in milliseconds.
    timeFrame: {
      start: number;
      end: number;
    };
  };
}
```

Utilice `scopeFilter` para limitar las consultas de la aplicación al servicio, el entorno y el rango de tiempo que el usuario está viendo. Los valores se actualizan cuando el usuario cambia los filtros o el rango de tiempo de la página.

{{% /tab %}}
{{% tab "Cola de anotación de Agent Observability" %}}

Use `datadogAnnotationInteraction` para leer la traza bajo revisión en una [cola de anotación][1] y el tramo que seleccionó el revisor. La entrada es de solo lectura.

```typescript
const input = useDatadogAppInput(datadogAnnotationInteraction);
```

Cuando el estado es `ready`, `fields` proporciona:

```typescript
{
  annotationInteraction:
    | { status: 'loading'; traceId: string; spanId: string }
    | { status: 'unavailable'; traceId: string; spanId: string }
    | { status: 'ready'; traceId: string; spanId: string; trace: Trace };
}
```

`annotationInteraction` tiene su propio `status`, separado del estado de la entrada. Un estado de entrada `ready` significa que la aplicación está conectada a una cola de anotación. La traza en sí todavía puede estar cargándose, así que verifique `annotationInteraction.status`:

- `loading`: El contenido de la traza o del tramo seleccionado todavía se está cargando.
- `unavailable`: El contenido de la traza o del tramo seleccionado no se puede cargar, por ejemplo, porque está fuera del período de retención. Renderice una alternativa que identifique la interacción con `traceId` y `spanId`.
- `ready`: `trace` contiene los tramos de la interacción.

`trace` tiene la siguiente forma:

```typescript
{
  root_id: string;
  // When true, spans other than the selected span can contain truncated content.
  is_preview?: boolean;
  // Keyed by span ID.
  spans: Record<string, {
    trace_id: string;
    span_id: string;
    parent_id?: string | null;
    children_ids?: string[] | null;
    name?: string | null;
    service?: string | null;
    resource?: string | null;
    status?: string | null;
    error?: number | null;
    // Timestamps and durations are in seconds.
    start: number;
    end?: number | null;
    duration?: number | null;
    meta?: {
      span?: { kind?: string | null } | null;
      input?: unknown;
      output?: unknown;
      metadata?: unknown;
      model_name?: string | null;
      model_provider?: string | null;
    } | null;
    metrics?: Record<string, number | string | boolean> | null;
  }>;
}
```

Use `spanId` para encontrar el tramo seleccionado en `trace.spans`. La traza completa siempre se proporciona, y `spanId` no la limita. El contenido del tramo seleccionado está completo incluso cuando `is_preview` es `true`. Los valores se actualizan cuando el revisor selecciona otro tramo o pasa a otra interacción.

El tipo de traza solo enumera algunos campos. Los tramos, `meta` y `trace` también conservan cualquier campo instrumentado adicional, por lo que la aplicación puede leer datos que el tipo no enumera.

[1]: /es/llm_observability/investigate/annotation_queues/#annotation-views

{{% /tab %}}
{{< /tabs >}}

No asuma que una entrada disponible en una superficie de producto está disponible en otra. Solicite solo el contexto que la aplicación necesita y proporcione una experiencia útil cuando ese contexto esté ausente.

## Conserve el estado en los enlaces compartidos {#preserve-state-in-shared-links}

`DatadogAppProvider` conserva la cadena de consulta y el fragmento de URL de la aplicación en los enlaces compartidos de Datadog. Almacene el estado compartible (como servicios seleccionados, filtros, registros o rutas dentro de la aplicación) en la URL. Cuando otro usuario abre el enlace compartido, la aplicación incrustada puede restaurar el mismo estado.

### Comparta el estado de la aplicación integrada con deep links {#share-embedded-app-state-with-deep-links}

Los enlaces profundos son compatibles automáticamente con el contenedor `DatadogAppProvider`. Si los deep links no funcionan en su aplicación, instale [`@datadog/apps-frontend`][3] y envuelva la aplicación en `DatadogAppProvider` en `main.tsx`:

```shell
npm install @datadog/apps-frontend@latest
```

```tsx
import { DatadogAppProvider } from '@datadog/apps-frontend/embedding/react';

function App() {
  return (
    <DatadogAppProvider>
      {/* your app */}
    </DatadogAppProvider>
  );
}
```

No se requieren cambios en el código. Cualquier navegación de `history.pushState`, `history.replaceState` o hash en la aplicación se refleja automáticamente en la URL de la página del servidor.

Para desactivar los enlaces profundos, pase el módulo `datadog.deep-links` a `disabledModules`:

```tsx
<DatadogAppProvider disabledModules={['datadog.deep-links']}>
  {/* your app */}
</DatadogAppProvider>
```

<div class="alert alert-info">
Los enlaces profundos capturan solo el estado almacenado en la URL de la aplicación. No capturan el estado de los componentes de React ni los datos en el almacenamiento local.
</div>

## Verifique la aplicación {#verify-the-app}

Después de incrustar la aplicación, verifique lo siguiente en la superficie donde la incrustó:

- **Acceso**: Abra la superficie como un usuario que tiene permiso para usar la aplicación pero que no la incrustó. La aplicación se muestra en lugar de mostrar un error de permiso.
- **Tamaño**: Redimensione la aplicación al tamaño más pequeño que espera que los usuarios configuren. El contenido permanece legible, sin desbordamiento ni recortes.
- **Contexto del host**: Cambie el contexto del servidor, como el rango de tiempo de un Dashboard o el valor de una variable de plantilla, y confirme que la aplicación se actualiza. Si la aplicación renderiza su `unavailable` alternativa en su lugar, significa que está leyendo una entrada que la superficie no proporciona.
- **Enlaces compartidos**: Cambie el estado dentro de la aplicación, copie el enlace para compartir de Datadog y ábralo en una nueva sesión del navegador. La aplicación restaura el mismo estado.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/actions/datadog_apps/
[2]: https://app.datadoghq.com/app-builder/apps/list
[3]: https://www.npmjs.com/package/@datadog/apps-frontend
[4]: https://www.npmjs.com/package/@datadog/apps-frontend?activeTab=code