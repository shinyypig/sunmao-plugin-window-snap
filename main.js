// Moves the focused window to a part of the screen it is on. `visibleFrame`
// is the screen without the menu bar and the Dock.

const layouts = {
  "ctrl+alt+left": (area) => ({ ...area, width: Math.floor(area.width / 2) }),
  "ctrl+alt+right": (area) => {
    const left = Math.floor(area.width / 2);
    return { ...area, x: area.x + left, width: area.width - left };
  },
  "ctrl+alt+return": (area) => area,
};

function overlap(a, b) {
  const width = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const height = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return Math.max(width, 0) * Math.max(height, 0);
}

// A window can straddle screens: the one showing most of it wins.
function screenOf(window) {
  return sunmao.window
    .screens()
    .reduce((best, screen) =>
      overlap(window.frame, screen.frame) > overlap(window.frame, best.frame) ? screen : best
    );
}

for (const [combo, layout] of Object.entries(layouts)) {
  sunmao.hotkey.register(combo, () => {
    const window = sunmao.window.focused();
    if (!window) return;
    sunmao.window.setFrame(window, layout(screenOf(window).visibleFrame));
  });
}
