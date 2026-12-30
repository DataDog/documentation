## Suivi automatique des vues {% #automatically-track-views %}

Par défaut, le SDK Browser suit une nouvelle vue chaque fois que le chemin de l'URL de la page change. Pour la plupart des sites, cela signifie que chaque chargement de page est suivi automatiquement, sans aucune configuration requise.

Le SDK RUM Browser génère un [événement de vue][1] pour chaque nouvelle page visitée par vos utilisateurs, ou lorsque l'URL de la page change (pour les applications monopages). Un nom de vue est calculé à partir de l'URL de la page actuelle, en supprimant automatiquement les identifiants variables. Un segment de chemin qui contient au moins un chiffre est considéré comme un identifiant variable. Par exemple, `/dashboard/1234` et `/dashboard/9a` deviennent `/dashboard/?`.

## Suivi manuel des vues {% #manually-track-views %}

Pour les applications monopages où l'URL ne change pas toujours entre les écrans, ou lorsque vous souhaitez utiliser vos propres noms de vue, effectuez un suivi manuel des vues. À partir de la [version 2.17.0][2], vous pouvez remplacer les noms de vue RUM par défaut et attribuer des vues à un service dédié appartenant à une équipe.

1. Définissez `trackViewsManually` sur `true` lors de l'initialisation du SDK RUM Browser.

   {% tabs %}
   {% tab label="NPM" %}

   ```javascript
   import { datadogRum } from '@datadog/browser-rum';

   datadogRum.init({
         ...,
         trackViewsManually: true,
         ...
   });
   ```

   {% /tab %}
   {% tab label="CDN async" %}

   ```javascript
   window.DD_RUM.onReady(function() {
         window.DD_RUM.init({
            ...,
            trackViewsManually: true,
            ...
         })
   })
   ```

   {% /tab %}
   {% tab label="CDN sync" %}

   ```javascript
   window.DD_RUM &&
         window.DD_RUM.init({
            ...,
            trackViewsManually: true,
            ...
         });
   ```

   {% /tab %}
   {% /tabs %}

2. Démarrez une vue pour chaque nouvelle page ou changement de route avec `startView()`. Les données RUM sont collectées au démarrage de la vue.

   ```javascript
   import { datadogRum } from '@datadog/browser-rum';

   datadogRum.startView('checkout')
   ```

Si vous utilisez React, Angular, Vue ou un autre framework frontend, Datadog recommande d'appeler `startView()` depuis le routeur du framework afin que les vues correspondent aux changements de route.

### Définir le service, la version et le contexte de la vue {% #define-the-view-service-version-and-context %}

À partir de la [version 4.13.0][3], vous pouvez transmettre un objet à `startView()` pour définir le nom de la vue et, éventuellement, le service et la version associés :

- **Nom de la vue** : Par défaut, le chemin de l'URL de la page.
- **Service** : Par défaut, le service par défaut spécifié lors de la création de votre application RUM.
- **Version** : Par défaut, la version par défaut spécifiée lors de la création de votre application RUM.

```javascript
datadogRum.startView({
  name: 'checkout',
  service: 'purchase',
  version: '1.2.3'
})
```

À partir de la [version 5.28.0][4], vous pouvez également transmettre un objet `context` à `startView()`. Le contexte est ajouté à la vue et à ses événements enfants (tels que les actions, les erreurs et les timings). Pour ajouter ou remplacer le contexte de la vue après le démarrage de la vue, consultez [Ajouter des attributs de vue][5].

Pour les attributs collectés, consultez [Données collectées](/real_user_monitoring/setup/data_collected/?platform=browser#view-timing-attributes).

[1]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v2170
[3]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v4130
[4]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v5280
[5]: /fr/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-view-attributes
