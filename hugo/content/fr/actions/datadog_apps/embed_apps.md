---
description: Intégrez une application Datadog publiée dans les dashboards, les notebooks,
  la page d'accueil de l'Internal Developer Portal, le panneau latéral de Catalog,
  les pages de service APM et les files d'attente d'annotations d'Agent Observability.
further_reading:
- link: /actions/datadog_apps/
  tag: Documentation
  text: Apps Datadog
- link: /actions/app_builder/embedded_apps/
  tag: Documentation
  text: Intégrez des applications App Builder
- link: https://www.npmjs.com/package/@datadog/apps-frontend
  tag: Site externe
  text: package @datadog/apps-frontend sur npm
title: Intégrez des applications
---
Intégrez des [applications Datadog][1] dans d'autres produits Datadog pour placer des outils opérationnels directement dans les surfaces où les utilisateurs étudient les problèmes et prennent des mesures. Une application intégrée peut afficher son expérience existante ou répondre au contexte en direct fourni par son host, comme la plage temporelle et les variables de modèle d'un dashboard.

## Prérequis {#prerequisites}

- Une application Datadog créée, importée et publiée
- Autorisation d'utiliser l'application et de modifier la surface de destination

Pour plus d'informations sur la création, l'importation et la publication d'une application, consultez [Apps Datadog][1].

## Intégrer une application {#embed-an-app}

<div class="alert alert-info">Vous pouvez intégrer une application uniquement dans l'interface utilisateur Datadog. Les agents IA ne peuvent pas intégrer d'applications.</div>

Une fois que vous avez téléversé et publié une application, vous pouvez l'ajouter à une surface Datadog prise en charge sans modifier l'application.

Vous pouvez intégrer une application depuis l'application elle-même ou depuis la surface où vous souhaitez qu'elle apparaisse.

### Intégrer depuis l'application {#embed-from-the-app}

1. Dans la [liste des applications][2], ouvrez l'application publiée que vous souhaitez intégrer.
1. En haut de la page, cliquez sur **+ Add to Dashboard**, ou cliquez sur la flèche vers le bas à côté et sélectionnez un type de destination dans le menu.
1. Sélectionnez la destination, puis cliquez sur **Save**.

### Intégrer depuis la destination {#embed-from-the-destination}

{{< tabs >}}
{{% tab "Dashboard" %}}

1. Ouvrez le dashboard où vous souhaitez ajouter l'application.
1. Cliquez sur **Add Widgets** pour ouvrir le panneau de widgets.
1. Sélectionnez l'onglet **Apps**, puis faites glisser le widget **Apps** sur le dashboard.
1. Dans l'éditeur, choisissez l'application dans la liste déroulante **Select app**. Pour limiter la liste aux applications que vous possédez, activez **My Apps Only**.
1. Redimensionnez le widget, puis enregistrez le dashboard.

{{% /tab %}}
{{% tab "Notebook" %}}

1. Ouvrez le notebook où vous souhaitez ajouter l'application.
1. Ajoutez une cellule et sélectionnez le type de cellule **Apps**.
1. Choisissez l'application dans la liste déroulante.
1. Enregistrez le notebook.

La cellule **Apps** utilise la plage temporelle du notebook. Pour lire la plage temporelle dans l'application, utilisez l'entrée `datadogNotebook`.

{{% /tab %}}
{{% tab "Panneau latéral du Catalog" %}}

1. Accédez au [Catalog][1] et sélectionnez un service.
1. Dans le panneau latéral du service, sélectionnez l'onglet **+ Add App**.
1. Choisissez l'application dans la liste déroulante. Pour limiter la liste aux applications que vous possédez, activez **My Apps Only**.

[1]: https://app.datadoghq.com/services

{{% /tab %}}
{{% tab "Page de service APM" %}}

1. Ouvrez la page de service APM pour le service.
1. Dans la navigation de gauche, cliquez sur **Add app** sous le mode où vous souhaitez que l'application apparaisse : **Info**, **Health**, **Govern** ou **Configuration**.
1. Dans la boîte de dialogue **Add an App**, choisissez l'application dans le menu déroulant **Select an app**, puis cliquez sur **Add**.

L'application apparaît dans une section qui lui est propre dans ce mode. Pour lire le service, l'environnement et la plage temporelle dans l'application, utilisez l'entrée `datadogServicePage`.

{{% /tab %}}
{{% tab "File d'attente d'annotations d'Agent Observability" %}}

1. Ouvrez une interaction dans une file d'attente d'annotations.
1. Ouvrez le menu des vues.
1. Sous **My Custom Views** ou **All Custom Views**, sélectionnez l'application.

L'application remplace l'affichage par défaut de l'interaction. Pour plus d'informations, consultez [Vues d'annotation][1]. Pour lire la trace et le span sélectionné dans l'application, utilisez l'entrée `datadogAnnotationInteraction`.

[1]: /fr/llm_observability/investigate/annotation_queues/#annotation-views

{{% /tab %}}
{{< /tabs >}}

Une fois l'application intégrée, vous pouvez [configurer l'application](#customize-the-embedded-experience) pour qu'elle réponde au contexte, au thème ou à l'état du lien partagé de son host. Ensuite, [vérifiez-la](#verify-the-app). Une application intégrée affiche la version la plus récemment publiée ; publiez donc vos modifications avant de l'intégrer.

## Personnalisez l'expérience intégrée {#customize-the-embedded-experience}

Si ce n'est pas déjà fait, installez le package [`@datadog/apps-frontend`][3] dans l'application :

```shell
npm install @datadog/apps-frontend
```

Pour qu'une application intégrée réponde à son host Datadog, conservez `DatadogAppProvider` à la racine de l'application. Le fournisseur établit la communication avec le host Datadog, rend les entrées du host disponibles pour les hooks et préserve l'état de l'URL de l'application dans les liens Datadog partagés.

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

L'échafaudage standard des applications Datadog inclut ce fournisseur par défaut. Chaque hook `@datadog/apps-frontend` doit être rendu en dessous, alors conservez le fournisseur en place lorsque vous restructurez l'application.

### Lire les entrées du host {#read-host-inputs}

Les entrées du host sont des valeurs et des fonctions fournies par le produit Datadog contenant l'application. Par exemple, un dashboard peut fournir sa plage horaire actuelle et ses variables de modèle, tandis que le panneau latéral du Catalog peut fournir le service qu'il affiche.

Les valeurs du host se mettent à jour automatiquement lorsque le contexte du produit environnant change.

Importez `useDatadogAppInput` et le schéma d'entrée pour la surface de produit concernée :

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

Pour les définitions TypeScript complètes, consultez la [`@datadog/apps-frontend` source sur npm][4].

#### États d'entrée {#input-states}

`useDatadogAppInput` renvoie un objet d'état dont `status` est `pending`, `ready`, `unavailable` ou `failed`. Les valeurs sont disponibles dans `fields` uniquement lorsque le statut est `ready`.

`unavailable` est un résultat normal plutôt qu'une erreur. Cela signifie que l'application s'exécute sur une surface qui ne fournit pas cette entrée, comme la lecture de `datadogDashboard` dans un notebook. Affichez une solution de secours pour ce cas.

Par exemple :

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

### Entrées disponibles {#available-inputs}

{{< tabs >}}
{{% tab "Thème" %}}

Utilisez `datadogTheme` pour répondre au thème actuellement utilisé par le host Datadog.

```typescript
const theme = useDatadogAppInput(datadogTheme);
```

Lorsque le statut est `ready`, `fields` fournit :

```typescript
{
  theme: 'light' | 'dark';
}
```

La valeur se met à jour lorsque l'utilisateur change le thème Datadog.

Si l'application utilise [DRUIDS][1], vous pouvez utiliser `DruidsEnvironmentWithThemeInput` pour appliquer automatiquement le thème du host :

```typescript
import { DruidsEnvironmentWithThemeInput } from '@datadog/apps-frontend/druids/react';

<DatadogAppProvider>
  <DruidsEnvironmentWithThemeInput defaultThemePreference="light">
    <App />
  </DruidsEnvironmentWithThemeInput>
</DatadogAppProvider>
```

[1]: /fr/actions/datadog_apps/development_reference/#ui-components

{{% /tab %}}
{{% tab "Dashboard" %}}

Utilisez `datadogDashboard` pour lire la plage temporelle actuelle et les variables de modèle d'un dashboard.

```typescript
const dashboard = useDatadogAppInput(datadogDashboard);
```

Lorsque le statut est `ready`, `fields` fournit :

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

Utilisez la plage temporelle pour limiter les requêtes de l'application au dashboard. Utilisez les variables de modèle pour appliquer les mêmes filtres de service, d'environnement, d'équipe ou autres utilisés par le dashboard environnant.

{{% /tab %}}
{{% tab "Notebook" %}}

Utilisez `datadogNotebook` pour lire la plage temporelle actuelle et les variables de modèle d'un notebook.

```typescript
const notebook = useDatadogAppInput(datadogNotebook);
```

Lorsque le statut est `ready`, `fields` fournit :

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

Utilisez ce contexte pour maintenir l'application synchronisée avec la plage temporelle et les filtres appliqués au notebook environnant.

{{% /tab %}}
{{% tab "Panneau latéral du Catalog" %}}

Utilisez `datadogServicePanel` pour identifier le service affiché dans le panneau latéral du catalogue.

```typescript
const servicePanel = useDatadogAppInput(datadogServicePanel);
```

Lorsque le statut est `ready`, `fields` fournit :

```typescript
{
  service: string;
  close: () => undefined;
}
```

Utilisez `service` pour limiter le contenu de l'application au service sélectionné. Appelez `close()` lorsqu'une action de l'application doit fermer le panneau latéral.

{{% /tab %}}
{{% tab "Page de service APM" %}}

Utilisez `datadogServicePage` pour lire le service et les filtres affichés sur une page de service APM.

```typescript
const servicePage = useDatadogAppInput(datadogServicePage);
```

Lorsque le statut est `ready`, `fields` fournit :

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

Utilisez `scopeFilter` pour limiter les requêtes de l'application au service, à l'environnement et à la plage temporelle que l'utilisateur consulte. Les valeurs sont mises à jour lorsque l'utilisateur modifie les filtres ou la plage temporelle de la page.

{{% /tab %}}
{{% tab "File d'attente d'annotations d'Agent Observability" %}}

Utilisez `datadogAnnotationInteraction` pour lire la trace en cours d'examen dans une [file d'attente d'annotations][1] et le span sélectionné par le réviseur. L'entrée est en lecture seule.

```typescript
const input = useDatadogAppInput(datadogAnnotationInteraction);
```

Lorsque le statut est `ready`, `fields` fournit :

```typescript
{
  annotationInteraction:
    | { status: 'loading'; traceId: string; spanId: string }
    | { status: 'unavailable'; traceId: string; spanId: string }
    | { status: 'ready'; traceId: string; spanId: string; trace: Trace };
}
```

`annotationInteraction` possède son propre `status`, distinct de l'état de l'entrée. Un état d'entrée `ready` signifie que l'application est connectée à une file d'attente d'annotations. La trace elle-même peut encore être en cours de chargement ; vérifiez donc `annotationInteraction.status` :

- `loading` : La trace ou le contenu du span sélectionné est encore en cours de chargement.
- `unavailable` : La trace ou le contenu du span sélectionné ne peut pas être chargé, par exemple parce qu'il se trouve en dehors de la période de conservation. Affichez un contenu de repli qui identifie l'interaction avec `traceId` et `spanId`.
- `ready` : `trace` contient les spans de l'interaction.

`trace` a la structure suivante :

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

Utilisez `spanId` pour trouver le span sélectionné dans `trace.spans`. La trace complète est toujours fournie, et `spanId` ne la limite pas. Le contenu du span sélectionné est complet même lorsque `is_preview` est `true`. Les valeurs sont mises à jour lorsque le réviseur sélectionne un autre span ou passe à une autre interaction.

Le type de trace ne liste que certains champs. Les spans, `meta` et `trace` conservent également tous les champs instrumentés supplémentaires, afin que l'application puisse lire les données que le type ne liste pas.

[1]: /fr/llm_observability/investigate/annotation_queues/#annotation-views

{{% /tab %}}
{{< /tabs >}}

Ne supposez pas qu'une entrée disponible sur une surface de produit est disponible sur une autre. Demandez uniquement le contexte dont l'application a besoin et offrez une expérience utile lorsque ce contexte est absent.

## Préserver l'état dans les liens partagés {#preserve-state-in-shared-links}

`DatadogAppProvider` préserve la chaîne de requête et le fragment d'URL de l'application dans les liens Datadog partagés. Stockez l'état partageable — tel que les services sélectionnés, les filtres, les enregistrements ou les routes dans l'application — dans l'URL. Lorsqu'un autre utilisateur ouvre le lien partagé, l'application intégrée peut restaurer le même état.

### Partager l'état de l'application intégrée avec des liens profonds {#share-embedded-app-state-with-deep-links}

Les liens profonds sont automatiquement pris en charge avec le wrapper `DatadogAppProvider`. Si les liens profonds ne fonctionnent pas dans votre application, installez [`@datadog/apps-frontend`][3] et encapsulez l'application dans `DatadogAppProvider` dans `main.tsx` :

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

Aucune autre modification de code n'est requise. Toute navigation via `history.pushState`, `history.replaceState` ou par hachage dans l'application se reflète automatiquement dans l'URL de la page de host.

Pour désactiver les liens profonds, passez le module `datadog.deep-links` à `disabledModules` :

```tsx
<DatadogAppProvider disabledModules={['datadog.deep-links']}>
  {/* your app */}
</DatadogAppProvider>
```

<div class="alert alert-info">
Les liens profonds capturent uniquement l'état stocké dans l'URL de l'application. Ils ne capturent pas l'état des composants React ni les données du stockage local.
</div>

## Vérifiez l'application {#verify-the-app}

Après avoir intégré l'application, vérifiez les points suivants sur la surface où vous l'avez intégrée :

- **Accès** : Ouvrez la surface en tant qu'utilisateur ayant l'autorisation d'utiliser l'application mais ne l'ayant pas intégrée. L'application s'affiche au lieu d'une erreur d'autorisation.
- **Taille** : Redimensionnez l'application à la plus petite taille que vous prévoyez que les utilisateurs configureront. Le contenu reste lisible, sans dépassement ni coupure.
- **Contexte du host** : Modifiez le contexte du host, tel que la plage temporelle d'un dashboard ou la valeur d'une variable de modèle, et confirmez que l'application se met à jour. Si l'application affiche son `unavailable` repli à la place, c'est qu'elle lit une entrée que la surface ne fournit pas.
- **Liens partagés** : Modifiez l'état dans l'application, copiez le lien de partage Datadog et ouvrez-le dans une nouvelle session de navigateur. L'application restaure le même état.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/actions/datadog_apps/
[2]: https://app.datadoghq.com/app-builder/apps/list
[3]: https://www.npmjs.com/package/@datadog/apps-frontend
[4]: https://www.npmjs.com/package/@datadog/apps-frontend?activeTab=code