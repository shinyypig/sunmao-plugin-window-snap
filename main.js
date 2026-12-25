// Arranges windows on the screen they are on, in two ways:
//
// - Swipe with two fingers while the pointer is on a window's title bar: left
//   or right for that half, up to maximize, down to minimize. Double-tap with
//   two fingers to center it. Only there, because anywhere else two fingers
//   scroll.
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

function frameFor(window, layout) {
  return layout(screenOf(window).visibleFrame, window.frame);
}

function arrange(window, layout) {
  const frame = frameFor(window, layout);
  // 0 seconds puts it there at once.
  const duration = sunmao.settings.get("animate") ? 0.2 : 0;
  sunmao.window.animate(window, frame, { duration }).catch((error) => console.warn(error.message));
}

const swipes = { left: layouts.leftHalf, right: layouts.rightHalf, up: layouts.maximize };

// Runs `action` with the window whose title bar is at this point, if any.
function onTitleBar({ x, y }, action) {
  const window = sunmao.window.at(x, y);
  if (window?.titleBar) action(window);
}

function raiseAndArrange(window, layout) {
  arrange(window, layout);
  sunmao.window.focus(window); // it may be behind others
}

// Shows what lifting the fingers now would do; no direction means nothing.
function preview(event) {
  const window = event.direction && sunmao.window.at(event.x, event.y);
  if (!window?.titleBar) {
    sunmao.window.preview(null);
  } else if (event.direction === "down") {
    sunmao.window.preview(window.frame, { symbol: "arrow.down.right.and.arrow.up.left" });
  } else {
    sunmao.window.preview(frameFor(window, swipes[event.direction]), { from: window.frame });
  }
}

let subscriptions = [];

function watchGestures() {
  subscriptions.forEach((unsubscribe) => unsubscribe());
  subscriptions = [];
  if (!sunmao.settings.get("swipe")) return;

  const minDistance = sunmao.settings.get("swipeDistance");
  subscriptions = [
    sunmao.gesture.onSwipe({ fingers: 2, minDistance, onUpdate: preview }, (event) =>
      onTitleBar(event, (window) => {
        if (event.direction === "down") sunmao.window.minimize(window);
        else raiseAndArrange(window, swipes[event.direction]);
      })
    ),
    sunmao.gesture.onTap({ fingers: 2, count: 2 }, (event) =>
      onTitleBar(event, (window) => raiseAndArrange(window, layouts.center))
    ),
  ];
}

watchGestures();
sunmao.settings.onChange("swipe", watchGestures);
sunmao.settings.onChange("swipeDistance", watchGestures);

for (const [key, layout] of Object.entries(layouts)) {
  sunmao.settings.bindHotkey(key, () => {
    const window = sunmao.window.focused();
    if (window) arrange(window, layout);
  });
}
