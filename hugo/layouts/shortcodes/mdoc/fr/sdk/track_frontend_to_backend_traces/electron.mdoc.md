## Traces du processus principal {% #main-process-traces %}

Le SDK Electron utilise et configure `dd-trace-js`, donc le traçage ne nécessite aucune configuration supplémentaire. Le SDK génère des traces pour l'activité suivante du processus principal :

- Requêtes réseau
- Exécution de commande

Les requêtes effectuées par le processus principal comportent des en-têtes de trace lorsque le consentement au suivi est `'granted'` ou `'pending'`. Elles n'en comportent aucun lorsque le consentement est refusé. Consultez [Gérer la collecte des données][1].

### Taux d'échantillonnage des traces {% #trace-sampling-rate %}

Définissez `traceSampleRate` dans l'appel `init` du processus principal sur le pourcentage de traces du processus principal à conserver lorsqu'aucune règle `traceSamplingRules` ne correspond, de `0` à `100`. La valeur par défaut est `100`.

### Règles d'échantillonnage des traces {% #trace-sampling-rules %}

Utilisez `traceSamplingRules` pour contrôler les traces du processus principal que le SDK conserve. Le SDK évalue les règles dans l'ordre lorsqu'une trace racine démarre. La première règle correspondante définit le pourcentage de traces à conserver, et les traces qui ne correspondent à aucune règle utilisent `traceSampleRate`.

| Champ | Requis | Description |
|-------|----------|-------------|
| `sampleRate` | Oui | Pourcentage de traces correspondantes à conserver, de `0` à `100`. |
| `name` | Non | Correspond au nom de l'opération du span racine, tel que `http.request`. |
| `resource` | Non | Correspond à la ressource du span racine, telle que la méthode HTTP `GET`. |
| `tags` | Non | Correspond aux tags du span racine par nom et par valeur. Chaque tag configuré doit correspondre. |

Les modèles sont des globs insensibles à la casse. Les spans enfants héritent de la décision de leur span racine.

```typescript
await init({
  // ...
  traceSamplingRules: [{ tags: { 'http.url': '*/health' }, sampleRate: 0 }],
});
```

## Traces du processus de rendu {% #renderer-process-traces %}

Pour connecter les requêtes effectuées par les processus de rendu aux traces du backend, configurez `allowedTracingUrls` dans le Browser SDK. Consultez [Suivre les traces du frontend vers le backend pour le Browser SDK][2].

[1]: /fr/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
[2]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser
