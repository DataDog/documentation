Pour configurer le consentement au suivi, consultez l'étape **Configurer le consentement au suivi (conformité RGPD)** dans [Installer le SDK Datadog][1].

### Arrêter la session actuelle {% #stop-the-current-session %}

Appelez `StopSession` pour mettre fin explicitement à la session RUM actuelle. L'appel suivant à `StartView()`, `StartAction()` ou `AddAction()` démarre automatiquement une nouvelle session. Si la nouvelle session est déclenchée par une action, la dernière vue active de la session précédente est redémarrée dans la nouvelle session.

{% tabs %}
{% tab label="C++" %}

```cpp
rum->StopSession();
```

{% /tab %}
{% tab label="C" %}

```c
dd_rum_stop_session(rum);
```

{% /tab %}
{% /tabs %}

### Arrêter le SDK {% #stop-the-sdk %}

{% tabs %}
{% tab label="C++" %}

En C++, `Core` et `Rum` sont gérés en tant que références `std::shared_ptr`. Le SDK s'arrête automatiquement lorsque la dernière référence au noyau est libérée ; aucun nettoyage explicite n'est donc requis dans le cadre d'une utilisation classique.

Pour arrêter le SDK avant qu'il ne sorte du périmètre, appelez explicitement `Stop()` :

```cpp
core->Stop();
```

{% /tab %}
{% tab label="C" %}

L'API C nécessite une gestion explicite des ressources. Appelez la fonction de destruction correspondante pour chaque objet créé via l'API C. Appelez `dd_core_stop` pour interrompre toute activité en arrière-plan, puis libérez chaque fonctionnalité, et enfin libérez le noyau :

```c
dd_core_stop(core);
dd_rum_destroy(rum);
dd_core_destroy(core);
```

{% /tab %}
{% /tabs %}

[1]: /fr/real_user_monitoring/setup/install/?platform=cpp
