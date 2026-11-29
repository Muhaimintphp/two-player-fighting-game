// Ember Clash — keyboard and mouse state, kept in one place so the
// game logic never touches DOM events directly. Keys are tracked by
// their physical `code` (KeyA, ArrowLeft, ...), which stays the same
// across keyboard layouts. `pressed` fires once per physical press,
// `down` stays true while the key is held.

export class Input {
  constructor(canvas) {
    this.downKeys = new Set();
    this.pressedKeys = new Set();
    this.clicks = [];
    this.canvas = canvas;

    window.addEventListener('keydown', (e) => {
      // The game owns the arrow keys and space while it has focus;
      // without this the page would scroll under the fight.
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat) this.pressedKeys.add(e.code);
      this.downKeys.add(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.downKeys.delete(e.code);
    });
    window.addEventListener('blur', () => {
      this.downKeys.clear();
    });
    canvas.addEventListener('mousedown', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.clicks.push({
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height),
      });
    });
  }

  down(code) {
    return this.downKeys.has(code);
  }

  pressed(code) {
    return this.pressedKeys.has(code);
  }

  // A click inside a rectangle given in canvas pixels, if any.
  clickedRect(x, y, w, h) {
    for (let i = 0; i < this.clicks.length; i++) {
      const c = this.clicks[i];
      if (c.x >= x && c.x <= x + w && c.y >= y && c.y <= y + h) {
        this.clicks.splice(i, 1);
        return true;
      }
    }
    return false;
  }

  // A click anywhere at all (used to dismiss the title screen).
  anyClick() {
    if (this.clicks.length > 0) {
      this.clicks.length = 0;
      return true;
    }
    return false;
  }

  // Called once per frame, after the game has read the input.
  endFrame() {
    this.pressedKeys.clear();
    this.clicks.length = 0;
  }
}
