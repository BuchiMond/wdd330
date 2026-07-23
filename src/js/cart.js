import { loadHeaderFooter, qs } from "./utils.mjs";
import ShoppingCart from "./ShoppingCart.mjs";

loadHeaderFooter();

const listElement = qs(".product-list");
const myCart = new ShoppingCart("so-cart", listElement);
myCart.init();