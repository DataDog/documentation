## Configurer le taux d'échantillonnage des sessions {% #configure-the-session-sample-rate %}

Utilisez le paramètre `sessionSampleRate` de votre configuration RUM pour définir le pourcentage de sessions que le SDK envoie à Datadog : `100` pour toutes, `0` pour aucune. Seules les sessions suivies envoient des événements RUM. La valeur par défaut est `100` :

```javascript
const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    TrackingConsent.GRANTED,
    {
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>',
            sessionSampleRate: 100,
        }
    }
);
```

Vous pouvez ajuster le taux d'échantillonnage des sessions, mais Datadog recommande d'utiliser des [filtres de rétention][1] pour contrôler le volume conservé. Pour la référence complète des paramètres, consultez [Paramètres d'initialisation][2].

## Récupérer l'ID de session {% #retrieve-the-session-id %}

Récupérer l'ID de session RUM peut vous aider à résoudre des problèmes. Par exemple, vous pouvez joindre l'ID de session aux demandes d'assistance, aux e-mails ou aux rapports de bug afin que votre équipe d'assistance puisse retrouver ultérieurement la session utilisateur dans Datadog.

Vous pouvez accéder à l'ID de session RUM au moment de l'exécution avec :

```javascript
import { DdRum } from '@datadog/mobile-react-native';

const rumSessionId = await DdRum.getCurrentSessionId();
```

[1]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=react_native#initialization-parameters
