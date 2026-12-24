Pour configurer le consentement au suivi, consultez l'étape **Configurer le consentement au suivi (conformité RGPD)** dans [Installer le SDK Datadog](/real_user_monitoring/setup/install/?platform=browser).

### Accéder au contexte interne {% #access-the-internal-context %}

Une fois le SDK RUM Browser initialisé, vous pouvez accéder au contexte interne du SDK. Cela fournit les identifiants principaux et les métadonnées que le SDK utilise en interne, tels que les ID de session et les détails de l'application.

Vous pouvez explorer les attributs suivants :

| Attribut      | Description                                                       |
| -------------- | ----------------------------------------------------------------- |
| application_id | ID de l'application.                                            |
| session_id     | ID de la session.                                                |
| user_action    | Objet contenant l'ID de l'action (ou undefined si aucune action n'est trouvée). |
| view           | Objet contenant les détails sur l'événement de vue actuel.           |

Pour plus d'informations, consultez [Données RUM Browser collectées][1].

Par exemple :

```json
{
  application_id : "xxx",
  session_id : "xxx",
  user_action: { id: "xxx" },
  view : {
    id : "xxx",
    referrer : "",
    url: "http://localhost:8080/",
    name: "homepage"
  }
}
```

Si vous le souhaitez, vous pouvez utiliser le paramètre `startTime` pour obtenir le contexte à un moment précis. Si le paramètre est omis, le contexte actuel est renvoyé.

```typescript
getInternalContext (startTime?: 'number' | undefined)
```

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.getInternalContext() // { session_id: "xxxx", application_id: "xxxx" ... }
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function () {
  window.DD_RUM.getInternalContext() // { session_id: "xxxx", application_id: "xxxx" ... }
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.getInternalContext() // { session_id: "xxxx", application_id: "xxxx" ... }
```

{% /tab %}
{% /tabs %}

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=browser
