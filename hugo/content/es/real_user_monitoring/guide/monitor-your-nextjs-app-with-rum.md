---
description: Guía para monitorear aplicaciones Next.js con RUM.
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: Documentación
  text: Obtenga información sobre los monitores RUM
title: Monitoree su aplicación Next.js con RUM
---
## Descripción general {#overview}

[Next.js][1] es un framework de JavaScript creado por [Vercel][7] para crear aplicaciones web de React y API de Node.js. Esta guía le muestra cómo agregar Datadog RUM a su aplicación Next.js para monitorear el rendimiento del frontend y el comportamiento del usuario.

## Requisitos previos {#prerequisites}

Cree una aplicación RUM en Datadog para obtener sus credenciales:

1. Vaya a [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Performance Summary{{< /ui >}}][2].
2. Haga clic en {{< ui >}}New Application{{< /ui >}}.
3. Seleccione {{< ui >}}JS{{< /ui >}}, ingrese un nombre de aplicación y haga clic en {{< ui >}}Create Application{{< /ui >}}.
4. Copie los valores de `applicationId` y `clientToken`.

<div class="alert alert-info">Si los almacena en <code>.env.local</code>, antepóngales el prefijo <code>NEXT_PUBLIC_</code> para exponerlos al navegador. Consulte <a href="https://nextjs.org/docs/pages/building-your-application/configuring/environment-variables#bundling-environment-variables-for-the-browser" target="_blank">variables de entorno de Next.js</a>.</div>

## Instale el SDK de RUM {#install-the-rum-sdk}

Para obtener instrucciones sobre la configuración de enrutamiento, consulte la sección que coincida con su configuración de Next.js: [App Router](#app-router) o [Pages Router](#pages-router).

### App Router {#app-router}

**Nota:** El [App Router][8] está disponible en Next.js v13+.

El App Router utiliza React Server Components de forma predeterminada. Dado que RUM debe ejecutarse en el navegador, inicialícelo en un [Client Component][9].

{{< tabs >}}
{{% tab "npm" %}}

1. Instale el SDK de RUM:

   ```bash
   npm install @datadog/browser-rum
   ```

2. Cree un componente de cliente para la inicialización de RUM:

   {{< code-block lang="tsx" filename="components/datadog-init.tsx" disable_copy="false" >}}
   "use client";

   import { datadogRum } from "@datadog/browser-rum";

   datadogRum.init({
     applicationId: "<YOUR_APPLICATION_ID>",
     clientToken: "<CLIENT_TOKEN>",
     site: "datadoghq.com",
     service: "<SERVICE_NAME>",
     env: "<ENV_NAME>",
     sessionSampleRate: 100,
     sessionReplaySampleRate: 20,
     trackUserInteractions: true,
     trackResources: true,
     trackLongTasks: true,
   });

   export default function DatadogInit() {
     return null;
   }
   {{< /code-block >}}

3. Agregue el componente a su [diseño raíz][1]:

   {{< code-block lang="tsx" filename="app/layout.tsx" disable_copy="false" >}}
   import DatadogInit from "@/components/datadog-init";

   export default function RootLayout({ children }: { children: React.ReactNode }) {
     return (
       <html lang="en">
         <body>
           <DatadogInit />
           {children}
         </body>
       </html>
     );
   }
   {{< /code-block >}}

[1]: https://nextjs.org/docs/app/building-your-application/routing/layouts-and-templates

{{% /tab %}}
{{% tab "CDN asíncrono" %}}

Use el componente `Script` de Next.js para cargar RUM de forma asíncrona:

{{< code-block lang="tsx" filename="app/layout.tsx" disable_copy="false" >}}
import Script from "next/script";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <Script id="datadog-rum">
        {`
          (function(h,o,u,n,d) {
            h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
            d=o.createElement(u);d.async=1;d.src=n;d.crossOrigin=''
            n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
          })(window,document,'script','https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js','DD_RUM')
          window.DD_RUM.onReady(function() {
            window.DD_RUM.init({
              clientToken: '<CLIENT_TOKEN>',
              applicationId: '<YOUR_APPLICATION_ID>',
              site: 'datadoghq.com',
              service: '<SERVICE_NAME>',
              env: '<ENV_NAME>',
              sessionSampleRate: 100,
              sessionReplaySampleRate: 20,
            });
          })
        `}
      </Script>
      <body>{children}</body>
    </html>
  );
}
{{< /code-block >}}

{{% /tab %}}
{{% tab "CDN síncrono" %}}

Use `strategy="beforeInteractive"` para cargar RUM de forma síncrona antes de que la página se vuelva interactiva:

{{< code-block lang="tsx" filename="app/layout.tsx" disable_copy="false" >}}
import Script from "next/script";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Script
          id="dd-rum-sync"
          src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js"
          crossOrigin=""
          type="text/javascript"
          strategy="beforeInteractive"
        />
        <Script id="datadog-rum">
          {`
            window.DD_RUM && window.DD_RUM.init({
              clientToken: '<CLIENT_TOKEN>',
              applicationId: '<YOUR_APPLICATION_ID>',
              site: 'datadoghq.com',
              service: '<SERVICE_NAME>',
              env: '<ENV_NAME>',
              sessionSampleRate: 100,
              sessionReplaySampleRate: 20,
            });
          `}
        </Script>
        {children}
      </body>
    </html>
  );
}
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

### Pages Router {#pages-router}

El [Pages Router][10] se ejecuta en el cliente, por lo que puede inicializar RUM directamente en [`_app.tsx`][11].

{{< tabs >}}
{{% tab "npm" %}}

1. Instale el SDK de RUM:

   ```bash
   npm install @datadog/browser-rum
   ```

2. Inicialice RUM en su componente App personalizado:

   {{< code-block lang="tsx" filename="pages/_app.tsx" disable_copy="false" >}}
   import type { AppProps } from "next/app";
   import { datadogRum } from "@datadog/browser-rum";

   datadogRum.init({
     applicationId: "<YOUR_APPLICATION_ID>",
     clientToken: "<CLIENT_TOKEN>",
     site: "datadoghq.com",
     service: "<SERVICE_NAME>",
     env: "<ENV_NAME>",
     sessionSampleRate: 100,
     sessionReplaySampleRate: 20,
     trackUserInteractions: true,
     trackResources: true,
     trackLongTasks: true,
   });

   export default function App({ Component, pageProps }: AppProps) {
     return <Component {...pageProps} />;
   }
   {{< /code-block >}}

{{% /tab %}}
{{% tab "CDN asíncrono" %}}

Use el componente `Script` de Next.js para cargar RUM de forma asíncrona:

{{< code-block lang="tsx" filename="pages/_app.tsx" disable_copy="false" >}}
import type { AppProps } from "next/app";
import Script from "next/script";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Script id="datadog-rum">
        {`
          (function(h,o,u,n,d) {
            h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
            d=o.createElement(u);d.async=1;d.src=n;d.crossOrigin=''
            n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
          })(window,document,'script','https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js','DD_RUM')
          window.DD_RUM.onReady(function() {
            window.DD_RUM.init({
              clientToken: '<CLIENT_TOKEN>',
              applicationId: '<YOUR_APPLICATION_ID>',
              site: 'datadoghq.com',
              service: '<SERVICE_NAME>',
              env: '<ENV_NAME>',
              sessionSampleRate: 100,
              sessionReplaySampleRate: 20,
            });
          })
        `}
      </Script>
      <Component {...pageProps} />
    </>
  );
}
{{< /code-block >}}

{{% /tab %}}
{{% tab "CDN síncrono" %}}

Use `strategy="beforeInteractive"` para cargar RUM de forma síncrona antes de que la página se vuelva interactiva:

{{< code-block lang="tsx" filename="pages/_app.tsx" disable_copy="false" >}}
import type { AppProps } from "next/app";
import Script from "next/script";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Script
        id="dd-rum-sync"
        src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js"
        crossOrigin=""
        type="text/javascript"
        strategy="beforeInteractive"
      />
      <Script id="datadog-rum">
        {`
          window.DD_RUM && window.DD_RUM.init({
            clientToken: '<CLIENT_TOKEN>',
            applicationId: '<YOUR_APPLICATION_ID>',
            site: 'datadoghq.com',
            service: '<SERVICE_NAME>',
            env: '<ENV_NAME>',
            sessionSampleRate: 100,
            sessionReplaySampleRate: 20,
          });
        `}
      </Script>
      <Component {...pageProps} />
    </>
  );
}
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## Verifique y despliegue {#verify-and-deploy}

1. Ejecute su aplicación localmente y visualice los [datos recopilados][12] en [paneles][13] o cree una consulta de búsqueda en [RUM Explorer][14].
2. Despliegue sus cambios. Mientras lo hace, no olvide cambiar su entorno y versión para que pueda encontrar sus sesiones de producción más adelante.

## Monitoreo de backend {#backend-monitoring}

Para conectar RUM con sus trazas de backend:

1. Configure [RUM and Traces][5] para correlacionar los datos de frontend y backend.
2. Configure el [soporte de OpenTelemetry][6] si usa APM.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://nextjs.org/
[2]: https://app.datadoghq.com/rum/performance-monitoring
[3]: /es/real_user_monitoring/setup/data_collected/?platform=browser
[4]: /es/real_user_monitoring/administer_and_extend_rum/dashboards/
[5]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser#setup
[6]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser#opentelemetry-support
[7]: https://vercel.com
[8]: https://nextjs.org/docs/app
[9]: https://nextjs.org/docs/app/building-your-application/rendering/client-components
[10]: https://nextjs.org/docs/pages
[11]: https://nextjs.org/docs/pages/building-your-application/routing/custom-app
[12]: /es/real_user_monitoring/setup/data_collected/?platform=browser
[13]: /es/real_user_monitoring/administer_and_extend_rum/dashboards/
[14]: https://app.datadoghq.com/rum/sessions