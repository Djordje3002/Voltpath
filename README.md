# Voltpath

[Open the live demo](https://djordje3002.github.io/Voltpath/) · [Try the pricing calculator](https://djordje3002.github.io/Voltpath/#pricing)

An interactive landing page for a fictional workflow automation tool. A ribbon of lime and blue light moves behind the interface as you scroll. The opening mark glides into the navigation and returns midway through the page as an expanding panel with rippling outlines.

## Try it

- Choose **Watch a run** to follow a sample refund. Try another amount to change the route. A refund of $5,000 goes straight to the log. A refund of $5,001 goes to finance.
- Approve or decline the example in the finance channel, inspect daily volume and select a runtime region.
- Adjust the monthly run estimate to compare three plans. Start a local simulation from any plan or choose another example in the footer.
- Use the motion switch in the header to pause the light field, or replay the opening from the footer.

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
