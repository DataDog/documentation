{% alert level="info" %}
Les attributs personnalisés sont destinés à de petites informations ciblées telles que des identifiants, des indicateurs ou des étiquettes courtes. Évitez d'attacher des objets volumineux tels que des charges utiles de réponse HTTP complètes, ce qui peut augmenter considérablement la taille des événements et affecter les performances.
{% /alert %}

## Ajouter des attributs globaux {% #add-global-attributes %}

Vous pouvez conserver des attributs globaux pour suivre des informations sur une session spécifique, telles que la configuration de tests A/B, l'origine d'une campagne publicitaire ou le statut du panier. Ces attributs sont attachés à tous les futurs logs, spans et événements RUM.

### Ajouter plusieurs attributs globaux {% #add-multiple-global-attributes %}

Utilisez `addAttributes` pour ajouter ou mettre à jour plusieurs attributs à la fois.

```js
DdSdkReactNative.addAttributes({
    profile_mode: 'wall',
    chat_enabled: true,
    campaign_origin: 'example_ad_network'
});
```

### Ajouter un attribut global unique {% #add-a-single-global-attribute %}

Utilisez `addAttribute` lorsque vous souhaitez ajouter ou mettre à jour un seul attribut.

```js
DdSdkReactNative.addAttribute('profile_mode', 'wall');
DdSdkReactNative.addAttribute('chat_enabled', true);
```

Si l'attribut existe déjà, sa valeur est écrasée.

### Supprimer un attribut global unique {% #remove-a-single-global-attribute %}

Utilisez `removeAttribute` pour supprimer un attribut spécifique du contexte global.

```js
DdSdkReactNative.removeAttribute('campaign_origin');
```

Après la suppression, l'attribut n'est plus attaché aux futurs logs, spans ou événements RUM.

### Supprimer plusieurs attributs globaux {% #remove-multiple-global-attributes %}

Utilisez `removeAttributes` pour supprimer plusieurs attributs à la fois.

```js
DdSdkReactNative.removeAttributes([
    'profile_mode',
    'chat_enabled'
]);
```

Ceci est utile pour nettoyer les données spécifiques à une session, par exemple lorsqu'un utilisateur se déconnecte ou quitte un flux lié à une fonctionnalité.

**Remarque** : Évitez les espaces ou les caractères spéciaux dans les noms de clés d'attribut. Par exemple, utilisez `"account_tier"` au lieu de `"Account Tier"`. Les clés contenant des espaces ou des caractères spéciaux ne peuvent pas être utilisées comme facettes dans l'interface utilisateur Datadog.

## Ajouter des attributs à des événements individuels {% #add-attributes-to-individual-events %}

Pour ajouter des attributs à une vue, une action, une erreur ou une ressource unique, transmettez-les lorsque vous effectuez le suivi de cet événement. Pour plus de détails, consultez :

- [Suivre la navigation][1]
- [Suivre les interactions des utilisateurs][2]
- [Suivre les erreurs][3]
- [Suivre les requêtes réseau][4]

[1]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=react_native
[2]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=react_native
[3]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=react_native
[4]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=react_native
