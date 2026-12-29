---
aliases:
- /es/developers/faq/query-data-to-a-text-file-step-by-step
- /es/developers/guide/query-data-to-a-text-file-step-by-step/
title: Consulta de datos para guardarlos en un archivo de texto, paso a paso
---
Este artículo explica cómo configurar un entorno para aprovechar al máximo la Datadog API y cómo extraer o enviar eventos, métricas y monitores de la [API pública de Datadog][1] a un archivo local.

Requisito previo: Python y `pip` instalados en localhost. Los usuarios de Windows deben consultar [Instalación de Python 2 en Windows][2].

1. Abra una terminal.
2. Verifique el directorio: `pwd` en macOS, `dir` en Windows.
3. Cree una carpeta nueva: `mkdir <NAME_OF_THE_FOLDER>`.
4. Ingrese a la carpeta: `cd <NAME_OF_THE_FOLDER>`.
5. Descargue el script [api_query_data.py][3] en la carpeta creada en el paso 3 y edítelo:
   1. Reemplace `<YOUR_DD_API_KEY>` y `<YOUR_DD_APP_KEY>` con sus [claves de la Datadog API y de la aplicación][4].
   1. Reemplace `system.cpu.idle` con una métrica que desee obtener. Una lista de sus métricas se muestra en el [Datadog Metrics Catalog][5].
   1. Opcionalmente, reemplace `*` con un servidor para filtrar los datos. Una lista de sus servidores se muestra en [Datadog Infrastructure List][6].
   1. Opcionalmente, cambie el periodo de tiempo para recopilar los datos. La configuración actual es de 3600 segundos (una hora). **Nota**: Si ejecuta esto con demasiada frecuencia, puede alcanzar los [límites de la Datadog API][7].
   1. Guarde su archivo y confirme su ubicación.

Una vez completado lo anterior:

1. Es una buena práctica crear un entorno virtual para instalar paquetes de Python. Un administrador de entornos virtuales es [virtualenv][8].
2. Cree un nuevo entorno virtual en el directorio que creó anteriormente ejecutando `virtualenv venv`.
3. Active el entorno ejecutando `source venv/bin/activate` (Mac/Linux) o `> \path\to\env\Scripts\activate` (Windows).
4. Ejecute `pip install datadog` para instalar el [paquete de la Datadog API][9]. Esto permite que el archivo de Python interactúe con la Datadog API.
5. En la terminal, ejecute el script: `python api_query_data.py`.

Si el script se ejecuta correctamente, sus datos se muestran en la terminal y se crea un archivo llamado `out.txt` en su carpeta.

Consulte ejemplos adicionales en la [documentación de Datadog API][1].

[1]: /es/api/
[2]: http://docs.python-guide.org/en/latest/starting/install/win
[3]: /es/resources/python/api_query_data.py
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: https://app.datadoghq.com/metric/catalog
[6]: https://app.datadoghq.com/infrastructure
[7]: /es/api/latest/rate-limits/
[8]: https://virtualenv.pypa.io/en/stable
[9]: https://pypi.org/project/datadog