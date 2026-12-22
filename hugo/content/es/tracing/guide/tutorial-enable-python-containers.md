---
description: Tutorial paso a paso para habilitar el rastreo distribuido de una aplicación
  Python y Datadog Agent que se ejecutan en contenedores separados.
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
  text: Repositorio de código fuente de la biblioteca de trazas de código abierto
title: Tutorial - Habilitación del rastreo para una aplicación Python y Datadog Agent
  en contenedores
---
## Descripción general {#overview}

Este tutorial le indica los pasos para habilitar el rastreo en una aplicación Python de ejemplo instalada en un contenedor. En este escenario, el Datadog Agent también está instalado en un contenedor.

{{< img src="tracing/guide/tutorials/tutorial-python-containers-overview.png" alt="Diagrama que muestra el escenario de instalación para este tutorial" style="width:100%;" >}}

Para otros escenarios, incluidos la aplicación y el Agent en un servidor, la aplicación en un contenedor y el Agent en un servidor, así como aplicaciones escritas en otros lenguajes, consulte los otros [tutoriales para habilitar el rastreo][1].

Consulte [Rastreo de aplicaciones Python][2] para obtener documentación general y completa sobre la configuración del rastreo para Python.

### Requisitos previos {#prerequisites}

- Una cuenta de Datadog y una [clave de API de la organización][3]
- Git
- Python que cumpla con los [requisitos del SDK][4]

## Instale la aplicación Python de ejemplo en Docker {#install-the-sample-dockerized-python-application}

El código de ejemplo para este tutorial se encuentra en GitHub, en [github.com/Datadog/apm-tutorial-python][9]. Para comenzar, clone el repositorio:

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-python.git
{{< /code-block >}}

El repositorio contiene una aplicación Python de múltiples servicios preconfigurada para ejecutarse dentro de contenedores de Docker. La aplicación de ejemplo es una aplicación básica de notas con una API REST para agregar y cambiar datos.

### Inicio y prueba de la aplicación de ejemplo {#starting-and-exercising-the-sample-application}

1. Construya el contenedor de la aplicación ejecutando:

   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
{{< /code-block >}}

2. Inicie el contenedor:

   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml up db notes_app
{{< /code-block >}}

   La aplicación está lista para usarse cuando vea la siguiente salida en la terminal: 

   ```
   notes          |  * Debug mode: on
   notes          | INFO:werkzeug:WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
   notes          |  * Running on all addresses (0.0.0.0)
   notes          |  * Running on http://127.0.0.1:8080
   notes          |  * Running on http://192.168.32.3:8080
   notes          | INFO:werkzeug:Press CTRL+C to quit
   notes          | INFO:werkzeug: * Restarting with stat
   notes          | WARNING:werkzeug: * Debugger is active!
   notes          | INFO:werkzeug: * Debugger PIN: 143-375-699
   ```

   También puede verificar que se está ejecutando al ver los contenedores en ejecución con el comando `docker ps`.

3. Abra otra terminal y envíe solicitudes de API para probar la aplicación. La aplicación de notas es una API REST que almacena datos en una base de datos Postgres que se ejecuta en otro contenedor. Envíele algunos comandos:

`curl -X GET 'localhost:8080/notes'`
: `{}`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes'`
: `{”1”, "hello"}`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: `(1, UpdatedNote)`

`curl -X DELETE 'localhost:8080/notes?id=1'`
: `Deleted`

### Detenga la aplicación {#stop-the-application}

Después de haber visto la aplicación en ejecución, deténgala para que pueda habilitar el rastreo en ella.

1. Detenga los contenedores:
   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml down
{{< /code-block >}}

2. Elimine los contenedores:
   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml rm
{{< /code-block >}}

## Habilite el rastreo {#enable-tracing}

Ahora que tiene una aplicación de Python funcional, configúrela para habilitar el rastreo.

1. Agregue el paquete de rastreo de Python a su proyecto. Abra el archivo `apm-tutorial-python/requirements.txt` y agregue `ddtrace` a la lista si aún no está allí:

   ```
   flask==2.2.2
   psycopg2-binary==2.9.3
   requests==2.28.1
   ddtrace
   ```

2. Dentro del Dockerfile de la aplicación de notas, `docker/containers/exercise/Dockerfile.notes`, cambie la línea CMD que inicia la aplicación para usar el paquete `ddtrace`:

   ```
   # Run the application with Datadog 
   CMD ["ddtrace-run", "python", "-m", "notes_app.app"]
   ```

   Esto instrumenta automáticamente la aplicación con los servicios de Datadog.

3. Aplique [Universal Service Tags][10], que identifican los servicios rastreados en diferentes versiones y entornos de implementación para que puedan correlacionarse dentro de Datadog, y usted pueda usarlos para buscar y filtrar. Las tres variables de entorno utilizadas para Unified Service Tagging son `DD_SERVICE`, `DD_ENV` y `DD_VERSION`. Agregue las siguientes variables de entorno en el Dockerfile:

   ```
   ENV DD_SERVICE="notes"
   ENV DD_ENV="dev"
   ENV DD_VERSION="0.1.0"
   ```

4. Agregue etiquetas de Docker que correspondan a las Universal Service Tags. Esto le permite también obtener métricas de Docker una vez que su aplicación esté ejecutándose. 

   ```
   LABEL com.datadoghq.tags.service="notes"
   LABEL com.datadoghq.tags.env="dev"
   LABEL com.datadoghq.tags.version="0.1.0"
   ```

Para verificar que ha configurado todo correctamente, compare su archivo Dockerfile con el proporcionado en el archivo de solución del repositorio de ejemplo, `docker/containers/solution/Dockerfile.notes`.

## Agregue el contenedor del Agent {#add-the-agent-container}

Agregue el Datadog Agent en la sección de servicios del archivo `docker/containers/exercise/docker-compose.yaml`:

1. Agregue la configuración del Agent y especifique su propia [clave de API de Datadog][3] y [sitio][6]:
   ```yaml
     datadog:
       container_name: dd-agent
       image: "registry.datadoghq.com/agent:latest"
       environment:
          - DD_API_KEY=<DD_API_KEY>
          - DD_SITE=datadoghq.com  # Default. Change to eu.datadoghq.com, us3.datadoghq.com, us5.datadoghq.com as appropriate for your org
          - DD_APM_ENABLED=true    # Enable APM
       volumes: 
          - /var/run/docker.sock:/var/run/docker.sock:ro 
          - /proc/:/host/proc/:ro
          - /sys/fs/cgroup/:/host/sys/fs/cgroup:ro
   ```

2. Agregue la variable de entorno `DD_AGENT_HOST` y especifique el nombre de servidor del contenedor del Agent en la sección de cada contenedor con código que desee monitorear, en este caso, el contenedor `notes_app`:
   ```yaml
       environment:
        - DD_AGENT_HOST=datadog
   ```

Para verificar que configuró todo correctamente, compare su archivo `docker-compose.yaml` con el proporcionado en el archivo de solución del repositorio de muestra, `docker/containers/solution/docker-compose.yaml`.

## Inicie los contenedores para ver el rastreo automático {#launch-the-containers-to-see-automatic-tracing}

Ahora que el SDK está instalado, reinicie su aplicación y comience a recibir trazas. Ejecute los siguientes comandos:

```
docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
docker-compose -f docker/containers/exercise/docker-compose.yaml up db datadog notes_app
```

Puede saber que el Agent está funcionando observando la salida continua en la terminal o abriendo [Events Explorer][8] en Datadog y viendo el evento de inicio del Agent:

{{< img src="tracing/guide/tutorials/tutorial-python-container-agent-start-event.png" alt="Evento de inicio del Agent mostrado en Events Explorer" style="width:100%;" >}}

Con la aplicación en ejecución, envíele algunas solicitudes curl:

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `(1, hello)`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: `(1, UpdatedNote)`

`curl -X DELETE 'localhost:8080/notes?id=1'`
: `Deleted`

Espere unos momentos y vaya a [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11] en Datadog, donde podrá ver una lista de trazas correspondientes a sus llamadas a la API:

{{< img src="tracing/guide/tutorials/tutorial-python-container-traces.png" alt="Trazas de la aplicación de ejemplo en APM Trace Explorer" style="width:100%;" >}}

Si no ve trazas después de varios minutos, borre cualquier filtro del campo Traces Search (a veces filtra por una variable de entorno como `ENV` que no está utilizando).

### Examine una traza {#examine-a-trace}

En la página Traces, haga clic en una traza `POST /notes` para ver un gráfico de llama que muestra cuánto tiempo tomó cada tramo y qué otros tramos ocurrieron antes de que se completara un tramo. La barra en la parte superior del gráfico es el tramo que seleccionó en la pantalla anterior (en este caso, el punto de entrada inicial a la aplicación de notas). 

El ancho de una barra indica cuánto tiempo tomó completarse. Una barra a una profundidad menor representa un tramo que se completa durante la duración de una barra a una profundidad mayor. 

El gráfico de llama de una traza `POST` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-python-container-post-flame.png" alt="Un gráfico de llama para una traza POST." style="width:100%;" >}}

Una traza `GET /notes` se ve más o menos así:

{{< img src="tracing/guide/tutorials/tutorial-python-container-get-flame.png" alt="Un gráfico de llama para una traza GET." style="width:100%;" >}}


## Agregue instrumentación personalizada a la aplicación de Python {#add-custom-instrumentation-to-the-python-application}

La instrumentación automática es conveniente, pero a veces desea tramos más detallados. La API DD Trace de Python de Datadog le permite especificar tramos dentro de su código mediante anotaciones o código.

Los siguientes pasos lo guían a través de la adición de anotaciones al código para realizar el seguimiento de algunos métodos de muestra.

1. Abra `notes_app/notes_helper.py`.
2. Agregue la siguiente importación:
   {{< code-block lang="python" >}}
from ddtrace import tracer{{< /code-block >}}

3. Dentro de la clase `NotesHelper`, agregue un envoltorio para el rastreador llamado `notes_helper` para ver mejor cómo funciona el método `notes_helper.long_running_process`:
   {{< code-block lang="python" >}}class NotesHelper:

    @tracer.wrap(service="notes_helper")
    def long_running_process(self):
        time.sleep(.3)
        logging.info("Hello from the long running process")
        self.__private_method_1(){{< /code-block >}}

    Ahora, el tracer etiqueta automáticamente el recurso con el nombre de la función que envuelve, en este caso, `long_running_process`.

4. Reconstruya los contenedores ejecutando:
   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
docker-compose -f docker/containers/exercise/docker-compose.yaml up db datadog notes_app
{{< /code-block >}}
4. Vuelva a enviar algunas solicitudes HTTP, específicamente algunas solicitudes `GET`.
5. En el Trace Explorer, haga clic en una de las nuevas solicitudes `GET` y vea un gráfico de llama como este:

   {{< img src="tracing/guide/tutorials/tutorial-python-container-custom-flame.png" alt="Un gráfico de llama para una traza GET con instrumentación personalizada." style="width:100%;" >}}
   
   Observe el mayor nivel de detalle en la traza de pila ahora que la función `get_notes` tiene rastreo personalizado.

Para obtener más información, lea [Instrumentación personalizada][12].

## Agregue una segunda aplicación para ver trazas distribuidas {#add-a-second-application-to-see-distributed-traces}

El seguimiento de una sola aplicación es un buen comienzo, pero el valor real del seguimiento está en ver el flujo de las solicitudes a través de sus servicios. Esto se denomina _seguimiento distribuido_. 

El proyecto de muestra incluye una segunda aplicación llamada `calendar_app` que devuelve una fecha aleatoria cada vez que se invoca. El punto de conexión `POST` en la aplicación Notes tiene un segundo parámetro de consulta llamado `add_date`. Cuando se establece en `y`, Notes llama a la aplicación de calendario para obtener una fecha que agregar a la nota.

1. Configure la aplicación de calendario para el seguimiento agregando `dd_trace` al comando de inicio en el Dockerfile, tal como lo hizo anteriormente para la aplicación de notas. Abra `docker/containers/exercise/Dockerfile.calendar` y actualice la línea CMD de la siguiente manera:
   ```
   CMD ["ddtrace-run", "python", "-m", "calendar_app.app"] 
   ```

3. Aplique Universal Service Tags, tal como lo hizo para la aplicación de notas. Agregue las siguientes variables de entorno en el archivo `Dockerfile.calendar`:

   ```
   ENV DD_SERVICE="calendar"
   ENV DD_ENV="dev"
   ENV DD_VERSION="0.1.0"
   ```

4. Agregue también etiquetas de Docker que correspondan a Universal Service Tags para obtener métricas de Docker una vez que se ejecute la aplicación. 

   ```
   LABEL com.datadoghq.tags.service="calendar"
   LABEL com.datadoghq.tags.env="dev"
   LABEL com.datadoghq.tags.version="0.1.0"
   ```

2. Agregue el nombre de servidor del contenedor del Agent, `DD_AGENT_HOST`, al contenedor de la aplicación de calendario para enviar seguimientos a la ubicación correcta. Abra `docker/containers/exercise/docker-compose.yaml` y agregue las siguientes líneas a la sección `calendar_app`:

   ```yaml
       environment:
        - DD_AGENT_HOST=datadog
   ```

   Para verificar que ha configurado todo correctamente, compare su configuración con los archivos Dockerfile y `docker-config.yaml` proporcionados en el directorio `docker/containers/solution` del repositorio de muestra.

5. Compile la aplicación de servicios múltiples reiniciando los contenedores. Primero, detenga todos los contenedores en ejecución:
   ```
   docker-compose -f docker/containers/exercise/docker-compose.yaml down
   ```

   Luego, ejecute los siguientes comandos para iniciarlos:
   ```
   docker-compose -f docker/containers/exercise/docker-compose.yaml build
   docker-compose -f docker/containers/exercise/docker-compose.yaml up
   ```

6. Envíe una solicitud POST con el parámetro `add_date`:

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `(2, hello_again with date 2022-11-06)`


7. En Trace Explorer, haga clic en esta última traza para ver una traza distribuida entre los dos servicios:

   {{< img src="tracing/guide/tutorials/tutorial-python-container-distributed.png" alt="Un gráfico de llama para una traza distribuida." style="width:100%;" >}}

## Agregue más instrumentación personalizada {#add-more-custom-instrumentation}

Puede agregar instrumentación personalizada mediante código. Suponga que desea instrumentar aún más el servicio de calendario para ver mejor la traza:

1. Abra `notes_app/notes_logic.py`. 
2. Agregue la siguiente importación

   ```python
   from ddtrace import tracer
   ```
3. Dentro del bloque `try`, aproximadamente en la línea 28, agregue la siguiente instrucción `with`:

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

4. Vuelva a crear los contenedores:
   ```
   docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
   docker-compose -f docker/containers/exercise/docker-compose.yaml up
   ```

5. Envíe algunas solicitudes HTTP más, específicamente solicitudes `POST`, con el argumento `add_date`.
6. En Trace Explorer, haga clic en una de estas nuevas trazas `POST` para ver una traza personalizada a través de múltiples servicios:
   {{< img src="tracing/guide/tutorials/tutorial-python-container-cust-dist.png" alt="Un gráfico de llama para una traza distribuida con instrumentación personalizada." style="width:100%;" >}}
   Observe el nuevo tramo etiquetado como `notes_helper.another_process`.

Si no está recibiendo trazas como se espera, configure el modo de depuración en el paquete de Python `ddtrace`. Lea [Habilitar modo de depuración][13] para obtener más información.


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/guide/#enabling-tracing-tutorials
[2]: /es/tracing/trace_collection/dd_libraries/python/
[3]: /es/account_management/api-app-keys/
[4]: /es/tracing/trace_collection/compatibility/python/
[6]: /es/getting_started/site/
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-python
[10]: /es/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /es/tracing/trace_collection/custom_instrumentation/python/
[13]: /es/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode