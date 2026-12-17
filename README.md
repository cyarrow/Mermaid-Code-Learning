# Mermaid-Code-Learning

An interactive interface for learning Mermaid diagram syntax. It runs in the browser with no installation (Mermaid 11.17.2 loads from the jsDelivr CDN).

## How to use

Open `index.html` directly, or start a local server:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Features

| Page | Content |
| --- | --- |
| **Lessons** | 17 step-by-step lessons, from text wrapping and special characters (`<br>`, Markdown strings, entity codes), flowcharts and sequence diagrams to class, state, ER, Gantt, pie, mind map, Git graph, Kanban, architecture and radar diagrams, plus theme settings. Each lesson has an explanation, a syntax summary, editable examples with a live preview, and practice tasks. Progress is saved automatically. |
| **Syntax reference** | 76 syntax cards, searchable and filterable by category. Each card has a minimal example and a live render; you can copy it or send it to the playground. |
| **Playground** | Full editor with live preview, an insert bar for line breaks and special characters (`<br>`, Markdown strings, `#quot;`, `%%{wrap}%%`), templates, 5 built-in themes, zoom, copy code / Markdown, and an **image export** dialog (PNG at 1–4×, SVG; white, dark or transparent background). |
| **Diagram builder** | Build diagrams by direct manipulation and get the matching code:<br>• **Flowchart**: drag-and-drop canvas. Double-click to add a node, drag the red dot to connect nodes, pick shapes, colors and line styles, with auto-layout and undo<br>• **Sequence diagram**: participants, messages, notes, loop/alt/opt/par blocks<br>• **Pie chart**: slice data with custom colors<br>• **Gantt chart**: tasks, statuses, dependencies (after)<br>• **Mind map**: tree editing<br>Press Enter in a builder text field to insert `<br>` for a line break.<br>The generated code is **editable**: typing in it switches to manual mode, the preview follows your code, and "back to visual editing" discards the manual changes. The preview has the same image export. |

## File structure

```
index.html        main page
css/style.css     styles (light/dark modes, mobile layout)
js/render.js      Mermaid rendering wrapper
js/lessons.js     lesson content
js/cheatsheet.js  syntax reference cards
js/app.js         navigation, lessons, reference, playground
js/builder.js     diagram builders
```

## References

- [Mermaid official docs](https://mermaid.js.org/intro/)
- [Mermaid Live Editor](https://mermaid.live)
- [Mermaid flowchart syntax guide (Miro)](https://miro.com/mermaid-diagram/flowchart/)
- [Mermaid Cheat Sheet (jojozhuang)](https://jojozhuang.github.io/tutorial/mermaid-cheat-sheet)
- [freeCodeCamp: Use Mermaid to create flowcharts](https://www.freecodecamp.org/news/use-mermaid-javascript-library-to-create-flowcharts/)
