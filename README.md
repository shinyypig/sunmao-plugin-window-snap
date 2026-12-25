# Window Snap

A plugin for [Sunmao](https://github.com/shinyypig/Sunmao), a macOS menu bar app that runs
small plugins.

Swipe with two fingers on a window's title bar: left or right for half of the screen, up to maximize, down to minimize. Double-tap with two fingers to center. Hot keys do the same and more for the focused window.

![Swiping a window to the left half, then maximizing it](https://raw.githubusercontent.com/shinyypig/Sunmao/main/docs/images/en/snap.gif)

- A preview shows where the window will go; it moves when you lift your fingers.

## Settings

| Setting | Default |
| --- | --- |
| Gestures on title bars | on |
| Swipe distance | Normal |
| Animate windows | on |
| Left half | ⌃⌥← |
| Right half | ⌃⌥→ |
| Top half | ⌃⌥↑ |
| Bottom half | ⌃⌥↓ |
| Maximize | ⌃⌥↩ |
| Center | ⌃⌥C |

## Install

In Sunmao: Settings, the + below the list, then `shinyypig/sunmao-plugin-window-snap`.

## Permissions

- `gesture`: see trackpad taps and swipes
- `hotkey`: global keyboard shortcuts
- `window`: move and resize windows (macOS: Accessibility)

## Development

This repository is a copy of [`plugins/window-snap`](https://github.com/shinyypig/Sunmao/tree/main/plugins/window-snap)
in the main repository. Please send issues and pull requests there.

## License

MIT
