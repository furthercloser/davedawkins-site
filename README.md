# davedawkins.me

A one-page site. No build step and nothing to install: it is four plain files.

| File | What it is |
|---|---|
| `content.js` | Every word, link, partner, image, found object, and colour combo. **Edit this one.** |
| `index.html` | The page skeleton. |
| `styles.css` | Type and layout. |
| `site.js` | The drag-around board, hover highlights, colour shifts, and easter eggs. |
| `images/` | Put images here. |

## Preview

Double-click `index.html` to open it in a browser.

## Common edits

Ask an AI assistant with this folder open, in plain words. For example:

- "In content.js, change the statement to ..."
- "Add the file images/rithm-cover.jpg as the first Rithm image."
- "Use images/desk-cat.png for the desk cat and make it a bit bigger."
- "Move the Japan photo 200px to the right."
- "Add a new partner called X after EarnIn with three placeholder images."
- "Add a colour combo called Fury: dark maroon background, coral text."
- "Make the EarnIn corner of the board use the forest combo."
- "Add this quote from a partner under Discern: ..."
- "Lock the EarnIn images with the note Not publicly launched yet. (Adds a padlock; they dodge the mouse.)"

To add an image by hand: save it into `images/`, then in `content.js` set that item's
`src` to `"images/your-file.jpg"`. The notes at the top of `content.js` explain `x`, `y`,
`w`, `ratio`, and `tilt`. Cutouts should be PNGs with a transparent background.

## How it behaves

- **Desktop:** a board you can drag or scroll in any direction.   second sentence travels to its images.
- **Phone:** an ordinary scrolling page with the two sentences, then the images.
- **Statement words:** the underlined role words light up the partners tagged with that
  role. Click one to keep it on.
- **Colour:** the page opens in the `homeTheme` combo. Travelling to a partner's corner of
  the board shifts to that partner's combo, and coming back to the centre shifts back.
  The dots in the bottom-left corner pick a combo by hand.
