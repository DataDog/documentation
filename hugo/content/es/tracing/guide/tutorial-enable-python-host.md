---
description: Tutorial paso a paso para habilitar la traza distribuida para una aplicación
  Python que se ejecuta en el mismo servidor que el Datadog Agent.
further_reading:
- link: /tracing/trace_collection/library_config/python/
  tag: Documentación
  text: Opciones de configuración adicionales del SDK
- link: /tracing/trace_collection/dd_libraries/python/
  tag: Documentación
  text: Instrucciones detalladas de configuración del SDK
- link: /tracing/trace_collection/compatibility/python/
  tag: Documentación
  text: Frameworks de Python compatibles para la instrumentación automática
- link: /tracing/trace_collection/custom_instrumentation/python/
  tag: Documentación
  text: Configuración manual de trazas y tramos
- link: https://github.com/DataDog/dd-trace-py
  tag: Código fuente
  text: Repositorio de código abierto de la biblioteca de traza
title: 'Tutorial: Habilitación de la traza para una aplicación Python en el mismo
  servidor que el Datadog Agent'
---
## Descripción general {#overview}

Este tutorial le muestra cómo habilitar la traza en una aplicación Python de ejemplo instalada en un servidor. En este escenario, usted instala un Datadog Agent en el mismo servidor que la aplicación.

{{< img src="tracing/guide/tutorials/tutorial-python-host-overview.png" alt="Diagrama que muestra el escenario de instalación para este tutorial" style="width:100%;" >}}

Para otros escenarios, incluyendo aplicaciones en contenedores, el Agent en un contenedor y aplicaciones escritas en diferentes lenguajes, consulte los otros [tutoriales de Habilitación de la traza][1].

Consulte [Traza de aplicaciones Python][2] para obtener documentación general y completa sobre la configuración de la traza para Python.

### Requisitos previos {#prerequisites}

- Una cuenta de Datadog y una [clave de API de la organización][3]
- Git
- Python que cumpla con los [requisitos del SDK][4]

## Instale el Agent {#install-the-agent}

Si no ha instalado un Datadog Agent en su máquina, vaya a [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5] y seleccione su sistema operativo. Por ejemplo, en la mayoría de las plataformas Linux, puede instalar el Agent ejecutando el siguiente script, reemplazando `<YOUR_API_KEY>` con su [clave de API de Datadog][3]:

{{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
{{< /code-block >}}

Para enviar datos a un sitio de Datadog distinto de `datadoghq.com`, reemplace la variable de entorno `DD_SITE` con [su sitio de Datadog][6].

Si ya tiene un Agent instalado en el servidor, asegúrese de que sea al menos la versión 7.28. La versión mínima de Datadog Agent requerida para usar `ddtrace` para trazar aplicaciones Python está documentada en la [documentación para desarrolladores del SDK][7].

Verifique que el Agent se esté ejecutando y enviando datos a Datadog yendo a [{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8], filtrando opcionalmente por la faceta de `Datadog`Source  y buscando un evento que confirme la instalación del Agent en el servidor:

{{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="Event Explorer mostrando un mensaje de Datadog que indica que el Agent se instaló en un servidor." style="width:70%;" >}}

<div class="alert alert-info">Si después de unos minutos no ve su servidor en Datadog (en <strong>Infrastructure > Mapa de servidores</strong>), asegúrese de haber utilizado la clave de API correcta para su organización, disponible en <a href="https://app.datadoghq.com/organization-settings/api-keys"><strong>Organization Settings > API Keys</strong></a>.</div>


## Instale y ejecute una aplicación de Python de ejemplo {#install-and-run-a-sample-python-application}

A continuación, instale una aplicación de ejemplo para generar trazas. El código de ejemplo para este tutorial se puede encontrar en [github.com/Datadog/apm-tutorial-python][9]. Clone el repositorio de git ejecutando:

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-python.git
{{< /code-block >}}

Prepare y configure el entorno, e instale las dependencias de Python para el ejemplo utilizando Poetry o pip. Ejecute una de las siguientes opciones:

{{< tabs >}}
{{% tab "Poetry" %}}

```shell
poetry install
```

{{% /tab %}}
{{% tab "pip" %}}

```shell
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

{{% /tab %}}
{{< /tabs >}}

Inicie la aplicación ejecutando:

{{% tabs %}}
{{% tab "Poetry" %}}

```shell
poetry run python -m notes_app.app
```

{{% /tab %}}

{{% tab "pip" %}}

```shell
python -m notes_app.app
```

{{% /tab %}}
{{< /tabs >}}

La aplicación de ejemplo `notes_app` es una API REST básica que almacena datos en una base de datos en memoria. Abra otra terminal y utilice `curl` para enviar algunas solicitudes de API:

`curl -X GET 'localhost:8080/notes'`
: Devuelve `{}` porque todavía no hay nada en la base de datos

`curl -X POST 'localhost:8080/notes?desc=hello'`
: Agrega una nota con la descripción `hello` y un valor de ID de `1`. Devuelve `( 1, hello)`.

`curl -X GET 'localhost:8080/notes?id=1'`
: Devuelve la nota con el valor `id` de `1`: `( 1, hello)`

`curl -X POST 'localhost:8080/notes?desc=otherNote'`
: Agrega una nota con la descripción `otherNote` y un valor de ID de `2`. Devuelve `( 2, otherNote)`

`curl -X GET 'localhost:8080/notes'`
: Devuelve el contenido de la base de datos: `{ "1": "hello", "2": "otherNote" }`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: Actualiza el valor de la descripción de la primera nota a `UpdatedNote`.

`curl -X DELETE 'localhost:8080/notes?id=1'`
: Elimina la primera nota de la base de datos.

Ejecute más llamadas a la API para ver la aplicación en acción. Cuando termine, escriba Ctrl+C para detener la aplicación.

## Instale el rastreo de Datadog {#install-datadog-tracing}

A continuación, instale el SDK usando Poetry o pip (versión mínima 18). Desde su directorio `apm-tutorial-python`, ejecute:

{{< tabs >}}
{{% tab "Poetry" %}}

```shell
poetry add ddtrace
poetry install

```

{{% /tab %}}
{{% tab "pip" %}}

```shell
pip install ddtrace
```

{{% /tab %}}
{{< /tabs >}}

## Inicie la aplicación de Python con instrumentación automática {#launch-the-python-application-with-automatic-instrumentation}

Para comenzar a generar y recopilar trazas, reinicie la aplicación de ejemplo de una manera ligeramente diferente a la anterior. Ejecute:

{{< tabs >}}
{{% tab "Poetry" %}}

```shell
DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.1.0 \
 poetry run ddtrace-run python -m notes_app.app

```

{{% /tab %}}
{{% tab "pip" %}}

```shell
DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.1.0 \
 ddtrace-run python -m notes_app.app
```

{{% /tab %}}
{{< /tabs >}}

Ese comando establece las variables de entorno `DD_SERVICE`, `DD_VERSION` y `DD_ENV` para habilitar [Unified Service Tagging][10], lo que permite la correlación de datos en todo Datadog.

Use `curl` para enviar solicitudes nuevamente a la aplicación:

`curl -X GET 'localhost:8080/notes'`
: `{}`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `( 1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `( 1, hello)`

`curl -X POST 'localhost:8080/notes?desc=newNote'`
: `( 2, newNote)`

`curl -X GET 'localhost:8080/notes'`
: `{ "1": "hello", "2": "newNote" }`

Espere unos momentos y revise la interfaz de usuario de Datadog. Navegue a [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]). La lista de trazas muestra algo como esto:

{{< img src="tracing/guide/tutorials/tutorial-python-host-traces.png" alt="La vista de trazas muestra datos de trazas provenientes del servidor." style="width:100%;" >}}

Si no ve trazas, borre cualquier filtro en el campo de búsqueda de trazas (a veces filtra por una variable de entorno como `ENV` que no está utilizando).

### Examine una traza {#examine-a-trace}

En la página de trazas, haga clic en una traza `POST /notes` y verá un gráfico de llama que muestra cuánto tiempo tomó cada tramo y qué otros tramos ocurrieron antes de que un tramo se completara. La barra en la parte superior del gráfico es el tramo que seleccionó en la pantalla anterior (en este caso, el punto de entrada inicial a la aplicación de notas).

El ancho de una barra indica cuánto tiempo tomó completarse. Una barra a una profundidad menor representa un tramo que se completa durante el tiempo de vida de una barra a una profundidad mayor.

El gráfico de llama para una traza `POST` se ve algo así:

{{< img src="tracing/guide/tutorials/tutorial-python-host-post-flame.png" alt="Un gráfico de llama para una traza POST." style="width:100%;" >}}

Una traza `GET /notes` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-python-host-get-flame.png" alt="Un gráfico de llama para una traza GET." style="width:100%;" >}}


## Agregue instrumentación personalizada a la aplicación de Python {#add-custom-instrumentation-to-the-python-application}

La instrumentación automática es conveniente, pero a veces desea tramos más detallados. La API de DD Trace para Python de Datadog le permite especificar tramos dentro de su código mediante anotaciones o código.

Los siguientes pasos le muestran cómo agregar anotaciones al código para generar trazas de algunos métodos de ejemplo.

1. Abra `notes_app/notes_helper.py`.
2. Agregue la siguiente importación:
   {{< code-block lang="python" >}}
from ddtrace import tracer{{< /code-block >}}

3. Dentro de la clase `NotesHelper`, agregue un envoltorio del rastreador llamado `notes_helper` para ver mejor cómo funciona el método `notes_helper.long_running_process`:
   {{< code-block lang="python" >}}class NotesHelper:

    @tracer.wrap(service="notes_helper")
    def long_running_process(self):
        time.sleep(.3)
        logging.info("Hello from the long running process")
        self.__private_method_1(){{< /code-block >}}

    Ahora, el rastreador etiqueta automáticamente el recurso con el nombre de la función que envuelve, en este caso, `long_running_process`.

4. Vuelva a enviar algunas solicitudes HTTP, específicamente algunas solicitudes `GET`.
5. En Trace Explorer, haga clic en una de las nuevas solicitudes `GET` y vea un gráfico de llama como este:

   {{< img src="tracing/guide/tutorials/tutorial-python-host-custom-flame.png" alt="Un gráfico de llama para una traza GET con instrumentación personalizada." style="width:100%;" >}}

   Observe el mayor nivel de detalle en la traza de pila ahora que la función `get_notes` tiene un seguimiento personalizado.

Para obtener más información, lea [Instrumentación personalizada][12].

## Agregue una segunda aplicación para ver trazas distribuidas {#add-a-second-application-to-see-distributed-traces}

El seguimiento de una sola aplicación es un gran comienzo, pero el valor real del seguimiento es ver cómo fluyen las solicitudes a través de sus servicios. Esto se llama _seguimiento distribuido_.

El proyecto de muestra incluye una segunda aplicación llamada `calendar_app` que devuelve una fecha aleatoria cada vez que se invoca. El punto de conexión `POST` de la aplicación Notes tiene un segundo parámetro de consulta llamado `add_date`. Cuando se establece en `y`, Notes llama a la aplicación de calendario para obtener una fecha que agregar a la nota.

1. Inicie la aplicación de calendario ejecutando:

   {{< tabs >}}
   {{% tab "Poetry" %}}

   ```shell
   DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.1.0 \
   poetry run ddtrace-run python -m calendar_app.app

   ```

   {{% /tab %}}
   {{% tab "pip" %}}

   ```shell
   DD_SERVICE=calendar DD_ENV=dev DD_VERSION=0.1.0 \
   ddtrace-run python -m calendar_app.app
   ```
   
   {{% /tab %}}
   {{< /tabs >}}

2. Envíe una solicitud POST con el parámetro `add_date`:

   `curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
   : `(2, hello_again with date 2022-11-06)`


3. En Trace Explorer, haga clic en esta última traza para ver una traza distribuida entre los dos servicios:

   {{< img src="tracing/guide/tutorials/tutorial-python-host-distributed.png" alt="Un gráfico de llama para una traza distribuida." style="width:100%;" >}}

## Agregue más instrumentación personalizada {#add-more-custom-instrumentation}

Puede agregar instrumentación personalizada mediante código. Suponga que desea instrumentar aún más el servicio de calendario para ver mejor la traza:

1. Abra `notes_app/notes_logic.py`.
2. Agregue la siguiente importación:

   ```python
   from ddtrace import tracer
   ```
3. Dentro del bloque `try`, aproximadamente en la línea 28, agregue la siguiente declaración `with`:

   ```python
   with tracer.trace(name="notes_helper", service="notes_helper", resource="another_process") as span:
   ```
   El resultado es el siguiente:
   {{< code-block lang="python" >}}
def create_note(self, desc, add_date=None):
        if (add_date):
            if (add_date.lower() == "y"):
                try:
                    with tracer.trace(name="notes_helper", service="notes_helper", resource="another_process") as span:
                        self.nh.another_process()
                    note_date = requests.get(f"http://localhost:9090/calendar")
                    note_date = note_date.text
                    desc = desc + " with date " + note_date
                    print(desc)
                except Exception as e:
                    print(e)
                    raise IOError("Cannot reach calendar service.")
        note = Note(description=desc, id=None)
        note.id = self.db.create_note(note){{< /code-block >}}

4. Envíe más solicitudes HTTP, específicamente solicitudes `POST`, con el argumento `add_date`.
5. En Trace Explorer, haga clic en una de estas nuevas trazas `POST` para ver una traza personalizada a través de varios servicios:
   {{< img src="tracing/guide/tutorials/tutorial-python-host-cust-dist.png" alt="Un gráfico de llama para una traza distribuida con instrumentación personalizada." style="width:100%;" >}}
   Observe el nuevo tramo etiquetado como `notes_helper.another_process`.

Si no está recibiendo trazas como esperaba, configure el modo de depuración en el paquete de Python `ddtrace`. Lea [Habilitar el modo de depuración][13] para obtener más información.


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/guide/#enabling-tracing-tutorials
[2]: /es/tracing/trace_collection/dd_libraries/python/
[3]: /es/account_management/api-app-keys/
[4]: /es/tracing/trace_collection/compatibility/python/
[5]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[6]: /es/getting_started/site/
[7]: https://ddtrace.readthedocs.io/en/stable/versioning.html
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-python
[10]: /es/getting_started/tagging/unified_service_tagging/#non-containerized-environment
[11]: https://app.datadoghq.com/apm/traces
[12]: /es/tracing/trace_collection/custom_instrumentation/python/
[13]: /es/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode