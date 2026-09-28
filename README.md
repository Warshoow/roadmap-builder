# roadmap-builder

A small visual roadmap editor I needed at some point. Add cards, link them with
arrows, lay them out, export the result.

- Cards with a title, a description and one of eight colors
- Arrows between cards, each one deletable
- Free placement, or automatic layout left to right or top to bottom (dagre)
- Export to plain text, Markdown or JSON; import a JSON export back

Nothing is saved in the browser: export to JSON to keep a roadmap.
The interface is in French.

## Run

```bash
npm install
npm run dev
```

## Stack

React 19, Vite, [React Flow](https://reactflow.dev) (`@xyflow/react`), dagre, Tailwind CSS 4.
