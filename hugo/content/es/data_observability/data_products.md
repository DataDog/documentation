---
description: Agrupe los activos de datos en productos de datos, defina términos de
  negocio en un glosario y organice ambos en dominios.
further_reading:
- link: /data_observability/data_catalog/
  tag: Documentación
  text: Catálogo de datos
- link: /data_observability/lineage/
  tag: Documentación
  text: Linaje
- link: /data_observability/quality_monitoring/
  tag: Documentación
  text: Quality Monitoring
title: Productos de datos, dominios y glosario
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
Los productos de datos, los dominios y los términos del glosario están en Preview.
{{< /callout >}}

## Descripción general {#overview}

El [Catalog][1] de Data Observability puede organizar sus activos en términos de negocio:

- Un **producto de datos** agrupa las tablas, trabajos, modelos y paneles detrás de algo en lo que la gente confía, como un informe de ingresos. Le otorga a ese grupo un estado de salud, propietarios y monitores.
- Un **término de glosario** le da a un término de negocio, como "Net revenue", una definición acordada y lo vincula a los activos que lo implementan.
- Un **dominio** agrupa productos de datos y términos de glosario según la parte del negocio que los posee, como Comercio o Finanzas.

Para encontrarlos, vaya a {{< ui >}}Data Observability{{< /ui >}} > {{< ui >}}Catalog{{< /ui >}} y seleccione {{< ui >}}Domains{{< /ui >}}, {{< ui >}}Data products{{< /ui >}} o {{< ui >}}Glossary{{< /ui >}}.

## Permisos {#permissions}

La creación, edición y eliminación de dominios, productos de datos y términos de glosario requieren el permiso **Data Observability Catalog Write**. La creación de monitores de un producto de datos también requiere el permiso **Monitors Write**.

## Productos de datos {#data-products}

Para crear un producto de datos:

1. Vaya a {{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Data products{{< /ui >}} y haga clic en {{< ui >}}Create data product{{< /ui >}}.
2. Ingrese un nombre. Opcionalmente, agregue una descripción en Markdown, un dominio y propietarios (usuarios o equipos).
3. Haga clic en {{< ui >}}Create Data Product{{< /ui >}}.
4. En la página del producto de datos, haga clic en {{< ui >}}Add Assets{{< /ui >}} y seleccione los activos que conforman el producto de datos.

Agregar un activo a un producto de datos no lo mueve ni lo cambia, y un activo puede estar en más de un producto de datos. La página de catálogo de un activo enumera los productos de datos en los que se encuentra y los dominios de esos productos de datos.

### Activos públicos {#public-assets}

Los activos **públicos** de un producto de datos son aquellos que las personas ajenas al producto de datos deben usar, como las tablas finales que consultan los analistas. Sus otros activos, como las tablas de preparación y los trabajos que las crean, son la forma en que se elabora el producto de datos. Marcar los activos como públicos indica a los consumidores cuáles deben utilizar.

Los activos públicos se enumeran en {{< ui >}}Summary{{< /ui >}} del producto de datos y se etiquetan como {{< ui >}}Public{{< /ui >}} en su linaje.

Para marcar un activo como público, active {{< ui >}}Public{{< /ui >}} para él en la pestaña {{< ui >}}Assets{{< /ui >}} del producto de datos. También puede configurarlo para cada activo en {{< ui >}}Edit assets{{< /ui >}}. Desactivar {{< ui >}}Public{{< /ui >}} o eliminar el activo del producto de datos lo desmarca.

{{< img src="data_observability/data_products/public-assets.png" alt="La pestaña Assets de un producto de datos, con el interruptor Public activado para dos tablas de Snowflake" style="width:100%;" >}}

### La página del producto de datos {#the-data-product-page}

La pestaña {{< ui >}}Summary{{< /ui >}} del producto de datos muestra:

- Los monitores que cubren el producto de datos, sus propietarios y sus detalles y descripción.
- Sus activos públicos.
- Su estado de salud, con un resumen de linaje de lo que alimenta al producto de datos, sus activos y lo que lee de ellos. Cada grupo muestra el peor estado de sus monitores. Haga clic en {{< ui >}}View lineage{{< /ui >}} para ver el gráfico completo.

{{< img src="data_observability/data_products/data-product-summary.png" alt="La pestaña Summary de un producto de datos, que muestra sus monitores, propietarios, detalles, activos públicos y un resumen de linaje con su estado de salud" style="width:100%;" >}}

El estado de salud es uno de los siguientes:

{{< ui >}}ALERT{{< /ui >}}
: Un monitor en uno de los activos del producto de datos está en Alerta o Warn.

{{< ui >}}AT RISK{{< /ui >}}
: Solo algo aguas arriba del producto de datos tiene un monitor en Alerta o Warn.

{{< ui >}}OK{{< /ui >}}
: No hay monitores en Alerta o Warn en los activos del producto de datos ni en nada aguas arriba de ellos. Un producto de datos sin monitores también muestra {{< ui >}}OK{{< /ui >}}, así que verifique el recuento de monitores en la pestaña {{< ui >}}Summary{{< /ui >}} para ver qué está cubierto.

Otras pestañas enumeran los {{< ui >}}Assets{{< /ui >}} del producto de datos y muestran su {{< ui >}}Lineage{{< /ui >}} y {{< ui >}}Monitors{{< /ui >}}. Para los productos de datos que contienen tablas, las pestañas {{< ui >}}Queries{{< /ui >}} y {{< ui >}}Schema Changes{{< /ui >}} cubren esas tablas.

### Monitorear un producto de datos {#monitor-a-data-product}

La pestaña {{< ui >}}Monitors{{< /ui >}} recomienda monitores que cubren todo el producto de datos:

{{< ui >}}Freshness{{< /ui >}}
: Alerta cuando una tabla en el producto de datos deja de actualizarse según el horario.

{{< ui >}}Row count{{< /ui >}}
: Alerta cuando una tabla en el producto de datos gana o pierde filas de forma inesperada.

Fallos de trabajo
: Alerta cuando un trabajo en el producto de datos falla. Cada monitor cubre un tipo de trabajo, como {{< ui >}}dbt model failures{{< /ui >}}.

{{< img src="data_observability/data_products/data-product-monitors.png" alt="La pestaña Monitors de un producto de datos, que recomienda monitores Freshness, Row count y dbt model failure, junto a una tarjeta de monitor Custom" style="width:100%;" >}}

Haga clic en {{< ui >}}Add monitor{{< /ui >}} y confirme los destinatarios, que inicialmente son los propietarios del producto de datos. Estos monitores siguen la membresía del producto de datos, por lo que cubren los activos que agregue más adelante. Si el producto de datos contiene un esquema, también cubren las tablas que contiene.

Para crear cualquier otro monitor, haga clic en {{< ui >}}Create monitor{{< /ui >}} en la tarjeta {{< ui >}}Custom monitor{{< /ui >}}. El monitor comienza limitado a las tablas del producto de datos.

Eliminar un producto de datos no elimina sus activos. Los monitores creados para él se eliminan junto con él.

## Glosario {#glossary}

Para crear un término del glosario:

1. Vaya a {{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Glossary{{< /ui >}} y haga clic en {{< ui >}}Create term{{< /ui >}}.
2. Ingrese un nombre. Opcionalmente, agregue una definición en Markdown, un dominio y propietarios.
3. Haga clic en {{< ui >}}Create Glossary Term{{< /ui >}}.
4. En la página del término, haga clic en {{< ui >}}Add Related Assets{{< /ui >}} y seleccione los activos que describe el término.

También puede vincular un término desde un activo. En la sección {{< ui >}}Glossary terms{{< /ui >}} del activo, haga clic en {{< ui >}}Add term{{< /ui >}}. El término y su definición aparecerán entonces en la página de ese activo.

{{< img src="data_observability/data_products/glossary-term-on-asset.png" alt="La página de catálogo de una tabla, que muestra sus productos de datos y dominio en Details, y el término del glosario Net revenue con su definición" style="width:100%;" >}}

## Dominios {#domains}

Para crear un dominio, vaya a {{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Domains{{< /ui >}} y haga clic en {{< ui >}}Create domain{{< /ui >}}. Luego use {{< ui >}}Edit data products{{< /ui >}} y {{< ui >}}Edit glossary terms{{< /ui >}} en su página para agregar miembros. También puede elegir un dominio cuando cree o edite un producto de datos o un término del glosario.

Un producto de datos o un término del glosario pertenece a un máximo de un dominio. Asignarlo a un nuevo dominio lo elimina del anterior. La página del dominio enumera sus productos de datos, con el estado de monitorización y los propietarios de cada uno, así como sus términos del glosario con sus definiciones.

{{< img src="data_observability/data_products/domain-summary.png" alt="La pestaña Summary de un dominio, que enumera sus productos de datos con su estado de monitorización y sus términos del glosario con sus definiciones" style="width:100%;" >}}

Eliminar un dominio no elimina sus productos de datos ni sus términos del glosario. Los elimina del dominio.

## Límites {#limits}

- Nombres: hasta 256 caracteres, únicos en su organización para cada tipo.
- Descripciones y definiciones: hasta 10.000 caracteres.
- Activos por producto de datos o término del glosario: 1.000.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/data_observability/data_catalog/