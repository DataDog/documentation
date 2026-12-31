---
code_lang_weight: 90
further_reading:
- link: /tracing/troubleshooting
  tag: Documentación
  text: Solución de problemas de APM
private: true
title: Solución de problemas del Native Profiler para lenguajes compilados
type: multi-code-lang
---
<div class="alert alert-danger">
<code>ddprof</code> está en Preview. Datadog recomienda evaluar el generador de perfiles en un entorno no sensible antes de implementarlo en producción.
</div>

## Perfiles faltantes en la página de búsqueda de perfiles {#missing-profiles-in-the-profile-search-page}

Si ha configurado el generador de perfiles y no ve perfiles en la página de búsqueda de perfiles, active el registro detallado (`-l debug`) y [abra un ticket de soporte][1]. En el ticket de soporte, incluya los archivos de registro junto con la siguiente información:

- Versión del kernel de Linux (`uname -r`)
- Versión de libc (`ldd --version`)
- Valor de `/proc/sys/kernel/perf_event_paranoid`
- Línea de comandos completa, incluidos los argumentos del generador de perfiles y de la aplicación

La siguiente sección enumera posibles problemas de configuración.

### "\<ERROR\> Error calling perfopen on watcher" {#error-calling-perfopen-on-watcher}

Este error suele ocurrir cuando no tiene los permisos suficientes para activar el generador de perfiles. La razón más común para esto es que las funciones requeridas del sistema operativo se han desactivado, lo que provoca que la generación de perfiles falle. Esta es normalmente una configuración a nivel del servidor, que no se puede establecer a nivel de un pod o contenedor individual.

Configurar `perf_event_paranoid` para que persista después de los reinicios depende de su distribución. Como paso de diagnóstico, intente lo siguiente:

```shell
echo 1 | sudo tee /proc/sys/kernel/perf_event_paranoid
```

**Nota**: Esto debe ejecutarse desde un espacio de nombres de montaje en el que el objeto `/proc/sys/kernel/perf_event_paranoid` exista y sea escribible. Dentro de un contenedor, esta configuración se hereda del servidor.

Hay dos capacidades que puede usar para anular el valor de `perf_event_paranoid`:
- `CAP_SYS_ADMIN`: Agrega muchos permisos y, por lo tanto, puede no ser recomendable.
- `CAP_PERFMON`: Agrega capacidades BPF y `perf_event_open` (disponibles en Linux v5.8 o posterior).

Existen algunos problemas de permisos menos comunes:
- El generador de perfiles depende de la llamada al sistema `perf_event_open()`, la cual no está permitida por algunos entornos de ejecución de contenedores. Consulte la documentación apropiada para ver si este podría ser el caso.
- Algunos perfiles de seccomp prohíben `perf_event_open()`. Si su sistema ejecuta dicha configuración, es posible que no pueda ejecutar el generador de perfiles.

### "\<ERROR\> Could not mmap memory for watcher {#could-not-mmap-memory-for-watcher}

El generador de perfiles requiere memoria anclada para funcionar. Este tipo de memoria está limitado por la configuración del kernel. Puede ver su configuración actual usando `ulimit -l`. La siguiente capacidad puede usarse para omitir esta limitación:
- `CAP_IPC_LOCK`: Permite el uso de memoria bloqueada (memoria exenta de paginación).

### "\<WARNING\> Could not finalize watcher" {#could-not-finalize-watcher}

Puede encontrar esta advertencia cuando el sistema no puede asignar suficiente memoria bloqueada para el generador de perfiles. Esto sucede más comúnmente cuando hay demasiadas instancias del generador de perfiles activas en un servidor determinado, como cuando muchos servicios en contenedores se instrumentan individualmente en el mismo servidor. Puede resolver esto aumentando el límite de memoria `mlock()` o disminuyendo la cantidad de aplicaciones instrumentadas.

Otras herramientas de generación de perfiles pueden contribuir al mismo límite.

### "\<WARNING\> Failure to establish connection" {#failure-to-establish-connection}

Este error generalmente significa que el generador de perfiles no puede conectarse al Datadog Agent. Habilite el registro de configuración (`--show_config`) para identificar el nombre de servidor y el número de puerto utilizados por el generador de perfiles para las cargas. Además, el contenido del mensaje de error puede transmitir el nombre de servidor y el puerto utilizados. Compare estos valores con la configuración de su Agent. Consulte la sección de ayuda del generador de perfiles (`ddprof --help`) para obtener más información sobre cómo configurar la URL del Agent.

## Los perfiles están vacíos o tienen pocos datos {#profiles-are-empty-or-sparse}

La raíz de su perfil es el marco anotado con el binario de la aplicación.  Si este marco muestra una cantidad significativa de tiempo de CPU, pero no tiene marcos secundarios, considere lo siguiente:
- Los binarios a los que se les quitaron los símbolos no tienen símbolos disponibles. Intente usar un binario al que no se le hayan quitado los símbolos o una imagen de contenedor no minimizada.
- Ciertas aplicaciones y bibliotecas se benefician de tener instalados sus paquetes de depuración. Esto es cierto para los servicios instalados a través del administrador de paquetes de su repositorio o similar.

Si ve `Anonymous` donde esperaría el nombre de su función, es posible que esté utilizando un lenguaje interpretado o JIT. Considere habilitar perf maps o información de JIT dump.

Sus perfiles pueden estar vacíos ("No CPU time reported") o contener pocos marcos. Verifique que su aplicación esté bajo cierta cantidad de carga. El generador de perfiles se activa solo cuando la aplicación instrumentada está programada en la CPU.

## Error al cargar bibliotecas compartidas {#error-while-loading-shared-libraries}

Al utilizar Continuous Profiler para lenguajes compilados como una biblioteca dinámica, es posible que su aplicación no se inicie con el siguiente error:

```
error while loading shared libraries: libdd_profiling.so: cannot open shared object file: No such file or directory
```

Esto sucede cuando su aplicación se compila con `libdd_profiling.so` como dependencia, pero no se puede encontrar en tiempo de ejecución durante la conciliación de dependencias. Puede solucionar esto haciendo una de las siguientes acciones:

- Vuelva a compilar su aplicación utilizando la biblioteca estática. En algunos sistemas de compilación, la elección entre bibliotecas dinámicas y estáticas puede ser ambigua, así que utilice `ldd` para verificar si el binario resultante incluye una dependencia dinámica no deseada en `libdd_profiling.so`.
- Copie `libdd_profiling.so` a uno de los directorios en la ruta de búsqueda para el enlazador dinámico. Puede obtener una lista de estos directorios ejecutando `ld --verbose | grep SEARCH_DIR | tr -s ' ;' \\n` en la mayoría de los sistemas Linux.


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/help/