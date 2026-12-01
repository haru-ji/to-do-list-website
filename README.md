# To-Do List Website

A cutesy, pastel productivity page for managing daily tasks. No build step, no frameworks — just open `index.html` in a browser.

**Live site:** https://haru-ji.github.io/to-do-list-website/

## Features

- **Add tasks** — type in the box and press Enter or click “add task”.
- **Edit tasks** — click the pencil on a task, change the text, then press Enter (Escape cancels).
- **Delete tasks** — click the trash icon on a task.
- **Mark as completed** — click the little heart next to a task.
- **Filters** — view All, To do, or Done tasks, with live counts.
- **Progress bar** — a candy-striped bar shows how much of the list is finished.
- **Clear completed** — remove every finished task at once.
- **Local storage** — tasks are saved automatically in the browser and restored on reload.
- **Soft pastel design** — strawberry-pink palette, washi tape, a smiling star mascot, and rounded Fredoka + Caveat type.
- **Light and dark themes** — follows your operating system preference.
- **Keyboard and screen-reader friendly** — labelled controls, visible focus states, and `aria-live` status updates.

Fonts load from Google Fonts; the page still works offline with the system font fallbacks.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and the task template |
| `styles.css` | Theme tokens, layout, and component styles |
| `app.js` | Task state, rendering, events, and local storage |

## Run it

Double-click `index.html`, or serve the folder locally:

```powershell
# from this folder
python -m http.server 8000
# then visit http://localhost:8000
```

Tasks are stored under the `to-do-list.tasks.v1` key in `localStorage`.
