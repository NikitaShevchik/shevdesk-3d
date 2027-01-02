# Shev Desk 3D

3D preview of desk pads and coasters on a real desk, built with three.js. No build step, one HTML file.

Live: https://nikitashevchik.github.io/shevdesk-3d/

Made by [Shev Desk](https://shevdesk.com). Free to use under the MIT license: keep the copyright notice, and please link back to shevdesk.com.

## Open the viewer

```
https://nikitashevchik.github.io/shevdesk-3d/?kind=pad&w=80&h=40&color=dark
```

| Param | Values |
|---|---|
| `kind` | what to show, see below; default `pad` |
| `w`, `h` | pad size in cm (20–200 × 20–100), for kinds with a pad |
| `color` | `dark`, `light`, `pink`, `white` |
| `tex` | your own top texture, `https://…` image with CORS (replaces `color`) |
| `tag` | with `tex`: `none`, `print`, `leather`, `fabric` |
| `wood` | `maple` for `laptopstand` and `magsafe`, `bamboo` for `ipadstand`; walnut otherwise |
| `embed` | `1` — fullscreen mode with a close button for an iframe |
| `t` | title shown in embed mode |

| `kind` | Product |
|---|---|
| `pad` | desk pad |
| `coasters` | 4 felt coasters |
| `bundle` | pad + 4 felt coasters |
| `bamboo1` | one bamboo coaster |
| `bamboo` | pad + 2 bamboo coasters |
| `laptopstand` | laptop stand |
| `monitorstand` | monitor stand |
| `shelf` | desk shelf |
| `dock`, `dockblack` | vertical laptop dock, walnut or black |
| `ipadstand` | iPad stand |
| `wrist` | wrist rest |
| `magsafe` | MagSafe phone stand |

In embed mode the close button sends `postMessage({ sd3d: 'close' })` to the parent page.

## Button for a store (Tilda and others)

```html
<script src="https://cdn.jsdelivr.net/gh/NikitaShevchik/shevdesk-3d@main/sd3d-button.js"></script>
```

The script adds a "Посмотреть на столе в 3D" button to Tilda store product popups and opens the viewer in a modal. Size and color are read from the product title (`80×40`, `темный`, `светлый`, `розовый`, `белоснежный`).

Options, set before the script:

```html
<script>
  window.SD3D_URL = 'https://your-host/viewer/';
  window.SD3D_PARSE = function (title) {
    return { kind: 'pad', w: 90, h: 40, color: 'dark' };
  };
</script>
```

`SD3D_PARSE` returns `null` to hide the button for a product.

## Run locally

```
python3 -m http.server 8761
```

Then open http://localhost:8761/.

## Licenses

Code: MIT, see LICENSE. Product photos and the Shev Desk logo in `assets/` are not covered by it. 3D models are CC BY 4.0, see NOTICE.md.
