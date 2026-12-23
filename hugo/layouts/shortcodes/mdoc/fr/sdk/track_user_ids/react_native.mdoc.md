{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="API utilisateur dans l'interface RUM" /%}

## Définir les informations utilisateur {% #set-user-information %}

| Attribut   | Type   | Description                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | Chaîne | (Requis) Identifiant utilisateur unique.                                              |
| `usr.name`  | Chaîne | (Facultatif) Nom lisible de l'utilisateur, affiché par défaut dans l'interface RUM.              |
| `usr.email` | Chaîne | (Facultatif) E-mail de l'utilisateur, affiché dans l'interface RUM si le nom de l'utilisateur n'est pas présent. |
| `usr.extraInfo` | Objet | (Facultatif) Incluez des attributs personnalisés, tels que le type d'abonnement et toute information propre à l'utilisateur qui enrichit son contexte dans les sessions RUM. |

Pour identifier les sessions utilisateur, utilisez l'API `setUserInfo`, par exemple :

```js
DdSdkReactNative.setUserInfo({
    id: '1337',
    name: 'John Smith',
    email: 'john@example.com',
    extraInfo: {
        type: 'premium'
    }
});
```

## Ajouter des propriétés utilisateur {% #add-user-properties %}

Pour ajouter ou mettre à jour des informations utilisateur, utilisez `addUserExtraInfo` pour modifier les détails de l'utilisateur existant :

```js
DdSdkReactNative.addUserExtraInfo({
    hasPaid: 'true'
});
```

## Effacer les informations utilisateur {% #clear-user-information %}

Pour effacer les informations utilisateur (par exemple, lorsque l'utilisateur se déconnecte), appelez l'API `clearUserInfo` :

```js
DdSdkReactNative.clearUserInfo();
```

## Définir les informations de compte {% #set-account-information %}

Si votre application est utilisée par des organisations, des espaces de travail ou des locataires, ajoutez des informations de compte à vos sessions RUM pour :

* Analyser les performances et les erreurs par compte
* Savoir quels comptes sont les plus impactés par un problème
* Prioriser les correctifs en fonction de la valeur du compte

Ajoutez des informations de compte en plus des informations utilisateur. Cela ne remplace pas les informations utilisateur.

Le SDK signale ces attributs :

| Attribut      | Type   | Description                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | Chaîne | (Requis) Identifiant de compte unique.                       |
| `account.name` | Chaîne | (Facultatif) Nom lisible du compte, affiché dans l'interface RUM.  |

Pour identifier les comptes, utilisez l'API `setAccountInfo`. Par exemple :

```js
DdSdkReactNative.setAccountInfo({
    id: 'acct-1234',
    name: 'Acme Corp',
    extraInfo: {
        tier: 'enterprise'
    }
});
```

Les clés transmises dans `extraInfo` sont ajoutées à l'attribut `account`, donc `tier` est signalé comme `account.tier`.

Pour ajouter des attributs au compte que vous avez déjà défini, utilisez `addAccountExtraInfo`. Appelez `setAccountInfo` en premier. Si aucun compte n'est défini, le SDK ignore les informations de compte supplémentaires et enregistre un avertissement.

```js
DdSdkReactNative.addAccountExtraInfo({
    seats: 42
});
```

Les informations de compte sont jointes aux événements RUM, aux logs et aux traces.

## Effacer les informations de compte {% #clear-account-information %}

Pour effacer les informations de compte (par exemple, lorsque l'utilisateur se déconnecte), utilisez `clearAccountInfo` :

```js
DdSdkReactNative.clearAccountInfo();
```

{% alert level="info" %}
L'effacement du compte vide l'attribut `account` sur la session active et la vue active. Pour conserver le compte sur les données déjà collectées, arrêtez la session ou la vue avant d'effacer les informations de compte.
{% /alert %}
