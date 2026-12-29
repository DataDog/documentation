<!--
This partial contains troubleshooting content for the Electron SDK.
It can be included in the Electron SDK troubleshooting page or in the unified client_sdks view.
-->

## Présentation {% #overview %}

Si vous rencontrez un comportement inattendu avec le Datadog Electron SDK, utilisez ce guide pour résoudre les problèmes. Si vous continuez à rencontrer des difficultés, contactez le [support Datadog][1] pour obtenir de l'aide.

## Problèmes d'exécution {% #runtime-issues %}

### Les fenêtres de navigateur ouvertes avant que `init` ne se termine ne sont pas suivies {% #browser-windows-opened-before-init-completes-are-not-tracked %}

Les fenêtres ouvertes avant que `init` ne se termine ne sont pas suivies tant que vous ne les rechargez pas. Elles n'envoient rien, pas même les interactions qui maintiennent la session active. Si les utilisateurs finaux interagissent uniquement avec ces fenêtres, la session expire après 15 minutes d'inactivité et aucune nouvelle session ne démarre.

Pour corriger cela, attendez que `init` se termine avant de créer une fenêtre de navigateur, comme décrit dans [Initialiser le SDK dans le processus principal][2]. Si une fenêtre doit s'ouvrir plus tôt, rechargez-la une fois que `init` est terminé. Pour attendre le consentement de l'utilisateur final, appelez `init` au démarrage avec `trackingConsent: 'pending'` au lieu de le différer. Consultez [Consentement au suivi][8].

### L'appel `init` renvoie `false` {% #the-init-call-returns-false %}

`init` renvoie `false` si la configuration est invalide.

Pour corriger cela, vérifiez la configuration transmise à `init`. Appelez `init` une fois par lancement. Pour modifier le consentement au suivi ultérieurement, appelez `setTrackingConsent` au lieu d'appeler à nouveau `init`. Consultez [Consentement au suivi][8].

### Les événements du processus de rendu sont manquants {% #renderer-events-are-missing %}

Le processus principal n'accepte les événements que des processus de rendu dont le host est répertorié dans `allowedRendererHosts`. Les processus de rendu dont le host n'est pas répertorié ne communiquent pas via le processus principal. Leur SDK Browser s'exécute de manière autonome, leurs événements ne font donc pas partie des sessions de l'application.

Pour corriger cela, ajoutez le host de vos pages de rendu à `allowedRendererHosts`. Pour les protocoles personnalisés, utilisez le nom de host de l'URL. Par exemple, utilisez `myapp` pour `app://myapp/index.html`. Consultez [Hosts autorisés pour les processus de rendu][3] pour connaître les modèles pris en charge.

Vérifiez également que le [SDK Browser est configuré][4] dans les pages chargées par le processus de rendu.

### Aucun profil n'est collecté {% #no-profiles-are-collected %}

Le profilage du processus de rendu repose sur la JS Self-Profiling API, qui nécessite que la page soit servie avec l'en-tête de réponse HTTP `Document-Policy: js-profiling`. Les pages chargées depuis `file://` ne sont pas servies avec cet en-tête par défaut, le profilage n'est donc pas disponible pour elles.

Pour corriger cela, servez les pages du processus de rendu via un protocole dont vous contrôlez les en-têtes de réponse : un protocole personnalisé que vous gérez avec `protocol.handle`, ou un serveur HTTP local. Si vous utilisez un protocole personnalisé, enregistrez-le comme privilégié avec les privilèges `standard` et `secure` avant que l'application ne soit prête. Consultez [Collecter des profils frontend][5] pour la configuration complète.

### Un indicateur vital de durée personnalisé ne s'arrête jamais {% #a-custom-duration-vital-never-stops %}

Le SDK enregistre un indicateur vital de durée uniquement lorsque `startDurationVital` et `stopDurationVital` s'exécutent dans le même processus. Un indicateur vital démarré dans le processus principal ne peut pas être arrêté dans un processus de rendu, et vice versa.

Pour corriger cela, démarrez et arrêtez l'indicateur vital dans le même processus. Dans les processus de rendu, utilisez directement les API `@datadog/browser-rum` équivalentes. Consultez [Indicateurs vitaux de durée personnalisés][6].

### Certains événements ne sont pas supprimés par `beforeSendRum` {% #some-events-are-not-dropped-by-beforesendrum %}

Seul le renvoi de `false` depuis `beforeSendRum` supprime un événement. Toute autre valeur de retour conserve l'événement. Les événements de vue, de contexte d'exécution et de crash natif ne peuvent pas être supprimés.

Pour corriger cela, renvoyez `false` pour les événements qui peuvent être supprimés, et modifiez plutôt les champs modifiables des autres événements. Consultez [Modifier ou supprimer des événements RUM][7].

[1]: /fr/help
[2]: /fr/real_user_monitoring/setup/install/?platform=electron#initialize-the-sdk-in-the-main-process
[3]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[4]: /fr/real_user_monitoring/setup/install/?platform=browser
[5]: /fr/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=electron
[6]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=electron#custom-duration-vitals
[7]: /fr/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=electron
[8]: /fr/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
