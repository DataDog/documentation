## Définir les informations utilisateur {% #set-user-information %}

{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="API utilisateur dans l'interface utilisateur RUM" /%}

| Attribut   | Type   | Description                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | Chaîne | (Requis) Identifiant utilisateur unique.                                              |
| `usr.name`  | Chaîne | (Optionnel) Nom usuel de l'utilisateur, affiché par défaut dans l'interface utilisateur RUM.              |
| `usr.email` | Chaîne | (Optionnel) E-mail de l'utilisateur, affiché dans l'interface utilisateur RUM si le nom de l'utilisateur n'est pas renseigné. |

Pour identifier les sessions utilisateur, utilisez l'API `Datadog.setUserInfo(id:name:email:)`.

Par exemple :

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.setUserInfo(id: "1234", name: "John Doe", email: "john@doe.com")
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[DDDatadog setUserInfoWithUserId:@"1234" name:@"John Doe" email:@"john@doe.com" extraInfo:@{}];
```

{% /tab %}
{% /tabs %}

## Ajouter des propriétés utilisateur {% #add-user-properties %}

Pour ajouter des propriétés utilisateur supplémentaires aux propriétés précédemment définies, utilisez l'API `Datadog.addUserExtraInfo(_:)`.

```swift
import DatadogCore

Datadog.addUserExtraInfo(["company": "Foo"])
```

## Effacer les informations utilisateur {% #clear-user-information %}

Pour effacer les informations utilisateur (par exemple, lorsque l'utilisateur se déconnecte), utilisez l'API `Datadog.clearUserInfo()`.

```swift
import DatadogCore

Datadog.clearUserInfo()
```

## Définir les informations de compte {% #set-account-information %}

Si votre application est utilisée par des organisations, des espaces de travail ou des locataires, ajoutez des informations de compte à vos sessions RUM pour :

* Analyser les performances et les erreurs par compte
* Savoir quels comptes sont les plus touchés par un problème
* Prioriser les correctifs en fonction de la valeur du compte

Ajoutez des informations de compte en plus des informations utilisateur. Cela ne remplace pas les informations utilisateur.

Le SDK transmet ces attributs :

| Attribut      | Type   | Description                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | Chaîne | (Requis) Identifiant de compte unique.                       |
| `account.name` | Chaîne | (Optionnel) Nom usuel du compte, affiché dans l'interface utilisateur RUM.  |

Pour identifier les comptes, utilisez l'API `Datadog.setAccountInfo(id:name:extraInfo:)`.

Par exemple :

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.setAccountInfo(id: "acct-1234", name: "Acme Corp", extraInfo: ["tier": "enterprise"])
```

Pour ajouter des attributs au compte que vous avez déjà défini, utilisez `Datadog.addAccountExtraInfo(_:)`. Appelez `Datadog.setAccountInfo(id:name:extraInfo:)` en premier. L'ajout d'informations supplémentaires avant qu'un compte n'existe n'a aucun effet.

```swift
Datadog.addAccountExtraInfo(["seats": 42])
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[DDDatadog setAccountInfoWithAccountId:@"acct-1234" name:@"Acme Corp" extraInfo:@{@"tier": @"enterprise"}];
```

Pour ajouter des attributs au compte que vous avez déjà défini, utilisez `addAccountExtraInfo:`. Appelez `setAccountInfoWithAccountId:name:extraInfo:` en premier. L'ajout d'informations supplémentaires avant qu'un compte n'existe n'a aucun effet.

```objective-c
[DDDatadog addAccountExtraInfo:@{@"seats": @42}];
```

{% /tab %}
{% /tabs %}

Les clés transmises dans `extraInfo` sont ajoutées à l'attribut `account`, donc `tier` est signalé sous la forme `account.tier`.

Les informations de compte sont jointes aux événements RUM, aux logs, aux traces et aux rapports de crash.

## Effacer les informations de compte {% #clear-account-information %}

Pour effacer le compte (par exemple, lorsque l'utilisateur se déconnecte), utilisez `Datadog.clearAccountInfo()`.

{% tabs %}
{% tab label="Swift" %}

```swift
Datadog.clearAccountInfo()
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[DDDatadog clearAccountInfo];
```

{% /tab %}
{% /tabs %}

{% alert level="info" %}
L'effacement du compte vide l'attribut `account` sur la session active et la vue active. Pour conserver le compte sur les données déjà collectées, arrêtez la session avec `RUMMonitor.shared().stopSession()` ou la vue avec `stopView(viewController:attributes:)` avant d'effacer le compte.
{% /alert %}
