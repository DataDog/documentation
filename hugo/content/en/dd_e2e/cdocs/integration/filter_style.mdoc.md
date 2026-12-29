---
title: Filter Style
draft: true
private: true
filter_style: dropdown
content_filters:
  - trait_id: platform
    option_group_id: dd_e2e_platform_options
  - trait_id: prog_lang
    option_group_id: dd_e2e_<PLATFORM>_prog_lang_options
---

## Overview

This page sets `filter_style: dropdown` in its frontmatter, so its filters always display as dropdowns, even when pills would fit.

The second filter's options depend on the first filter. The filters stay as dropdowns after you change a selection or resize the window.

## Currently selected filters

{% if equals($platform, "ios") %}
The selected platform is **iOS**.
{% /if %}

{% if equals($platform, "android") %}
The selected platform is **Android**.
{% /if %}

{% if equals($prog_lang, "swift") %}
The selected programming language is **Swift**.
{% /if %}

{% if equals($prog_lang, "objective_c") %}
The selected programming language is **Objective-C**.
{% /if %}

{% if equals($prog_lang, "kotlin") %}
The selected programming language is **Kotlin**.
{% /if %}

{% if equals($prog_lang, "java") %}
The selected programming language is **Java**.
{% /if %}
