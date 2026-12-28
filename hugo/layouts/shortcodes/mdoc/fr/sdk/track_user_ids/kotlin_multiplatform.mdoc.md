## Définir les informations utilisateur {% #set-user-information %}

{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="Attributs utilisateur d'une session dans l'interface utilisateur RUM" /%}

| Attribut   | Type   | Description                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | Chaîne | (Requis) Identifiant utilisateur unique.                                              |
| `usr.name`  | Chaîne | (Optionnel) Nom facilement reconnaissable de l'utilisateur, affiché par défaut dans l'interface utilisateur RUM.              |
| `usr.email` | Chaîne | (Optionnel) E-mail de l'utilisateur, affiché dans l'interface utilisateur RUM si le nom d'utilisateur n'est pas présent. |

Pour identifier les sessions utilisateur, utilisez l'API `setUserInfo`, par exemple :

```kotlin
Datadog.setUserInfo("1234", "John Doe", "john@doe.com")
```

## Ajouter des propriétés utilisateur {% #add-user-properties %}

Pour ajouter des propriétés supplémentaires aux informations utilisateur déjà définies, utilisez l'API `addUserExtraInfo` :

```kotlin
Datadog.addUserExtraInfo(mapOf("plan" to "premium"))
```

## Effacer les informations utilisateur {% #clear-user-information %}

Pour effacer les informations utilisateur (par exemple, lorsque l'utilisateur se déconnecte), utilisez l'API `clearUserInfo` (nécessite le SDK Kotlin Multiplatform v1.3.0 ou version ultérieure) :

```kotlin
Datadog.clearUserInfo()
```

## Définir les informations de compte {% #set-account-information %}

Si votre application est utilisée par des organisations, des espaces de travail ou des locataires, ajoutez des informations de compte à vos sessions RUM pour :

* Analyser les performances et les erreurs par compte
* Savoir quels comptes sont les plus impactés par un problème
* Prioriser les correctifs en fonction de la valeur du compte

Ajoutez des informations de compte en plus des informations utilisateur. Cela ne remplace pas les informations utilisateur.

Le SDK transmet ces attributs :

| Attribut      | Type   | Description                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | Chaîne | (Requis) Identifiant de compte unique.                       |
| `account.name` | Chaîne | (Optionnel) Nom facilement reconnaissable du compte, affiché dans l'interface utilisateur RUM.  |

Pour identifier les comptes, utilisez l'API `setAccountInfo`. Par exemple :

```kotlin
Datadog.setAccountInfo("acct-1234", "Acme Corp", mapOf("tier" to "enterprise"))
```

Les clés transmises dans `extraInfo` sont ajoutées à l'attribut `account`, de sorte que `tier` est transmis sous la forme `account.tier`.

Pour ajouter des attributs au compte que vous avez déjà défini, utilisez `addAccountExtraInfo`. Appelez `setAccountInfo` en premier. L'ajout d'informations supplémentaires avant qu'un compte n'existe n'a aucun effet.

```kotlin
Datadog.addAccountExtraInfo(mapOf("seats" to 42))
```

Les informations de compte sont jointes aux événements RUM et aux logs.

## Effacer les informations de compte {% #clear-account-information %}

Pour effacer le compte (par exemple, lorsque l'utilisateur se déconnecte), utilisez `clearAccountInfo` :

```kotlin
Datadog.clearAccountInfo()
```

{% alert level="info" %}
L'effacement du compte vide l'attribut `account` sur la session active et la vue active. Pour conserver le compte sur les données déjà collectées, arrêtez la session avec `GlobalRumMonitor.get().stopSession()` ou la vue avec `GlobalRumMonitor.get().stopView()` avant d'effacer.
{% /alert %}
