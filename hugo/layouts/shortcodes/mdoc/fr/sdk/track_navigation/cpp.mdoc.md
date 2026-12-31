## Suivi automatique des vues {% #automatically-track-views %}

Le SDK C++ ne suit pas les vues automatiquement. Suivez les vues manuellement comme décrit dans la section suivante.

## Suivi manuel des vues {% #manually-track-views %}

Une session RUM est organisée en vues, chacune représentant un écran, une scène ou un état distinct de votre application présenté à l'utilisateur. Toutes les actions, ressources et erreurs sont associées à la vue actuelle.

Chaque vue possède une chaîne `key` qui l'identifie de manière unique au sein de votre application. Le paramètre facultatif `name` fournit un libellé lisible par l'utilisateur dans l'interface de Datadog ; s'il est omis, `name` prend par défaut la valeur de `key`. Une seule vue est active à la fois : `StartView` arrête implicitement la vue précédente.

{% tabs %}
{% tab label="C++" %}

```cpp
// Begin tracking the main menu
rum->StartView("main_menu", "Main Menu");

// Transition to a gameplay view — implicitly stops "main_menu"
rum->StartView("gameplay_level1", "Level 1");

// Explicitly stop a view
rum->StopView("gameplay_level1");
```

{% /tab %}
{% tab label="C" %}

```c
/* Begin tracking the main menu */
dd_rum_start_view(rum, "main_menu", "Main Menu", NULL);

/* Transition to a gameplay view — implicitly stops "main_menu" */
dd_rum_start_view(rum, "gameplay_level1", "Level 1", NULL);

/* Explicitly stop a view */
dd_rum_stop_view(rum, "gameplay_level1", NULL);
```

{% /tab %}
{% /tabs %}

Pour les attributs collectés, consultez [Données collectées][1].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=cpp#view
