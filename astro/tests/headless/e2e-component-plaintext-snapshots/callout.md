# Callout

A card that invites readers to join a preview, with an optional button that opens a sign-up form in a new tab.

## Properties

| Property     | Type      | Default             | Description                                                |
| ------------ | --------- | ------------------- | ---------------------------------------------------------- |
| `url`        | `string`  |                     | The button's link. Required unless `btn_hidden` is `true`. |
| `header`     | `string`  | `Join the Preview!` | The card's header. Set to `"false"` to hide it.            |
| `btn_hidden` | `boolean` | `false`             | Hides the **Request Access** button                        |

## Examples

### With button visible

{% callout %}
**Join the Preview!**

This callout has a visible button that links to an external URL. Use it to drive users to sign up or take action.

[Request Access](https://www.example.com)
{% /callout %}

### With button hidden

{% callout %}
**New Feature Available**

This callout has the button hidden, so it needs no `url`. Use it for informational announcements where no action is needed.
{% /callout %}

### With header hidden

{% callout %}
This callout has no header. The body can contain **formatting**, [links](https://www.example.com), and `code`.

[Request Access](https://www.example.com)
{% /callout %}
