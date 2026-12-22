Utilisez `beforeSendRum` pour modifier ou supprimer des événements RUM du processus principal et des processus de rendu avant que le SDK ne les envoie à Datadog. Le rappel reçoit l'événement et un objet avec le `source` de l'événement, soit `'main'`, soit `'renderer'`.

```typescript
await init({
  // ...
  beforeSendRum: (event, { source }) => {
    if (event.type === 'error') {
      event.error.message = event.error.message.replace(/token=[^&\s]+/g, 'token=[REDACTED]');
      event.error.stack = event.error.stack?.replace(/token=[^&\s]+/g, 'token=[REDACTED]');
    }
    if (source === 'main' && event.context?.internal === true) {
      return false;
    }
    return true;
  },
});
```

## Supprimer des événements RUM {% #drop-rum-events %}

Retournez `false` pour supprimer un événement. Toute autre valeur de retour conserve l'événement. Les événements de vue, de contexte d'exécution et de crash natif ne peuvent pas être supprimés.

## Attributs modifiables {% #modifiable-attributes %}

Vous pouvez modifier les champs suivants :

- Tous les événements : `context`, `service`, `version` et `execution_context.name`
- Événements des processus de rendu : `view.name`, `view.url` et `view.referrer`
- Événements de vue des processus de rendu : `view.performance.lcp.resource_url`
- Erreurs : `error.message`, `error.stack`, `error.handling_stack`, `error.resource.url`, `error.fingerprint` et `_dd.debug_ids`
- Ressources : `resource.url`, variables GraphQL, en-têtes de requête et de réponse, motifs de fermeture et protocoles WebSocket
- Actions : `action.target.name`
- Tâches longues : URL des sources des scripts, appelants et `_dd.debug_ids`

Tous les autres champs, tels que les identifiants, la session et l'application, restent inchangés.

Lorsque vous écrivez le rappel `beforeSendRum`, tenez compte des points suivants :

- Le rappel est synchrone. Faites en sorte qu'il soit rapide.
- Les champs de chaîne modifiables doivent rester des chaînes. Pour effacer un champ, définissez-le sur une chaîne vide. La suppression d'un champ ou l'attribution de la valeur `null` ou `undefined` à ce champ est ignorée.
- Si le rappel déclenche une erreur, le SDK consigne l'erreur dans les logs et envoie l'événement inchangé.
- Le SDK ne détecte pas automatiquement les informations personnellement identifiables (PII).

## Événements des processus de rendu {% #renderer-events %}

Les événements provenant des processus de rendu passent d'abord par le rappel `beforeSend` du [Browser SDK][1], puis par `beforeSendRum` une fois que le processus principal a ajouté son contexte. Supprimer un événement de rendu dans `beforeSendRum` empêche son envoi, mais n'annule ni ce que le Browser SDK a déjà comptabilisé ni l'activité que l'Electron SDK a déjà enregistrée dans la session.

[1]: /fr/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser
