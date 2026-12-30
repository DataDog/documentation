---
draft: true
private: true
title: Grille de cartes
---
## Grille d'images (4 cartes, card_width par défaut) {#image-grid-4-cards-default-card-width}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/python.png" alt="Python" >}}
{{< /card-grid >}}

## Grille d'images (7 cartes, centrage de la dernière ligne) {#image-grid-7-cards-last-row-centering}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/go-metro.png" alt="Go" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/php.png" alt="PHP" >}}
{{< /card-grid >}}

## Grille de texte uniquement {#text-only-grid}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/getting_started/" title="Containers" >}}
  {{< image-card href="/getting_started/" title="Tâches" subtitle="(Aperçu)" >}}
  {{< image-card href="/getting_started/" title="Fonctions" >}}
{{< /card-grid >}}

## Paramètre card_width personnalisé (200px) {#custom-card-width-200px}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" >}}
{{< /card-grid >}}

## Paramètre image_width personnalisé {#custom-image-width}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" image_width="50" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" image_width="50" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" image_width="50" >}}
{{< /card-grid >}}

## Carte unique {#single-card}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" >}}
{{< /card-grid >}}

## Infobulles {#tooltips}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" tooltip="Linux" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" tooltip="Docker" >}}
{{< /card-grid >}}