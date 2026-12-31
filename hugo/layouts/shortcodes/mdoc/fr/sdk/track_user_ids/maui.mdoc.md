## Définir les informations utilisateur {% #set-user-information %}

| Attribut | Type | Description |
|---|---|---|
| `usr.id` | Chaîne | (Requis) Identifiant utilisateur unique. |
| `usr.name` | Chaîne | (Optionnel) Nom d'affichage de l'utilisateur, affiché par défaut dans l'interface utilisateur RUM. |
| `usr.email` | Chaîne | (Optionnel) E-mail de l'utilisateur, affiché dans l'interface utilisateur RUM lorsque le nom d'utilisateur n'est pas présent. |

```csharp
// Set the user (id is required)
DdSdk.SetUserInfo("user-123", "Jane Doe", "jane@example.com",
    new Dictionary<string, object> { { "plan", "premium" } });
```

## Ajouter des propriétés utilisateur {% #add-user-properties %}

Pour ajouter des champs supplémentaires à l'utilisateur actuel, utilisez `AddUserExtraInfo`. Les champs fusionnent avec les informations utilisateur existantes.

```csharp
DdSdk.AddUserExtraInfo(new Dictionary<string, object> { { "subscription", "annual" } });
```

## Effacer les informations utilisateur {% #clear-user-information %}

Pour effacer les informations utilisateur, par exemple lors d'une déconnexion, utilisez `ClearUserInfo` :

```csharp
DdSdk.ClearUserInfo();
```

## Définir les informations de compte {% #set-account-information %}

Pour les applications B2B, `DdSdk.SetAccountInfo` associe une identité de compte à chaque événement. Utilisez-le en complément des informations utilisateur, et non à leur place.

| Attribut      | Type   | Description                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | Chaîne | (Requis) Identifiant de compte unique.                       |
| `account.name` | Chaîne | (Optionnel) Nom usuel du compte, affiché dans l'interface utilisateur RUM.  |

```csharp
DdSdk.SetAccountInfo("acct-456", "Acme Corp",
    new Dictionary<string, object> { { "tier", "enterprise" } });

DdSdk.AddAccountExtraInfo(new Dictionary<string, object> { { "region", "us-east" } });
```

Les clés transmises dans le dictionnaire d'informations supplémentaires sont ajoutées à l'attribut `account` ; ainsi, `tier` est signalé sous la forme `account.tier`. Appelez `SetAccountInfo` avant `AddAccountExtraInfo`. L'ajout d'informations supplémentaires avant qu'un compte n'existe n'a aucun effet.

## Effacer les informations du compte {% #clear-account-information %}

Pour supprimer les informations du compte, utilisez `ClearAccountInfo` :

```csharp
DdSdk.ClearAccountInfo();
```
