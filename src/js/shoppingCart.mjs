import { getLocalStorage, renderListWithTemplate } from "./utils.mjs";

function cartItemTemplate(item) {
  return `<li class="cart-card divider">
  <a href="#" class="cart-card__image">
    <img
      src="${item.Images.PrimaryMedium}"
      alt="${item.Name}"
    />
  </a>
  <a href="#">
    <h2 class="card__name">${item.Name}</h2>
  </a>
  <p class="cart-card__color">${item.Colors[0].ColorName}</p>
  <p class="cart-card__quantity">qty: 1</p>
  <p class="cart-card__price">$${item.FinalPrice}</p>
</li>`;
}

export default class ShoppingCart {
  constructor(key, listElement) {
    // the localStorage key to read the cart items from
    this.key = key;
    // the element in which to render the cart list
    this.listElement = listElement;
  }

  init() {
    // localStorage is synchronous, so no need for async/await here,
    // but we keep the same init() pattern used by ProductList for consistency.
    const cartItems = getLocalStorage(this.key) || [];
    this.renderList(cartItems);
    this.renderTotal(cartItems);
  }

  renderList(list) {
    renderListWithTemplate(cartItemTemplate, this.listElement, list, "afterbegin", true);
  }

  renderTotal(list) {
    const totalElement = document.querySelector("#cart-total");
    if (!totalElement) return;
    const total = list.reduce((sum, item) => sum + item.FinalPrice, 0);
    totalElement.innerText = list.length ? `$${total.toFixed(2)}` : "$0.00";
  }
}
