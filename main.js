// Arranges windows on the screen they are on, in two ways:
//
// - Swipe with two fingers while the pointer is on a window's title bar: left
//   or right for that half, up to maximize, down to minimize. Only there,
//   because anywhere else two fingers scroll.
// - Every layout has a hot key for the focused window, in the plugin's
//   settings under the same name.

// `area` is the screen without the menu bar and the Dock, `frame` the window.
const layouts = {
  leftHalf: (area) => ({ ...area, width: Math.floor(area.width / 2) }),
  rightHalf: (area) => {
    const left = Math.floor(area.width / 2);
    return { ...area, x: area.x + left, width: area.width - left };
  },
  topHalf: (area) => ({ ...area, height: Math.floor(area.height / 2) }),
  bottomHalf: (area) => {
    const top = Math.floor(area.height / 2);
    return { ...area, y: area.y + top, height: area.height - top };
  },
  maximize: (area) => area,
  center: (area, frame) => {
    const width = Math.min(frame.width, area.width);
    const height = Math.min(frame.height, area.height);
    return {
      x: area.x + Math.round((area.width - width) / 2),
      y: area.y + Math.round((area.height - height) / 2),
      width,
      height,
    };
  },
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

function arrange(window, layout) {
  sunmao.window.setFrame(window, layout(screenOf(window).visibleFrame, window.frame));
}

const swipes = { left: layouts.leftHalf, right: layouts.rightHalf, up: layouts.maximize };

function swiped({ direction, x, y }) {
  const window = sunmao.window.at(x, y);
  if (!window?.titleBar) return;
  if (direction === "down") {
    sunmao.window.minimize(window);
  } else {
    arrange(window, swipes[direction]);
    sunmao.window.focus(window); // it may have been behind others
  }
}

let unsubscribe = null;

function watchSwipes() {
  unsubscribe?.();
  unsubscribe = null;
  if (!sunmao.settings.get("swipe")) return;
  const minDistance = sunmao.settings.get("swipeDistance");
  unsubscribe = sunmao.gesture.onSwipe({ fingers: 2, minDistance }, swiped);
}

watchSwipes();
sunmao.settings.onChange("swipe", watchSwipes);
sunmao.settings.onChange("swipeDistance", watchSwipes);

for (const [key, layout] of Object.entries(layouts)) {
  sunmao.settings.bindHotkey(key, () => {
    const window = sunmao.window.focused();
    if (window) arrange(window, layout);
  });
}
