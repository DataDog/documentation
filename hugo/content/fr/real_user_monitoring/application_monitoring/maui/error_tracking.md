---
description: Configurez Error Tracking pour vos applications .NET MAUI.
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentation
  text: Débuter avec Error Tracking
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: Documentation
  text: Visualiser les données d'Error Tracking dans l'Explorer
title: .NET MAUI Crash Reporting et Error Tracking
---
## Présentation {#overview}

Error Tracking traite les erreurs collectées à partir du SDK .NET MAUI, y compris les exceptions C# et les plantages natifs iOS/Android.

Vos rapports de plantage apparaissent dans [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Configuration {#setup}

Pour activer le signalement des plantages et Error Tracking pour .NET MAUI, consultez [Suivre les erreurs et les plantages][2].

Pour en savoir plus sur le téléversement des symboles et d'autres aspects avancés d'Error Tracking, consultez [Signalement des plantages et Error Tracking pour .NET MAUI][3].

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=maui
[3]: /fr/error_tracking/frontend/mobile/maui/