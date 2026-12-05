/* Product catalog for Sylvan the Pellar.
 *
 * Edit this file to add, remove, or change listings. Each product needs:
 *   id          Unique string (also sent to PayPal as item_number)
 *   name        Display name and PayPal item_name
 *   category    One of: "potions", "mixes", "trinkets"
 *   price       Number, USD (for example 18 or 18.5)
 *   description Short text shown on the card
 *   image       Path to an image, relative to the site root
 *   inStock     true or false (false disables Add to cart and shows “Sold out”)
 *   sample      Optional. true shows a “Sample” badge — remove this for real goods
 */

window.PRODUCTS = [
  {
    id: "sample-potion",
    name: "Sample Potion",
    category: "potions",
    price: 18,
    description:
      "Sample listing — replace with a real product. A placeholder bottle to show how a potion will appear in the shop.",
    image: "images/products/sample-potion.svg",
    inStock: true,
    sample: true,
  },
  {
    id: "sample-potion-2",
    name: "Sample Potion II",
    category: "potions",
    price: 24,
    description:
      "Sample listing — replace with a real product. A second placeholder potion for this category.",
    image: "images/products/sample-potion-2.svg",
    inStock: true,
    sample: true,
  },
  {
    id: "sample-mix",
    name: "Sample Mix",
    category: "mixes",
    price: 16,
    description:
      "Sample listing — replace with a real product. A placeholder pouch to show how a mix will appear in the shop.",
    image: "images/products/sample-mix.svg",
    inStock: true,
    sample: true,
  },
  {
    id: "sample-mix-2",
    name: "Sample Mix II",
    category: "mixes",
    price: 22,
    description:
      "Sample listing — replace with a real product. A second placeholder mix for this category.",
    image: "images/products/sample-mix-2.svg",
    inStock: true,
    sample: true,
  },
  {
    id: "sample-trinket",
    name: "Sample Trinket",
    category: "trinkets",
    price: 28,
    description:
      "Sample listing — replace with a real product. A placeholder charm to show how a trinket will appear in the shop.",
    image: "images/products/sample-trinket.svg",
    inStock: true,
    sample: true,
  },
  {
    id: "sample-trinket-2",
    name: "Sample Trinket II",
    category: "trinkets",
    price: 14,
    description:
      "Sample listing — replace with a real product. A second placeholder trinket for this category.",
    image: "images/products/sample-trinket-2.svg",
    inStock: true,
    sample: true,
  },
];
