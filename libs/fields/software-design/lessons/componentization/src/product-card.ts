/** Small components: each does one job and gets what it needs as props. */
export type Product = { name: string; price: number; inStock: boolean };

export function PriceTag(props: { amount: number }): string {
  return `<span class="price">$${props.amount.toFixed(2)}</span>`;
}

export function BuyButton(props: { disabled: boolean; label: string }): string {
  return `<button${props.disabled ? " disabled" : ""}>${props.label}</button>`;
}

export function ProductCard(props: { product: Product }): string {
  const { name, price, inStock } = props.product;
  return `<li>${name} ${PriceTag({ amount: price })} ${BuyButton({ disabled: !inStock, label: "Buy" })}</li>`;
}

export function ProductList(props: { products: Product[] }): string {
  return `<ul>${props.products.map((product) => ProductCard({ product })).join("")}</ul>`;
}
