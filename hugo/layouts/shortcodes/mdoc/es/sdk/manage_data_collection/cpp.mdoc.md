Para configurar el consentimiento de seguimiento, consulte el paso **Configurar el consentimiento de seguimiento (cumplimiento del RGPD)** en [Instalar el SDK de Datadog][1].

### Detener la sesión actual {% #stop-the-current-session %}

Llame a `StopSession` para finalizar explícitamente la sesión de RUM actual. La siguiente llamada a `StartView()`, `StartAction()` o `AddAction()` inicia automáticamente una nueva sesión. Si la nueva sesión se activa mediante una acción, la última vista activa de la sesión anterior se reinicia en la nueva sesión.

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

### Detener el SDK {% #stop-the-sdk %}

{% tabs %}
{% tab label="C++" %}

En C++, `Core` y `Rum` se gestionan como referencias `std::shared_ptr`. El SDK se detiene automáticamente cuando se libera la última referencia al núcleo, por lo que no se requiere una limpieza explícita en el uso típico.

Para detener el SDK antes de que salga del contexto, llame a `Stop()` explícitamente:

```cpp
core->Stop();
```

{% /tab %}
{% tab label="C" %}

La API de C requiere una gestión explícita de los recursos. Llame a la función de destrucción correspondiente para cada objeto creado a través de la API de C. Llame a `dd_core_stop` para detener toda la actividad en segundo plano, luego libere cada componente y, finalmente, libere el núcleo:

```c
dd_core_stop(core);
dd_rum_destroy(rum);
dd_core_destroy(core);
```

{% /tab %}
{% /tabs %}

[1]: /es/real_user_monitoring/setup/install/?platform=cpp
