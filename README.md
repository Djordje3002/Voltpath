<h1 align="center">Voltpath</h1>

<p align="center">Change a refund by one dollar and watch the workflow take a different route.</p>

<p align="center"><a href="https://djordje3002.github.io/Voltpath/"><strong>Watch a run ↗</strong></a> &nbsp; · &nbsp; <a href="https://djordje3002.github.io/Voltpath/#pricing">Try the pricing calculator</a> &nbsp; · &nbsp; WebGL · Canvas 2D · SVG</p>

[![A $5,000 Stripe refund goes straight to the Postgres log. A $5,001 refund goes to finance in Slack.](./refund-flow.svg)](https://djordje3002.github.io/Voltpath/)

## Test the boundary

Choose **Watch a run** and enter **$5,000**. The refund goes straight to the log. Run it again with **$5,001** and approve or decline the request in the simulated finance channel.

## Motion and interaction

A ribbon of lime and blue light moves behind the interface as you scroll. The opening mark glides into the navigation and returns midway through the page as a panel with rippling outlines.

- Inspect the daily volume chart and choose a runtime region.
- Adjust the monthly run estimate to compare three plans. Start a simulation from any plan or choose another example in the footer.
- Pause the light field with the motion switch in the header or replay the opening from the footer.

## How it works

| File | Role |
| --- | --- |
| index.html | Semantic sections, workflow diagram and simulation dialog |
| light.js | Parametric WebGL light ribbons, additive glow, particle animation and a Canvas 2D fallback |
| app.js | Scroll choreography, branching scenarios, charts and plan selection |
| style.css | Responsive layout, glass surfaces, keyframes and motion preferences |
| mark.svg | Voltpath symbol and favicon |

The GPU renderer moves a fixed mesh of glowing strands at the browser’s animation cadence. Time-based easing keeps pointer motion and scroll response consistent across refresh rates. A pixel budget limits fill cost on high-density screens. The animation pauses in hidden tabs and respects reduced motion. The diagrams and controls use native HTML and SVG. No framework, build tools, network APIs or external assets are required.

## Local preview

Open index.html or run the following in the repository and visit [localhost](http://localhost:8080/).

~~~sh
python3 -m http.server 8080
~~~

GitHub Pages serves the root of the main branch.

## Scope

This is a front-end concept. Workflows, metrics, prices and latency values are illustrative. All interactions run in memory. No accounts are created, payments processed or messages sent.

[Open Voltpath ↗](https://djordje3002.github.io/Voltpath/) · [More interactive projects](https://github.com/Djordje3002#03--creative-development--3d)
