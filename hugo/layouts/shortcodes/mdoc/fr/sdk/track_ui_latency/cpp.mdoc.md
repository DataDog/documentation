## Suivre les tâches longues {% #track-long-tasks %}

Le SDK C++ ne mesure pas automatiquement la latence de l'interface utilisateur. Pour signaler les périodes où le thread principal de votre application a été bloqué, appelez `AddLongTask` avec la durée de la tâche. La tâche longue est enregistrée dans le contexte de la vue actuelle.

```cpp
#include <chrono>

auto start = std::chrono::steady_clock::now();
// ... work that blocks the main thread
auto duration = std::chrono::steady_clock::now() - start;

if (duration > std::chrono::milliseconds(100)) {
    rum->AddLongTask(std::chrono::duration_cast<std::chrono::nanoseconds>(duration));
}
```

`AddLongTask` prend la durée sous forme de `std::chrono::nanoseconds` ; celle-ci doit être positive. Vous pouvez également transmettre des attributs personnalisés en tant que second argument.

Le temps de chargement de la vue, Time to Network Settled, Interaction to Next View et les indicateurs vitaux mobiles ne sont pas disponibles pour le SDK C++.
