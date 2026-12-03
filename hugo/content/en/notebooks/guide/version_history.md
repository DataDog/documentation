---
title: Version History for Notebooks
description: "View, restore, and clone previous versions of notebooks and individual widgets, with 30-90 day retention."
disable_toc: false
further_reading:
- link: "/notebooks/"
  tag: "documentation"
  text: "Notebooks Overview"
- link: "/account_management/audit_trail/"
  tag: "documentation"
  text: "Audit Trail Overview"
- link: "https://www.datadoghq.com/blog/dashboards-notebooks-version-history/"
  tag: "blog"
  text: "Track changes to Datadog dashboards and notebooks with version history"
---

## Overview
Version History automatically tracks changes to your notebooks and saves previous versions so you can see what changed and who made each change. Preview, restore, or clone a previous notebook version, or use [widget version history](#widget-version-history) to work with an individual widget.

## Prerequisites
Notebooks retain version history for 30 days by default. To view previous versions, the notebook must have edits within the retention period.

With [Audit Trail][1] enabled, version history extends to 90 days, including edits made before Audit Trail was enabled.

## View versions
From a notebook, click the {{< ui >}}Version History{{< /ui >}} button (<i class="icon-clock-historical-wui"></i>) on the right side of the notebook. Alternatively, open the three-dot ellipsis menu in the upper right and select {{< ui >}}Version History{{< /ui >}}. Previous versions are available only when the notebook has edits within the retention period.

{{< img src="/notebooks/guide/version_history/open_version_history.png" alt="Notebook menu with Version History selected" style="width:100%;" >}}

In the Version History side panel, for each version you can see:
- Which Datadog user made the change
- The date and time of the change
- A summary of the change and a detailed change description of the version to its predecessor

## Preview a version
Select a version in the Version History side panel to preview the notebook at that point. The preview highlights changed widgets and cells.

**Note**: Previewing a version does not save changes or affect other users. Changes take effect only after you restore a version.

## Restore a version
To restore a previous version, you need edit access to the notebook.

1. Open version history and select the version to restore.
1. Open the three-dot ellipsis menu for that version and select {{< ui >}}Restore this version{{< /ui >}}.
1. Confirm the restore in the dialog.

You can also select a version and click {{< ui >}}Restore this version{{< /ui >}} at the top of the notebook.

{{< img src="/notebooks/guide/version_history/notebook_version_history.png" alt="Notebook version history showing a selected version and the Restore this version and Clone notebook actions" style="width:100%;" >}}

Restoring a notebook replaces its contents for all users. To restore one widget, use [widget version history](#widget-version-history).

A restore adds an entry to version history and preserves previous versions within the retention period.

## Clone a version
To create a separate notebook from a previous version, open the three-dot ellipsis menu for that version and select {{< ui >}}Clone notebook{{< /ui >}}. Cloning preserves the contents of the original notebook.

## Widget version history

View changes to an individual widget without browsing the full notebook history:

1. Hover over a widget and open its three-dot ellipsis menu.
1. Select {{< ui >}}Widget history{{< /ui >}}.
1. Review the saved versions, including who made each change and when. Click {{< ui >}}Load older history{{< /ui >}} to view additional versions when available.

{{< img src="/notebooks/guide/version_history/widget_history_menu.png" alt="Widget menu with Widget history selected" style="width:100%;" >}}

To work with a saved widget version, open the three-dot ellipsis menu for that version:

- {{< ui >}}Restore version{{< /ui >}} replaces the widget with the selected version. Other notebook content stays unchanged.
- {{< ui >}}Clone widget{{< /ui >}} inserts a copy of the selected version below the widget.

{{< img src="/notebooks/guide/version_history/widget_version_history.png" alt="Widget version history showing the Restore version and Clone widget actions" style="width:100%;" >}}

You need edit access to restore or clone a widget. These actions are available from the live notebook, outside a notebook version preview. Widget history applies to widgets rather than rich text.

Click {{< ui >}}Full notebook version history{{< /ui >}} to open the notebook's history.

Widget version history is unavailable before October 14, 2026, and follows the notebook's [retention period](#version-history-retention).

## Version history retention

|                          | Retention Period    |
| -----------------------  | ------- |
| Audit Trail **Disabled** | 30 days |
| Audit Trail **Enabled**  | 90 days |


[1]: /account_management/audit_trail/

## Further reading

{{< partial name="whats-next/whats-next.html" >}}
