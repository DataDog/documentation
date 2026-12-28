## Consentement au suivi {% #tracking-consent %}

Pour vous aider à vous conformer aux réglementations telles que le RGPD et le CCPA, le SDK collecte et envoie des données en fonction du consentement au suivi de l'utilisateur final.

| Valeur | Comportement |
|-------|----------|
| `'granted'` (par défaut) | Le SDK collecte et envoie des données. |
| `'pending'` | Le SDK collecte des données et les conserve sur le disque. Il envoie les données si le consentement est accordé et les supprime si le consentement est refusé. |
| `'not-granted'` | Le SDK ne conserve ni n'envoie de nouvelles données. Les données stockées précédemment avec consentement sont toujours envoyées. |

Initialisez le SDK avec le consentement connu au démarrage, et mettez-le à jour avec `setTrackingConsent` lorsque l'utilisateur final répond :

```typescript
import { init, setTrackingConsent } from '@datadog/electron-sdk';

await init({
  // ...
  trackingConsent: 'pending',
});

// After the end user answers the consent prompt:
setTrackingConsent(accepted ? 'granted' : 'not-granted');
```

- Le refus du consentement met fin à la session. La valeur `'pending'` ou `'granted'` suivante démarre une nouvelle session. Le passage entre `'pending'` et `'granted'` maintient la session.
- Les événements RUM, les logs, les spans, les profils et les enregistrements Session Replay qui commencent alors que le consentement est refusé, ou alors qu'il est en attente avant d'être refusé, ne sont pas envoyés, même s'ils sont signalés après que le consentement a de nouveau été accordé.
- Le SDK ne restaure pas le consentement au lancement suivant, vous devez donc le transmettre à chaque lancement. Les données conservées alors que le consentement est en attente sont supprimées au lancement suivant si aucune décision n'a été prise.
- Appelez `setTrackingConsent` après la résolution de `init`. Un appel précédent pourrait être ignoré.
- Une valeur `trackingConsent` invalide interrompt `init`. Une valeur invalide transmise à `setTrackingConsent` est traitée comme `'not-granted'`.
- Le SDK démarre le rapporteur de plantage d'Electron, qui écrit localement des vidages de plantage natifs, indépendamment du consentement. Au lancement suivant, un plantage est évalué en fonction du consentement en vigueur au moment où il s'est produit, puis envoyé, conservé ou supprimé selon le consentement en vigueur lors de ce nouveau lancement. Son vidage est supprimé dans tous les cas.
- Les requêtes effectuées par le processus principal comportent des en-têtes de trace lorsque le consentement est `'granted'` ou `'pending'`, afin que leurs traces soient liées aux données envoyées si le consentement est accordé. Elles n'en comportent aucun lorsque le consentement est refusé.

### Processus de rendu {% #renderer-processes %}

Définissez le consentement dans le processus principal. Il s'applique aux processus de rendu autorisés par `allowedRendererHosts`, qui transmettent leurs données via le processus principal. Les autres processus de rendu exécutent le SDK navigateur de manière autonome, chacun avec son propre paramètre `trackingConsent`.

Pour les processus de rendu qui transmettent leurs données via le processus principal, le SDK navigateur n'est pas informé du consentement et continue la collecte. En conséquence :

- **En-têtes de trace** : les requêtes tracées par le SDK navigateur (`allowedTracingUrls`) comportent des en-têtes de trace, indépendamment du consentement.
- **Vues ouvertes lorsque le consentement est accordé après un refus** : la vue d'une page ouverte passe dans la nouvelle session lors de sa prochaine mise à jour, et la nouvelle session apparaît dans Datadog.
  - Contrairement aux autres données, la vue est envoyée même si elle a commencé alors que le consentement était refusé, ou alors qu'il était en attente avant d'être refusé.
  - La vue inclut tout ce qu'elle a mesuré depuis son démarrage.
  - La session précédente ne liste plus la vue.
  - Dans la nouvelle session, Session Replay ne rejoue la page qu'à partir de la vue suivante.

## Stockage des données {% #data-storage %}

Le SDK stocke les événements sur le disque avant de les envoyer à Datadog. Les événements sont conservés lors des redémarrages de l'application, de sorte que les données collectées avant un arrêt inattendu sont envoyées au prochain lancement.

Pour régler la manière dont le SDK traite par lots et envoie les événements stockés, définissez `batchSize` et `uploadFrequency` dans l'appel `init` du processus principal. Consultez [Paramètres d'initialisation][1].

[1]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#initialization-parameters
