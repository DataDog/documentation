## Définir les informations utilisateur {% #set-user-information %}

| Attribut | Type | Description |
| --- | --- | --- |
| `usr.id` | Chaîne | (Requis) Identifiant utilisateur unique. |
| `usr.name` | Chaîne | (Optionnel) Nom facilement reconnaissable, affiché par défaut dans l'interface utilisateur Datadog. |
| `usr.email` | Chaîne | (Optionnel) E-mail de l'utilisateur, affiché dans l'interface utilisateur lorsque le nom d'utilisateur n'est pas présent. |

Pour identifier les sessions utilisateur, appelez `SetUserInfo` sur le composant central :

{% tabs %}
{% tab label="C++" %}

```cpp
core->SetUserInfo("1234", "John Doe", "john@doe.com");
```

{% /tab %}
{% tab label="C" %}

```c
dd_core_set_user_info(core, "1234", "John Doe", "john@doe.com", NULL);
```

{% /tab %}
{% /tabs %}

## Ajouter des propriétés utilisateur {% #add-user-properties %}

Pour ajouter des propriétés supplémentaires à l'utilisateur actuel sans remplacer les informations utilisateur existantes, appelez `AddUserExtraInfo` sur le composant central.

## Effacer les informations utilisateur {% #clear-user-information %}

Pour supprimer toutes les informations utilisateur, par exemple lorsque l'utilisateur se déconnecte, appelez `ClearUserInfo` sur le composant central.

## Définir les informations de compte {% #set-account-information %}

Pour associer un compte (tel qu'une organisation, un espace de travail ou un locataire) à la session actuelle, appelez `SetAccountInfo` sur le composant central.

| Attribut | Type | Description |
| --- | --- | --- |
| `account.id` | Chaîne | (Requis) Identifiant de compte unique. |
| `account.name` | Chaîne | (Optionnel) Nom du compte, affiché dans l'interface utilisateur Datadog. |

{% tabs %}
{% tab label="C++" %}

```cpp
core->SetAccountInfo("org-456", "Acme Corp");
```

{% /tab %}
{% tab label="C" %}

```c
dd_core_set_account_info(core, "org-456", "Acme Corp", NULL);
```

{% /tab %}
{% /tabs %}

Pour fusionner des propriétés supplémentaires avec celles du compte actuel, appelez `AddAccountExtraInfo`.

## Effacer les informations du compte {% #clear-account-information %}

Pour supprimer toutes les informations du compte, appelez `ClearAccountInfo` sur le composant central.
