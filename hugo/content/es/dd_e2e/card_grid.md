---
draft: true
private: true
title: Cuadrícula de tarjetas
---
## Cuadrícula de imágenes (4 tarjetas, card_width predeterminado) {#image-grid-4-cards-default-card-width}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/python.png" alt="Python" >}}
{{< /card-grid >}}

## Cuadrícula de imágenes (7 tarjetas, centrado de la última fila) {#image-grid-7-cards-last-row-centering}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/go-metro.png" alt="Go" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/php.png" alt="PHP" >}}
{{< /card-grid >}}

## Cuadrícula solo de texto {#text-only-grid}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/getting_started/" title="Containers" >}}
  {{< image-card href="/getting_started/" title="Trabajos" subtitle="(Vista previa)" >}}
  {{< image-card href="/getting_started/" title="Funciones" >}}
{{< /card-grid >}}

## card_width personalizado (200px) {#custom-card-width-200px}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" >}}
{{< /card-grid >}}

## image_width personalizado {#custom-image-width}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" image_width="50" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" image_width="50" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" image_width="50" >}}
{{< /card-grid >}}

## Tarjeta única {#single-card}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" >}}
{{< /card-grid >}}

## Tooltips {#tooltips}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" tooltip="Linux" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" tooltip="Docker" >}}
{{< /card-grid >}}