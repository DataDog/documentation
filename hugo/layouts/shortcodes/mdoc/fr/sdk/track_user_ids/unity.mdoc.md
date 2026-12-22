{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="API utilisateur dans l'interface utilisateur RUM" style="width:90%" /%}

## Définir les informations utilisateur {% #set-user-information %}

| Attribut   | Type   | Description                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | Chaîne | (Requis) Identifiant utilisateur unique.                                              |
| `usr.name`  | Chaîne | (Facultatif) Nom d'affichage de l'utilisateur, affiché par défaut dans l'interface utilisateur RUM.              |
| `usr.email` | Chaîne | (Facultatif) E-mail de l'utilisateur, affiché dans l'interface utilisateur RUM si le nom d'utilisateur n'est pas présent. |

Pour identifier les sessions utilisateur, utilisez `SetUserInfo`. Par exemple :

```csharp
DatadogSdk.Instance.SetUserInfo("1234", "John Doe", "john@doe.com");
```

## Ajouter des propriétés utilisateur {% #add-user-properties %}

Pour ajouter des attributs personnalisés à l'utilisateur actuel, utilisez `AddUserExtraInfo`. Ces informations supplémentaires sont automatiquement appliquées aux logs, aux traces et aux événements RUM. Pour supprimer un attribut existant, définissez-le sur `null`.

```csharp
DatadogSdk.Instance.AddUserExtraInfo(new ()
{
 { "attribute_1", "foo" },
 { "attribute_2", null },
});
```

## Effacer les informations utilisateur {% #clear-user-information %}

Le SDK Unity ne documente pas d'API dédiée pour effacer les informations utilisateur. Pour supprimer des propriétés utilisateur individuelles, définissez-les sur `null` avec `AddUserExtraInfo`.
