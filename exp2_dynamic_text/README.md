# Practical 2 – Live Profile Card

**Aim:** To build a responsive web interface that dynamically updates text based on user input using JavaScript.

Kashyap Agravat (92400193036) · Intelligent Web Designing (01AL0501) · Marwadi University

## Features

- Three inputs (name, role, message) update the preview card's **heading**, **label** and **paragraph** on every keystroke (`input` event, `textContent`).
- Initials avatar, live character / word statistics and a "fields valid" count are computed from the input.
- **Validation with instant feedback:** required fields, minimum and maximum length, and invalid characters
  (digits or symbols in the name; `< > { }` in the message). Inline error messages, red/green field borders,
  `aria-invalid`, and a character counter that turns amber near the limit and red when over it.
- **Save card** (`submit` with `preventDefault`) validates everything, focuses the first invalid field, or marks the card as saved with a timestamp.
- **Reset** returns the card to its placeholder text. **Fill sample** loads example text.
- Card accent picker (radio buttons) and a dark/light theme toggle stored in `localStorage`.
- Accessible: every input has a `<label>`, help and error text are linked with `aria-describedby`, and status
  messages use `aria-live` regions.
- A small **DOM event log** shows which events (`input`, `change`, `submit`, `reset`, `click`) fired.
- Responsive: two columns on desktop, one column below 900 px; tested at 1280, 768 and 390 px.

Vanilla HTML, CSS and JavaScript – no libraries.

## Files

```
index.html      markup: form, preview card, statistics, event log
css/style.css   design tokens, layout, validation states, responsive rules
js/main.js      DOM selection, validation rules, rendering, event listeners
```

## Run

Open `index.html` in a browser, or run `python3 -m http.server` in the parent folder.
