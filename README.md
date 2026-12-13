# Algorithm Visualizer

An interactive, video-editor-inspired algorithm and data structure visualizer built with React, strict TypeScript, Vite, Motion, and Vitest. Designed around a shared timeline player, pure step-generator modules, and stable element IDs so array swaps, linked-list mutations, tree rotations, hash chains, and graph traversals animate smoothly without backend dependencies.

## Live Demo

- **Live App**: [algorithm-visualizer-ten-gold.vercel.app](https://algorithm-visualizer-ten-gold.vercel.app/)
- **Repository**: [github.com/sonalreji7/algorithm-visualizer](https://github.com/sonalreji7/algorithm-visualizer)

## Screenshots

### Quiz Mode, Circular Nodes & Canvas Zoom
![Quiz Mode with Circular Doubly Linked List Nodes and Zoom Controls](./docs/screenshots/quiz-circular-nodes.png)

### Studio Workspace (Sorting & Pseudocode Inspector)
![Studio Bubble Sort Visualization](./docs/screenshots/studio-bubble-sort.png)

### Linear Data Structures (Doubly Linked List)
![Doubly Linked List Operations](./docs/screenshots/linear-doubly-list.png)

### Trees & Hashing (Separate-Chaining Hash Table)
![Hash Table Separate Chaining](./docs/screenshots/hash-table.png)

### Compare Page (Sorting Benchmarks)
![Sorting Benchmark Charts and Results Table](./docs/screenshots/compare-benchmark.png)

## Features

- **Video-Editor Studio Layout (`/algo/:id`)**:
  - **Left Rail**: Searchable catalog of 31 algorithms grouped across Sorting, Searching, Linear Structures, Trees & Hashing, and Graphs (collapsible drawer on smaller screens).
  - **Center Stage**: Validated custom input controls, random data generator, one-click operation pills (`Push`, `Pop`, `Enqueue`, `Insert`, `Delete`, `Search`, `Union`, `Find`, traversals), custom graph edge/weight/start-node parser (supporting negative weights in Bellman-Ford), interactive A\* obstacle grid, draggable graph nodes, live comparison/write counters, canvas zoom (`50%–200%`) + drag-to-pan, `Replay` + step nudges + speed selector (`0.25x–4x`), shareable input links (`?input=...`), and animated stage renderers (`ArrayStage`, `LinearStage` with circular nodes for linked lists & queues, `TreeStage`, `HashTableStage`, `GraphStage`, `GridStage`).
  - **Right Panel**: Synchronized pseudocode viewer highlighting the active step line, plus Best / Average / Worst time and Space complexity breakdown.
  - **Action-Integrated Playback**: Running any operation (`Apply`, `Search`, `Push`, `Insert`, `Delete`, `Random`, etc.) automatically plays the step-by-step animation, with an explicit `Replay` control and `<` / `>` step inspection buttons.
- **Sorting Comparison Benchmark (`/compare`)**:
  - **Metric Bars**: Off-main-thread Web Worker benchmarks across any selection of the 8 sorting algorithms (`Random`, `Sorted`, `Reversed`, sizes `5–3000` or presets `25–1000`), sortable results table, and CSV export.
  - **Scaling Curves**: Multi-size growth polyline chart (`n = 20..400`) visualizing Comparisons and Runtime curves side-by-side.
  - **Live Duel**: Side-by-side animated race running any two sorting algorithms simultaneously on identical inputs.
- **Interactive Quiz Mode (`/quiz`)**:
  - **"Predict the Next Step"** checkpoints with scope filtering (`Current`, `Sorting`, `Trees & Hash`, `Graphs`, `All Mixed`), optional pseudocode line `Hint` toggle, and persistent `Best Streak` tracking via `localStorage`.
- **Accessibility & Motion**:
  - Keyboard shortcuts (`Space` replay, `Left`/`Right` step, `Home`/`End` jump, `R` random input, `?` shortcuts dialog), visible focus rings, ARIA live step captions, responsive mobile layout, and `<MotionConfig reducedMotion="user">` support.

## Complexity Reference

| Category | Algorithm | Best Time | Average Time | Worst Time | Space |
| --- | --- | --- | --- | --- | --- |
| Sorting | Bubble Sort | `O(n)` | `O(n²)` | `O(n²)` | `O(1)` |
| Sorting | Selection Sort | `O(n²)` | `O(n²)` | `O(n²)` | `O(1)` |
| Sorting | Merge Sort | `O(n log n)` | `O(n log n)` | `O(n log n)` | `O(n)` |
| Sorting | Quick Sort | `O(n log n)` | `O(n log n)` | `O(n²)` | `O(log n)` |
| Sorting | Insertion Sort | `O(n)` | `O(n²)` | `O(n²)` | `O(1)` |
| Sorting | Heap Sort | `O(n log n)` | `O(n log n)` | `O(n log n)` | `O(1)` |
| Sorting | Counting Sort | `O(n + k)` | `O(n + k)` | `O(n + k)` | `O(n + k)` |
| Sorting | Radix Sort | `O(d · (n + k))` | `O(d · (n + k))` | `O(d · (n + k))` | `O(n + k)` |
| Searching | Linear Search | `O(1)` | `O(n)` | `O(n)` | `O(1)` |
| Searching | Binary Search | `O(1)` | `O(log n)` | `O(log n)` | `O(1)` |
| Searching | Jump Search | `O(1)` | `O(√n)` | `O(√n)` | `O(1)` |
| Linear | Stack (LIFO) | `O(1)` | `O(1)` | `O(1)` | `O(n)` |
| Linear | Queue (FIFO) | `O(1)` | `O(1)` | `O(1)` | `O(n)` |
| Linear | Circular Queue | `O(1)` | `O(1)` | `O(1)` | `O(k)` |
| Linear | Singly Linked List | `O(1)` | `O(n)` | `O(n)` | `O(n)` |
| Linear | Doubly Linked List | `O(1)` | `O(n)` | `O(n)` | `O(n)` |
| Trees & Hashing | Binary Search Tree | `O(log n)` | `O(log n)` | `O(n)` | `O(n)` |
| Trees & Hashing | AVL Tree | `O(log n)` | `O(log n)` | `O(log n)` | `O(n)` |
| Trees & Hashing | Min-Heap | `O(1)` | `O(log n)` | `O(log n)` | `O(n)` |
| Trees & Hashing | Trie (Prefix Tree) | `O(m)` | `O(m)` | `O(m)` | `O(ALPHABET · N)` |
| Trees & Hashing | Hash Table (Chaining) | `O(1)` | `O(1)` | `O(n)` | `O(n)` |
| Trees & Hashing | Hash Table (Linear Probing) | `O(1)` | `O(1 / (1 - α))` | `O(n)` | `O(n)` |
| Trees & Hashing | Union-Find (Disjoint Set) | `O(1)` | `O(α(n))` | `O(α(n))` | `O(n)` |
| Graphs | Breadth-First Search | `O(V + E)` | `O(V + E)` | `O(V + E)` | `O(V)` |
| Graphs | Depth-First Search | `O(V + E)` | `O(V + E)` | `O(V + E)` | `O(V)` |
| Graphs | Dijkstra's Shortest Path | `O((V + E) log V)` | `O((V + E) log V)` | `O((V + E) log V)` | `O(V)` |
| Graphs | Bellman-Ford Shortest Path | `O(E)` | `O(V · E)` | `O(V · E)` | `O(V)` |
| Graphs | Prim's MST | `O(E log V)` | `O(E log V)` | `O(E log V)` | `O(V)` |
| Graphs | Kruskal's MST | `O(E log E)` | `O(E log E)` | `O(E log E)` | `O(V)` |
| Graphs | Topological Sort | `O(V + E)` | `O(V + E)` | `O(V + E)` | `O(V)` |
| Graphs | A\* Grid Pathfinding | `O(E)` | `O(E log V)` | `O(b^d)` | `O(V)` |

## Architecture

1. **Core Contract (`src/core/types.ts`)**:
   Every algorithm exports an `AlgorithmModule` whose `generate(input)` function is a pure computation returning `AlgorithmStep[]`. Each `AlgorithmStep` captures an immutable snapshot of `data` (`array`, `linear`, `tree`, `hash-table`, or `graph`), `highlights`, active `pseudocodeLine`, explanatory `message`, cumulative `comparisons` / `swaps` counts, and semantic `action`.
2. **Shared Player (`src/player/usePlayer.ts`)**:
   A single React hook drives action-triggered auto-playback and step inspection (`replay`, `stepForward`, `stepBack`, `seek`, `reset`, `jumpToEnd`, `setSpeed`) across any `AlgorithmStep[]` timeline without algorithm-specific logic.
3. **Stage Renderer (`src/components/StageCanvas.tsx`)**:
   Dispatches on `step.data.kind` to render `ArrayStage`, `LinearStage`, `TreeStage`, `HashTableStage`, or `GraphStage` with stable Motion `key` IDs for smooth physical transitions.
4. **Central Registry (`src/algorithms/registry.ts`)**:
   Lists all registered `AlgorithmModule` entries in `ALGORITHMS`, automatically populating the Left Rail, Studio router (`/algo/:id`), and Quiz Mode checkpoints.

## How to Add an Algorithm

Adding a new algorithm requires no changes to the player (`src/player/usePlayer.ts`):

1. **Create a module file** under `src/algorithms/<category>/<yourAlgo>.ts` that implements `AlgorithmModule` from `src/core/types.ts` (using one of the existing `DataState` variants: `'array'`, `'linear'`, `'tree'`, `'hash-table'`, or `'graph'`).
2. **Assign stable element IDs** (for example via `createArrayItems`) so swapped bars or moving nodes retain their identity across steps.
3. **Register it** by importing and appending your module to `ALGORITHMS` in `src/algorithms/registry.ts`.
4. **Add unit tests** covering empty, single-element, duplicate, and typical inputs in Vitest (`src/**/*.test.ts`).

## Local Setup

```bash
git clone https://github.com/sonalreji7/algorithm-visualizer.git
cd algorithm-visualizer
npm install
npm run dev
```

## Scripts & Tests

- `npm run dev` — Start local Vite development server
- `npm run typecheck` — Run strict TypeScript checking (`tsc --noEmit`)
- `npm test` — Run all Vitest unit tests (`vitest run`)
- `npm run build` — Run TypeScript check and production Vite bundle (`tsc --noEmit && vite build`)

All 10 Vitest suites (65 tests) run automatically in GitHub Actions (`.github/workflows/ci.yml`) on every push and pull request to `main`, covering input validation, sorting (empty/single/duplicate/reversed/random), searching, linear structures, trees & hashing, graphs (including negative weights, cycles, DAG layouts, and A\* grid obstacles), sorting benchmarks/scaling/CSV, quiz checkpoint generation, and JSDOM UI components.

## License

MIT — see [LICENSE](./LICENSE).
