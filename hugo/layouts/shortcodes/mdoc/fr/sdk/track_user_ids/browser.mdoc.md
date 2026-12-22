{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="API utilisateur dans l'interface utilisateur RUM" /%}

| Attribut  | Type | Requis |  Description                                                                                              |
|------------|------|------|----------------------------------------------------------------------------------------------------|
| `usr.id`    | Chaîne | Oui | Identifiant utilisateur unique.                                                                                  |
| `usr.name`  | Chaîne | Non | Nom d'affichage de l'utilisateur, affiché par défaut dans l'interface utilisateur RUM.                                                  |
| `usr.email` | Chaîne | Non | E-mail de l'utilisateur, affiché dans l'interface utilisateur RUM si le nom d'utilisateur n'est pas présent. Il est également utilisé pour récupérer les Gravatars. |

**Remarque** : Public User est affiché dans l'interface utilisateur RUM lorsque `usr.name` n'est pas défini, même si `usr.email` et `usr.id` sont définis.

## Définir les informations utilisateur {% #set-user-information %}

`datadogRum.setUser(<USER_CONFIG_OBJECT>)`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.setUser({
    id: '1234',
    name: 'John Doe',
    email: 'john@doe.com',
    plan: 'premium',
    ...
})
```

{% /tab %}
{% tab label="CDN asynchrone" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setUser({
        id: '1234',
        name: 'John Doe',
        email: 'john@doe.com',
        plan: 'premium',
        ...
    })
})
```

{% /tab %}
{% tab label="CDN synchrone" %}

```javascript
window.DD_RUM && window.DD_RUM.setUser({
    id: '1234',
    name: 'John Doe',
    email: 'john@doe.com',
    plan: 'premium',
    ...
})
```

{% /tab %}
{% /tabs %}

### Accéder aux informations utilisateur {% #access-user-information %}

`datadogRum.getUser()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.getUser()
```

{% /tab %}
{% tab label="CDN asynchrone" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.getUser()
})
```

{% /tab %}
{% tab label="CDN synchrone" %}

```javascript
window.DD_RUM && window.DD_RUM.getUser()
```

{% /tab %}
{% /tabs %}

## Ajouter des propriétés utilisateur {% #add-user-properties %}

Ajoutez ou remplacez une propriété utilisateur :

`datadogRum.setUserProperty('<USER_KEY>', <USER_VALUE>)`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.setUserProperty('name', 'John Doe')
```

{% /tab %}
{% tab label="CDN asynchrone" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setUserProperty('name', 'John Doe')
})
```

{% /tab %}
{% tab label="CDN synchrone" %}

```javascript
window.DD_RUM && window.DD_RUM.setUserProperty('name', 'John Doe')
```

{% /tab %}
{% /tabs %}

### Supprimer une propriété utilisateur {% #remove-a-user-property %}

`datadogRum.removeUserProperty('<USER_KEY>')`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.removeUserProperty('name')
```

{% /tab %}
{% tab label="CDN asynchrone" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.removeUserProperty('name')
})
```

{% /tab %}
{% tab label="CDN synchrone" %}

```javascript
window.DD_RUM && window.DD_RUM.removeUserProperty('name')
```

{% /tab %}
{% /tabs %}

## Effacer les informations utilisateur {% #clear-user-information %}

`datadogRum.clearUser()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.clearUser()
```

{% /tab %}
{% tab label="CDN asynchrone" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.clearUser()
})
```

{% /tab %}
{% tab label="CDN synchrone" %}

```javascript
window.DD_RUM && window.DD_RUM.clearUser()
```

{% /tab %}
{% /tabs %}

## Définir les informations de compte {% #set-account-information %}

Pour regrouper les utilisateurs dans des comptes (par exemple, l'entreprise ou l'organisation à laquelle un utilisateur appartient), utilisez les API de compte.

Les attributs suivants sont disponibles :

| Attribut      | Type   | Requis | Description                                                |
|----------------|--------|----------|--------------------------------------------------------------|
| `account.id`   | Chaîne | Oui      | Identifiant de compte unique.                                 |
| `account.name` | Chaîne | Non       | Nom d'affichage du compte, affiché par défaut dans l'interface utilisateur RUM. |

### Identifier le compte {% #identify-the-account %}

`datadogRum.setAccount(<ACCOUNT_CONFIG_OBJECT>)`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.setAccount({
    id: '1234',
    name: 'My Company Name',
    ...
})
```

{% /tab %}
{% tab label="CDN asynchrone" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setAccount({
        id: '1234',
        name: 'My Company Name',
        ...
    })
})
```

{% /tab %}
{% tab label="CDN synchrone" %}

```javascript
window.DD_RUM && window.DD_RUM.setAccount({
    id: '1234',
    name: 'My Company Name',
    ...
})
```

{% /tab %}
{% /tabs %}

### Accéder aux informations de compte {% #access-account-information %}

`datadogRum.getAccount()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.getAccount()
```

{% /tab %}
{% tab label="CDN asynchrone" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.getAccount()
})
```

{% /tab %}
{% tab label="CDN synchrone" %}

```javascript
window.DD_RUM && window.DD_RUM.getAccount()
```

{% /tab %}
{% /tabs %}

### Ajouter ou remplacer une propriété de compte {% #add-or-override-an-account-property %}

`datadogRum.setAccountProperty('<ACCOUNT_KEY>', <ACCOUNT_VALUE>)`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.setAccountProperty('name', 'My Company Name')
```

{% /tab %}
{% tab label="CDN asynchrone" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setAccountProperty('name', 'My Company Name')
})
```

{% /tab %}
{% tab label="CDN synchrone" %}

```javascript
window.DD_RUM && window.DD_RUM.setAccountProperty('name', 'My Company Name')
```

{% /tab %}
{% /tabs %}

### Supprimer une propriété de compte {% #remove-an-account-property %}

`datadogRum.removeAccountProperty('<ACCOUNT_KEY>')`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.removeAccountProperty('name')
```

{% /tab %}
{% tab label="CDN asynchrone" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.removeAccountProperty('name')
})
```

{% /tab %}
{% tab label="CDN synchrone" %}

```javascript
window.DD_RUM && window.DD_RUM.removeAccountProperty('name')
```

{% /tab %}
{% /tabs %}

## Effacer les informations de compte {% #clear-account-information %}

`datadogRum.clearAccount()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.clearAccount()
```

{% /tab %}
{% tab label="CDN asynchrone" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.clearAccount()
})
```

{% /tab %}
{% tab label="CDN synchrone" %}

```javascript
window.DD_RUM && window.DD_RUM.clearAccount()
```

{% /tab %}
{% /tabs %}

## Suivre les utilisateurs non authentifiés {% #track-unauthenticated-users %}

Pour les visiteurs non authentifiés ou les utilisateurs qui ne se sont pas encore connectés, le SDK RUM suit automatiquement l'activité à l'aide de `usr.anonymous_id`. Cela vous permet d'analyser le comportement des utilisateurs sans nécessiter d'authentification.

`usr.anonymous_id` est un UUID (v4) généré aléatoirement. Il n'est dérivé d'aucune PII de l'utilisateur, d'aucune adresse IP, d'aucune empreinte d'appareil ni d'aucun identifiant matériel.

L'ID possède les propriétés suivantes :

- **Durée de vie** : persiste jusqu'à un an entre les sessions dans le cookie de session Datadog (`_dd_s_v2`).
- **Périmètre** : par navigateur et par domaine. Le mode navigation privée, la suppression des cookies ou le changement de navigateur ou d'appareil génère un nouveau `anonymous_id`.

L'ID est réinitialisé si l'utilisateur révoque son consentement au suivi avec `setTrackingConsent('not-granted')` ou efface ses cookies.

**Remarque** : `usr.anonymous_id` est activé par défaut. Pour le désactiver, définissez [`trackAnonymousUser: false`](https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html#trackanonymoususer) dans votre configuration `init`.
