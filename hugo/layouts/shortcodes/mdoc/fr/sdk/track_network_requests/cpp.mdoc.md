## Collecte automatisée des ressources {% #automated-resource-collection %}

Le SDK C++ n'instrumente pas automatiquement un client HTTP. Suivez les ressources manuellement comme décrit dans la section suivante.

## Collecte manuelle des ressources {% #manual-resource-collection %}

Suivez les ressources en les démarrant avant l'opération réseau et en les arrêtant après. Chaque ressource est identifiée par une chaîne `key` qui doit être unique parmi toutes les ressources actives simultanément ; c'est ainsi que `StopResource` et `StopResourceWithError` identifient quelle requête est terminée.

{% tabs %}
{% tab label="C++" %}

```cpp
// Record the start of an HTTP request
rum->StartResource("req-profile", datadog::RumResourceMethod::Get,
                   "https://api.example.com/profile");

// When the response arrives, record completion
rum->StopResource("req-profile", /*status_code=*/200, /*size=*/response_body_size,
                  datadog::RumResourceType::Native);

// If the request fails (no valid response received):
// rum->StopResourceWithError("req-profile", "Connection timeout",
//                            "NetworkError", /*stack=*/"", /*is_network=*/true);
```

{% /tab %}
{% tab label="C" %}

```c
/* Record the start of an HTTP request */
dd_rum_start_resource(rum, "req-profile", DD_RUM_RESOURCE_METHOD_GET,
                      "https://api.example.com/profile", NULL);

/* When the response arrives, record completion */
dd_rum_stop_resource(rum, "req-profile", 200, response_body_size,
                     DD_RUM_RESOURCE_TYPE_NATIVE, NULL);

/* If the request fails (no valid response received):
dd_rum_stop_resource_with_error(rum, "req-profile", "Connection timeout",
                                "NetworkError", "", true, 0, NULL); */
```

{% /tab %}
{% /tabs %}

Utilisez `StopResourceWithError` au lieu de `StopResource` lorsque la requête échoue en raison d'une erreur réseau ou lorsque le traitement de la réponse produit une erreur.

Pour les attributs collectés, consultez [Données collectées][1].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=cpp#resource
