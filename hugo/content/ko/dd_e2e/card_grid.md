---
draft: true
private: true
title: 카드 그리드
---
## 이미지 그리드 (카드 4개, 기본 card_width) {#image-grid-4-cards-default-card-width}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/python.png" alt="Python" >}}
{{< /card-grid >}}

## 이미지 그리드 (카드 7개, 마지막 행 가운데 정렬) {#image-grid-7-cards-last-row-centering}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/go-metro.png" alt="Go" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/php.png" alt="PHP" >}}
{{< /card-grid >}}

## 텍스트 전용 그리드 {#text-only-grid}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/getting_started/" title="Containers" >}}
  {{< image-card href="/getting_started/" title="작업" subtitle="(미리 보기)" >}}
  {{< image-card href="/getting_started/" title="함수" >}}
{{< /card-grid >}}

## Custom card_width (200px) {#custom-card-width-200px}

{{< card-grid card_width="200px" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" >}}
{{< /card-grid >}}

## 사용자 지정 image_width {#custom-image-width}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" image_width="50" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" image_width="50" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/java.png" alt="Java" image_width="50" >}}
{{< /card-grid >}}

## 단일 카드 {#single-card}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" >}}
{{< /card-grid >}}

## 툴팁 {#tooltips}

{{< card-grid >}}
  {{< image-card href="/getting_started/" src="integrations_logos/linux.png" alt="Linux" tooltip="Linux" >}}
  {{< image-card href="/getting_started/" src="integrations_logos/docker.png" alt="Docker" tooltip="Docker" >}}
{{< /card-grid >}}