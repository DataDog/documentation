---
draft: true
private: true
title: カードグリッド
---
## 画像グリッド (4 枚のカード、デフォルトの card_width) {#image-grid-4-cards-default-card-width}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/python.png" alt="Python" >}}
{{< /card-grid >}}

## 画像グリッド (7 枚のカード、最終行を中央揃え) {#image-grid-7-cards-last-row-centering}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/go-metro.png" alt="Go" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/php.png" alt="PHP" >}}
{{< /card-grid >}}

## テキストのみのグリッド {#text-only-grid}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/getting_started/" title="コンテナ" >}}
  {{< image-card href="/getting_started/" title="ジョブ" subtitle="(プレビュー)" >}}
  {{< image-card href="/getting_started/" title="関数" >}}
{{< /card-grid >}}

## カスタム card_width (200px) {#custom-card-width-200px}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" >}}
{{< /card-grid >}}

## Custom image_width {#custom-image-width}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" image_width="50" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" image_width="50" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" image_width="50" >}}
{{< /card-grid >}}

## 単一カード {#single-card}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" >}}
{{< /card-grid >}}

## ツールチップ {#tooltips}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" tooltip="Linux" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" tooltip="Docker" >}}
{{< /card-grid >}}