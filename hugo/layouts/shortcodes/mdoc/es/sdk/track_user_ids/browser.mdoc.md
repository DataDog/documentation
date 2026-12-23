{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="API de usuario en la IU de RUM" /%}

| Atributo  | Tipo | Requerido |  Descripción                                                                                              |
|------------|------|------|----------------------------------------------------------------------------------------------------|
| `usr.id`    | Cadena | Sí | Identificador único de usuario.                                                                                  |
| `usr.name`  | Cadena | No | Nombre descriptivo del usuario, que se muestra de forma predeterminada en la IU de RUM.                                                  |
| `usr.email` | Cadena | No | Correo electrónico del usuario, mostrado en la IU de RUM si el nombre del usuario no está presente. También se utiliza para obtener Gravatars. |

**Nota**: "Public User" se muestra en la IU de RUM cuando `usr.name` no está configurado, incluso si `usr.email` y `usr.id` están definidos.

## Establecer información de usuario {% #set-user-information %}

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
{% tab label="CDN asíncrono" %}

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
{% tab label="CDN síncrono" %}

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

### Acceder a la información de usuario {% #access-user-information %}

`datadogRum.getUser()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.getUser()
```

{% /tab %}
{% tab label="CDN asíncrono" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.getUser()
})
```

{% /tab %}
{% tab label="CDN síncrono" %}

```javascript
window.DD_RUM && window.DD_RUM.getUser()
```

{% /tab %}
{% /tabs %}

## Agregar propiedades de usuario {% #add-user-properties %}

Agregar o sobrescribir una propiedad de usuario:

`datadogRum.setUserProperty('<USER_KEY>', <USER_VALUE>)`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.setUserProperty('name', 'John Doe')
```

{% /tab %}
{% tab label="CDN asíncrono" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setUserProperty('name', 'John Doe')
})
```

{% /tab %}
{% tab label="CDN síncrono" %}

```javascript
window.DD_RUM && window.DD_RUM.setUserProperty('name', 'John Doe')
```

{% /tab %}
{% /tabs %}

### Eliminar una propiedad de usuario {% #remove-a-user-property %}

`datadogRum.removeUserProperty('<USER_KEY>')`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.removeUserProperty('name')
```

{% /tab %}
{% tab label="CDN asíncrono" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.removeUserProperty('name')
})
```

{% /tab %}
{% tab label="CDN síncrono" %}

```javascript
window.DD_RUM && window.DD_RUM.removeUserProperty('name')
```

{% /tab %}
{% /tabs %}

## Borrar información del usuario {% #clear-user-information %}

`datadogRum.clearUser()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.clearUser()
```

{% /tab %}
{% tab label="CDN asíncrono" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.clearUser()
})
```

{% /tab %}
{% tab label="CDN síncrono" %}

```javascript
window.DD_RUM && window.DD_RUM.clearUser()
```

{% /tab %}
{% /tabs %}

## Establecer información de la cuenta {% #set-account-information %}

Para agrupar usuarios en cuentas (por ejemplo, la empresa u organización a la que pertenece un usuario), utilice las API de cuenta.

Los siguientes atributos están disponibles:

| Atributo      | Tipo   | Requerido | Descripción                                                |
|----------------|--------|----------|--------------------------------------------------------------|
| `account.id`   | Cadena | Sí      | Identificador único de cuenta.                                 |
| `account.name` | Cadena | No       | Nombre descriptivo de la cuenta, que se muestra de forma predeterminada en la IU de RUM. |

### Identificar la cuenta {% #identify-the-account %}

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
{% tab label="CDN asíncrono" %}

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
{% tab label="CDN síncrono" %}

```javascript
window.DD_RUM && window.DD_RUM.setAccount({
    id: '1234',
    name: 'My Company Name',
    ...
})
```

{% /tab %}
{% /tabs %}

### Acceder a la información de la cuenta {% #access-account-information %}

`datadogRum.getAccount()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.getAccount()
```

{% /tab %}
{% tab label="CDN asíncrono" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.getAccount()
})
```

{% /tab %}
{% tab label="CDN síncrono" %}

```javascript
window.DD_RUM && window.DD_RUM.getAccount()
```

{% /tab %}
{% /tabs %}

### Agregar o sobrescribir una propiedad de cuenta {% #add-or-override-an-account-property %}

`datadogRum.setAccountProperty('<ACCOUNT_KEY>', <ACCOUNT_VALUE>)`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.setAccountProperty('name', 'My Company Name')
```

{% /tab %}
{% tab label="CDN asíncrono" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.setAccountProperty('name', 'My Company Name')
})
```

{% /tab %}
{% tab label="CDN síncrono" %}

```javascript
window.DD_RUM && window.DD_RUM.setAccountProperty('name', 'My Company Name')
```

{% /tab %}
{% /tabs %}

### Eliminar una propiedad de cuenta {% #remove-an-account-property %}

`datadogRum.removeAccountProperty('<ACCOUNT_KEY>')`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.removeAccountProperty('name')
```

{% /tab %}
{% tab label="CDN asíncrono" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.removeAccountProperty('name')
})
```

{% /tab %}
{% tab label="CDN síncrono" %}

```javascript
window.DD_RUM && window.DD_RUM.removeAccountProperty('name')
```

{% /tab %}
{% /tabs %}

## Borrar la información de la cuenta {% #clear-account-information %}

`datadogRum.clearAccount()`

{% tabs %}
{% tab label="NPM" %}

```javascript
datadogRum.clearAccount()
```

{% /tab %}
{% tab label="CDN asíncrono" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.clearAccount()
})
```

{% /tab %}
{% tab label="CDN síncrono" %}

```javascript
window.DD_RUM && window.DD_RUM.clearAccount()
```

{% /tab %}
{% /tabs %}

## Rastrear a los usuarios no autenticados {% #track-unauthenticated-users %}

Para visitantes no autenticados o usuarios que aún no han iniciado sesión, el SDK de RUM rastrea automáticamente la actividad mediante `usr.anonymous_id`. Esto le permite analizar el comportamiento del usuario sin requerir autenticación.

`usr.anonymous_id` es un UUID (v4) generado aleatoriamente. No se deriva de ninguna PII del usuario, dirección IP, huella digital del dispositivo o identificador de hardware.

El ID tiene las siguientes propiedades:

- **Duración**: persiste hasta por un año entre sesiones en la cookie de sesión de Datadog (`_dd_s_v2`).
- **Contexto**: por navegador y por dominio. Usar el modo incógnito, borrar las cookies o cambiar de navegador o dispositivo genera un nuevo `anonymous_id`.

El ID se restablece si el usuario revoca el consentimiento de seguimiento con `setTrackingConsent('not-granted')` o borra las cookies.

**Nota**: `usr.anonymous_id` está habilitado de forma predeterminada. Para deshabilitarlo, configure [`trackAnonymousUser: false`](https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html#trackanonymoususer) en su configuración de `init`.
