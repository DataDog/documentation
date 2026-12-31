{% alert level="info" %}
Los atributos personalizados están destinados a fragmentos de información pequeños y específicos, como ID, indicadores o etiquetas cortas. Evite adjuntar objetos grandes, como cargas útiles de respuesta HTTP completas, lo cual puede aumentar significativamente el tamaño del evento y afectar el rendimiento.
{% /alert %}

## Agregar atributos globales {% #add-global-attributes %}

Puede mantener atributos globales para realizar un seguimiento de la información sobre una sesión específica, como la configuración de pruebas A/B, el origen de la campaña publicitaria o el estado del carrito. Estos atributos se adjuntan a todos los registros, Spans y eventos RUM futuros.

### Agregar múltiples atributos globales {% #add-multiple-global-attributes %}

Utilice `addAttributes` para agregar o actualizar varios atributos a la vez.

```js
DdSdkReactNative.addAttributes({
    profile_mode: 'wall',
    chat_enabled: true,
    campaign_origin: 'example_ad_network'
});
```

### Agregar un solo atributo global {% #add-a-single-global-attribute %}

Utilice `addAttribute` cuando desee agregar o actualizar un solo atributo.

```js
DdSdkReactNative.addAttribute('profile_mode', 'wall');
DdSdkReactNative.addAttribute('chat_enabled', true);
```

Si el atributo ya existe, su valor se sobrescribe.

### Eliminar un solo atributo global {% #remove-a-single-global-attribute %}

Utilice `removeAttribute` para eliminar un atributo específico del contexto global.

```js
DdSdkReactNative.removeAttribute('campaign_origin');
```

Después de eliminarlo, el atributo ya no se adjunta a los registros, Spans ni eventos RUM futuros.

### Eliminar múltiples atributos globales {% #remove-multiple-global-attributes %}

Utilice `removeAttributes` para eliminar varios atributos a la vez.

```js
DdSdkReactNative.removeAttributes([
    'profile_mode',
    'chat_enabled'
]);
```

Esto es útil al limpiar datos específicos de la sesión, como cuando un usuario cierra sesión o sale del flujo de una funcionalidad.

**Nota**: Evite espacios o caracteres especiales en los nombres de las claves de atributo. Por ejemplo, utilice `"account_tier"` en lugar de `"Account Tier"`. Las claves con espacios o caracteres especiales no pueden utilizarse como facetas en la interfaz de usuario de Datadog.

## Agregar atributos a eventos individuales {% #add-attributes-to-individual-events %}

Para agregar atributos a una sola vista, acción, error o recurso, páselos cuando rastree ese evento. Para obtener más detalles, consulte:

- [Rastrear navegación][1]
- [Rastrear interacciones de usuario][2]
- [Rastrear errores][3]
- [Rastrear solicitudes de red][4]

[1]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=react_native
[2]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=react_native
[3]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=react_native
[4]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=react_native
