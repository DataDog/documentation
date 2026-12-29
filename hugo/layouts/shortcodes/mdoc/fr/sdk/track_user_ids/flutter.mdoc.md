{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="API utilisateur dans l'interface utilisateur RUM" style="width:90%" /%}

## Définir les informations utilisateur {% #set-user-information %}

| Attribut   | Type   | Description                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | Chaîne | (Requis) Identifiant utilisateur unique.                                              |
| `usr.name`  | Chaîne | (Optionnel) Nom d'affichage de l'utilisateur, affiché par défaut dans l'interface utilisateur RUM.              |
| `usr.email` | Chaîne | (Optionnel) E-mail de l'utilisateur, affiché dans l'interface utilisateur RUM si le nom d'utilisateur n'est pas présent. |

Pour identifier les sessions utilisateur, utilisez `DatadogSdk.setUserInfo`.

Par exemple :

```dart
DatadogSdk.instance.setUserInfo("1234", "John Doe", "john@doe.com");
```

## Ajouter des propriétés utilisateur {% #add-user-properties %}

Vous pouvez ajouter des attributs personnalisés à votre session utilisateur. Ces informations supplémentaires sont automatiquement appliquées aux logs, aux traces et aux événements RUM.

Pour supprimer un attribut existant, définissez-le sur `null`.

Par exemple :

```dart
DatadogSdk.instance.addUserExtraInfo({
 'attribute_1': 'foo',
 'attribute_2': null,
});
```

## Effacer les informations utilisateur {% #clear-user-information %}

Pour effacer les informations utilisateur (par exemple, lorsque l'utilisateur se déconnecte), utilisez l'API `clearUserInfo` (nécessite le SDK Flutter v2.12.0 ou version ultérieure) :

```dart
DatadogSdk.instance.clearUserInfo();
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
| `account.name` | Chaîne | (Optionnel) Nom d'affichage du compte, affiché dans l'interface utilisateur RUM.  |

Pour identifier les comptes, utilisez `DatadogSdk.setAccountInfo`.

Par exemple :

```dart
DatadogSdk.instance.setAccountInfo(
  id: 'acct-1234',
  name: 'Acme Corp',
  extraInfo: {'tier': 'enterprise'},
);
```

Les clés transmises dans `extraInfo` sont ajoutées à l'attribut `account` : `tier` est donc transmis sous la forme `account.tier`.

Pour ajouter des attributs au compte que vous avez déjà défini, utilisez `addAccountExtraInfo`. Appelez `setAccountInfo` en premier. L'ajout d'informations supplémentaires avant l'existence d'un compte n'a aucun effet. Pour supprimer un attribut existant, définissez-le sur `null`.

```dart
DatadogSdk.instance.addAccountExtraInfo({
  'seats': 42,
});
```

Les informations de compte sont associées aux événements RUM, aux logs et aux traces.

## Effacer les informations de compte {% #clear-account-information %}

Pour effacer les informations de compte (par exemple, lorsque l'utilisateur se déconnecte), utilisez `clearAccountInfo`.

```dart
DatadogSdk.instance.clearAccountInfo();
```

{% alert level="info" %}
L'effacement du compte vide l'attribut `account` sur la session active et la vue active. Pour conserver les informations de compte dans les données déjà collectées, arrêtez la session avec `DatadogRum.stopSession` ou la vue avec `DatadogRum.stopView` avant de les effacer.
{% /alert %}
