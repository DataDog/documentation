## Rastrear tareas largas {% #track-long-tasks %}

El SDK de C++ no mide la latencia de la interfaz de usuario automáticamente. Para informar los períodos en los que el hilo principal de su aplicación estuvo bloqueado, llame a `AddLongTask` con la duración de la tarea. La tarea larga se registra en el contexto de la vista actual.

```cpp
#include <chrono>

auto start = std::chrono::steady_clock::now();
// ... work that blocks the main thread
auto duration = std::chrono::steady_clock::now() - start;

if (duration > std::chrono::milliseconds(100)) {
    rum->AddLongTask(std::chrono::duration_cast<std::chrono::nanoseconds>(duration));
}
```

`AddLongTask` toma la duración como `std::chrono::nanoseconds` y debe ser positiva. También puede pasar atributos personalizados como segundo argumento.

El tiempo de carga de la vista, Time to Network Settled, Interaction to Next View y las métricas vitales para dispositivos móviles no están disponibles para el SDK de C++.
