# Cartify — Product Image Sources & Licensing Record

All product and homepage images are demonstration streetwear photographs stored locally under `frontend/public/assets/products/` at **₹0 additional cost**.
Each individual image page on Unsplash was verified to display **Free Photo on Unsplash** and **Unsplash License** (none are Unsplash+ / paid-only).

## 1. Product Image Attribution Table (12 Products)

| Product | Local filename | Original image page | Photographer | Source | License | Free-to-use verified |
|---|---|---|---|---|---|---|
| Washed Heritage Tee | `frontend/public/assets/products/tshirts/vintage-fade-tee.jpg` | https://unsplash.com/photos/black-crew-neck-t-shirt-Cs4GVbMqKGY | Ryan Hoffman (`@ryanhoffman007`) | Unsplash | [Unsplash License](https://unsplash.com/license) | Verified on individual page (`Free Photo on Unsplash`, Unsplash License) |
| Abstract Motion Tee | `frontend/public/assets/products/tshirts/brush-stroke-tee.jpg` | https://unsplash.com/photos/man-in-black-graphic-t-shirt-ebltV884H34 | Ernest Flowers (`@ernestflowerss`) | Unsplash | [Unsplash License](https://unsplash.com/license) | Verified on individual page (`Free Photo on Unsplash`, Unsplash License) |
| Outline Essential Tee | `frontend/public/assets/products/tshirts/minimal-line-tee.jpg` | https://unsplash.com/photos/white-crew-neck-t-shirt-acn5ERAeSb4 | Haryo Setyadi | Unsplash | [Unsplash License](https://unsplash.com/license) | Verified on individual page (`Free Photo on Unsplash`, Unsplash License) |
| Contrast Panel Tee | `frontend/public/assets/products/tshirts/color-block-tee.jpg` | https://unsplash.com/photos/black-crew-neck-t-shirt-6Nub980bI3I | Ryan Hoffman (`@ryanhoffman007`) | Unsplash | [Unsplash License](https://unsplash.com/license) | Verified on individual page (`Free Photo on Unsplash`, Unsplash License) |
| Studio Oversized Hoodie | `frontend/public/assets/products/hoodies/oversized-hoodie.jpg` | https://unsplash.com/photos/man-wearing-grey-pullover-hoodie-a_KC8ocB650 | Jannes Jacobs | Unsplash | [Unsplash License](https://unsplash.com/license) | Verified on individual page (`Free Photo on Unsplash`, Unsplash License) |
| Everyday Zip Hoodie | `frontend/public/assets/products/hoodies/zip-up-hoodie.jpg` | https://unsplash.com/photos/a-black-hoodie-hanging-on-a-rack-next-to-a-refrigerator-kHrjpILOLm0 | Erik Mclean | Unsplash | [Unsplash License](https://unsplash.com/license) | Verified on individual page (`Free Photo on Unsplash`, Unsplash License) |
| Cloudwash Hoodie | `frontend/public/assets/products/hoodies/tie-dye-hoodie.jpg` | https://unsplash.com/photos/a-row-of-colored-sweatshirts-hanging-on-a-rack-RYHvzYdeoCI | Kajetan Sumila (`@kajtek`) | Unsplash | [Unsplash License](https://unsplash.com/license) | Verified on individual page (`Free Photo on Unsplash`, Unsplash License) |
| Afterhours Graphic Hoodie | `frontend/public/assets/products/hoodies/graphic-hoodie.jpg` | https://unsplash.com/photos/white-hoodie-and-distressed-jeans-kJXGTOY1wLQ | Mediamodifier (`@mediamodifier`) | Unsplash | [Unsplash License](https://unsplash.com/license) | Verified on individual page (`Free Photo on Unsplash`, Unsplash License) |
| Core Street Cap | `frontend/public/assets/products/hats/classic-snapback.jpg` | https://unsplash.com/photos/baseball-caps-on-retail-display-rack-eYqlTbq380o | Danny Greenberg (`@by_danny_g`) | Unsplash | [Unsplash License](https://unsplash.com/license) | Verified on individual page (`Free Photo on Unsplash`, Unsplash License) |
| Heartline Embroidered Cap | `frontend/public/assets/products/hats/embroidered-cap.jpg` | https://unsplash.com/photos/a-white-baseball-cap-with-a-red-heart-Yi8w9fJmbUo | Katja Ano | Unsplash | [Unsplash License](https://unsplash.com/license) | Verified on individual page (`Free Photo on Unsplash`, Unsplash License) |
| Utility Bucket Hat | `frontend/public/assets/products/hats/bucket-hat.jpg` | https://unsplash.com/photos/a-man-wearing-a-hat-sitting-on-a-chair-hPgPdPYlU4E | Marc Yusufu | Unsplash | [Unsplash License](https://unsplash.com/license) | Verified on individual page (`Free Photo on Unsplash`, Unsplash License) |
| Relaxed Curve Cap | `frontend/public/assets/products/hats/dad-hat.jpg` | https://unsplash.com/photos/white-baseball-cap-on-white-surface-t8HiP3e5abg | Mediamodifier | Unsplash | [Unsplash License](https://unsplash.com/license) | Verified on individual page (`Free Photo on Unsplash`, Unsplash License) |

## 2. Homepage Lifestyle / Editorial / Category References (`frontend/src/pages/Home.jsx`)

The homepage (`Home.jsx`) references local Cartify assets from the table above (no external hotlinking):

| Homepage Slot | Local Path | Source Photo |
|---|---|---|
| Hero (`HERO_IMAGE`) | `/assets/products/hoodies/graphic-hoodie.jpg` | Mediamodifier (`kJXGTOY1wLQ`, Unsplash License) |
| Editorial (`EDITORIAL_IMAGE`) | `/assets/products/hoodies/zip-up-hoodie.jpg` | Erik Mclean (`kHrjpILOLm0`, Unsplash License) |
| Category: All | `/assets/products/hoodies/tie-dye-hoodie.jpg` | Kajetan Sumila (`RYHvzYdeoCI`, Unsplash License) |
| Category: T-Shirts | `/assets/products/tshirts/brush-stroke-tee.jpg` | Ernest Flowers (`ebltV884H34`, Unsplash License) |
| Category: Hoodies | `/assets/products/hoodies/graphic-hoodie.jpg` | Mediamodifier (`kJXGTOY1wLQ`, Unsplash License) |
| Category: Hats | `/assets/products/hats/embroidered-cap.jpg` | Katja Ano (`Yi8w9fJmbUo`, Unsplash License) |
