## Définir les informations utilisateur {% #set-user-information %}

| Attribut   | Type   | Description                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | Chaîne | (Obligatoire) Identifiant utilisateur unique.                                              |
| `usr.name`  | Chaîne | (Optionnel) Nom d'affichage de l'utilisateur, affiché par défaut dans l'interface utilisateur RUM.              |
| `usr.email` | Chaîne | (Optionnel) E-mail de l'utilisateur, affiché dans l'interface utilisateur RUM si le nom d'utilisateur n'est pas présent. |

Pour identifier les sessions utilisateur, définissez le champ global `datadogUserInfo` après l'initialisation du SDK. Par exemple :

```text
    m.global.setField("datadogUserInfo", { id: 42, name: "Abcd Efg", email: "abcd.efg@example.com"})
```

## Ajouter des propriétés utilisateur {% #add-user-properties %}

Le SDK Roku ne fournit pas d'API distincte pour ajouter des propriétés utilisateur. Pour mettre à jour les informations utilisateur, définissez à nouveau le champ `datadogUserInfo` avec l'ensemble complet des valeurs.

## Effacer les informations utilisateur {% #clear-user-information %}

Le SDK Roku ne fournit pas d'API pour effacer les informations utilisateur.
