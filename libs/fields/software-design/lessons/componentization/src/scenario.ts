import { lineRange, createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";

/** Line numbers refer to product-card.ts, the file the lesson displays and runs. */
const LINES = {
  price: lineRange(4, 6),
  button: lineRange(8, 10),
  card: lineRange(12, 15),
  list: lineRange(17, 19),
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "page", label: "ProductPage", kind: "client", x: 12, y: 50, members: ["loops the products", "formats prices", "builds buttons"] },
      { id: "list", label: "ProductList", kind: "class", x: 38, y: 22, members: ["products"] },
      { id: "card", label: "ProductCard", kind: "class", x: 62, y: 50, members: ["product"] },
      { id: "price", label: "PriceTag", kind: "class", x: 88, y: 50, members: ["amount"] },
      { id: "button", label: "BuyButton", kind: "class", x: 88, y: 82, members: ["disabled", "label"] },
      { id: "cart", label: "CartRow", kind: "class", x: 62, y: 18, members: ["item"] },
    ],
    [
      { id: "page-list", from: "page", to: "list", kind: "uses" },
      { id: "list-card", from: "list", to: "card", kind: "uses" },
      { id: "card-price", from: "card", to: "price", kind: "uses" },
      { id: "card-button", from: "card", to: "button", kind: "uses" },
      { id: "cart-price", from: "cart", to: "price", kind: "uses" },
    ],
  );

  frame.hidden = ["list", "card", "price", "button", "cart"];
  frame.marks = { page: "focus" };
  rec.step(frame, "At first one big ProductPage does everything: it loops over the products, formats every price and builds every button.");

  frame.hidden = ["list", "card", "button", "cart"];
  frame.marks = { page: "change", price: "focus" };
  rec.step(frame, "Pull out the first small job: showing a price. PriceTag takes an amount and returns the markup. It knows nothing else.", LINES.price);

  frame.hidden = ["list", "card", "cart"];
  frame.marks = { page: "change", price: "settled", button: "focus" };
  rec.step(frame, "Do the same for the button. BuyButton only needs to know if it is disabled and what its label says.", LINES.button);

  frame.hidden = ["list", "cart"];
  frame.marks = { card: "focus", price: "settled", button: "settled", "card-price": "focus", "card-button": "focus" };
  frame.message = { edge: "card-price", label: "amount: 20" };
  rec.step(frame, "ProductCard puts the pieces together for one product. Data flows down as props: the card hands the price to PriceTag and a disabled flag to BuyButton.", LINES.card);

  frame.hidden = ["cart"];
  frame.marks = { list: "focus", card: "settled", "list-card": "focus" };
  frame.message = { edge: "list-card", label: "product" };
  rec.step(frame, "ProductList repeats the card for each product. It does not know how a card looks inside.", LINES.list);

  frame.hidden = [];
  frame.marks = { page: "settled", list: "settled", card: "settled", "page-list": "focus" };
  frame.message = { edge: "page-list", label: "products" };
  rec.step(frame, "ProductPage shrinks to one job: give the list its products. It no longer mentions prices or buttons at all.", LINES.list);

  frame.marks = { cart: "focus", price: "focus", "cart-price": "focus" };
  frame.message = { edge: "cart-price", label: "amount: 40" };
  rec.step(frame, "Now the cart needs a price too. CartRow reuses the same PriceTag instead of copying the formatting code.", LINES.price);

  frame.marks = { price: "change", card: "settled", cart: "settled" };
  frame.message = undefined;
  rec.step(frame, "Change how prices look, for example add a currency, in PriceTag. The product list and the cart both change, and nothing else is touched.", LINES.price);

  frame.marks = { page: "settled", list: "settled", card: "settled", cart: "settled", price: "accent", button: "accent" };
  rec.step(frame, "Componentization means one job per piece, data going down as props, and reuse by composing. Small parts are easy to read, reuse and change.", LINES.card);

  return rec.done();
}
