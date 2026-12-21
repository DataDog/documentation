---
title: Value Autocomplete
description: Define suggested or restricted values for targeting attributes and use them when building targeting rules.
further_reading:
- link: "/feature_flags/concepts/targeting_attributes"
  tag: "Documentation"
  text: "Targeting Attributes"
- link: "/feature_flags/concepts/targeting_rules"
  tag: "Documentation"
  text: "Targeting Rules and Filters"
- link: "/feature_flags/concepts/saved_filters"
  tag: "Documentation"
  text: "Saved Filters"
---

## Overview

Value autocomplete suggests saved values when you build targeting rules. Define value options on a targeting attribute so other users can select consistent values across flags and environments.

For example, define `free`, `pro`, and `enterprise` as value options for a `plan` attribute. When someone builds a condition using that attribute, the value field suggests those options.

You can allow custom values or restrict targeting to the saved options. Value autocomplete applies to the **is**, **is one of**, and **is not one of** operators.

## Configure value options

To define value options for a targeting attribute:

1. Navigate to **Feature Flags** > **Settings** > **Targeting Attributes**.
2. Click **Create Attribute**, or select an existing attribute to edit it.
3. In **Value options**, enter one value per line.
4. Optionally, select **Only allow these values in targeting rules** to restrict targeting to the saved options.
5. Save the attribute.

Each line defines one option. Commas within a line remain part of that option. Blank lines and duplicate options are removed.

Value options are available for attributes with a String, Number, or Semver data type, and attributes with no data type selected. Boolean attributes use predefined `true` and `false` values.

## Use value autocomplete in targeting rules

To use saved value options:

1. Navigate to **Feature Flags** and select a flag.
2. Select the environment whose rules you want to modify.
3. Add or edit a targeting rule.
4. Add a condition and select an attribute with value options.
5. Choose **is**, **is one of**, or **is not one of**.
6. Select a saved value, or type to filter the available options.

### Suggested and restricted values

The **Only allow these values in targeting rules** setting controls how value options are used:

- **Suggested values**: Leave the setting unchecked to suggest saved options while allowing custom values. To use a custom value, enter it and select **Add new value**. This does not add the value to the attribute's saved options.
- **Restricted values**: Select the setting to allow only the saved options. At least one value option is required.

Both settings validate values against the attribute's data type. For example, a Number attribute with suggested values allows custom numeric values, but rejects text such as `enterprise`.

For a String attribute named `plan` with the options `free` and `pro`:

- With suggested values, you can select `free` or `pro`, or enter `enterprise`.
- With restricted values, you can select only `free` or `pro`.

## Value validation

Value options and targeting values used with **is**, **is one of**, and **is not one of** must match the attribute's data type:

- **String**: Enter text values.
- **Number**: Enter finite numbers in standard decimal format, such as `2.5`, `1000`, or `-3`. Use `2.5` instead of `2.50`, `1000` instead of `1e3`, and `0.5` instead of `.5`.
- **Semver**: Enter versions in `major.minor.patch` format, such as `1.2.3` or `1.2.3-beta.1`, without a leading `v`.

Datadog validates new or changed values against the attribute's data type and any saved-option restrictions. These checks also apply to saved rules and saved lists, including values imported from CSV files.

## Update value options

To update an attribute's value options, open it from **Settings** > **Targeting Attributes**.

Changing value options does not remove values from existing targeting rules or change how those rules evaluate.

When **Only allow these values in targeting rules** is selected, the editor marks rule values outside the saved options as invalid. When targeting is editable, correct invalid values before saving. This also applies when changing only traffic or scheduling.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}
