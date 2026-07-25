import { getLocalStorage, setLocalStorage, alertMessage } from "./utils.mjs";
import ExternalServices from "./ExternalServices.mjs";

const services = new ExternalServices();

function packageItems(items) {
    return items.map((item) => ({
        id: item.Id,
        name: item.Name,
        price: item.FinalPrice,
        quantity: 1,
    }));
}

// convert a submitted form's fields into a plain object
function formDataToJSON(formElement) {
    const formData = new FormData(formElement);
    const convertedJSON = {};
    formData.forEach(function (value, key) {
        convertedJSON[key] = value;
    });
    return convertedJSON;
}

// turn whatever the server sent back in the error body into a readable string
function formatErrorMessage(error) {
    const details = error && error.message;
    if (!details) {
        return "Something went wrong with your order. Please try again.";
    }
    if (typeof details === "string") {
        return details;
    }
    // the server often nests the field errors as { message: { field: [msgs] } }
    const fieldErrors = details.message || details;
    if (typeof fieldErrors === "string") {
        return fieldErrors;
    }
    try {
        return Object.values(fieldErrors).flat().join(" ");
    } catch {
        return "Something went wrong with your order. Please try again.";
    }
}

export default class CheckoutProcess {
    constructor(key, outputSelector) {
        this.key = key;
        this.outputSelector = outputSelector;
        this.list = [];
        this.itemTotal = 0;
        this.shipping = 0;
        this.tax = 0;
        this.orderTotal = 0;
    }

    init() {
        this.list = getLocalStorage(this.key) || [];
        this.calculateItemSummary();

        // tax, shipping, and the order total are only calculated once the
        // customer has entered a zip code, since in a real app the destination
        // address would determine those values.
        document.querySelector("#zip").addEventListener("blur", this.calculateOrderTotal.bind(this));
    }

    calculateItemSummary() {
        const summaryElement = document.querySelector(`${this.outputSelector} #cartTotal`);
        const itemNumElement = document.querySelector(`${this.outputSelector} #num-items`);

        this.itemTotal = this.list.reduce((sum, item) => sum + item.FinalPrice, 0);

        itemNumElement.innerText = this.list.length;
        summaryElement.innerText = `$${this.itemTotal.toFixed(2)}`;
    }

    calculateOrderTotal() {
        // flat $10 shipping for the first item, $2 for each additional item
        this.shipping = this.list.length > 0 ? 10 + (this.list.length - 1) * 2 : 0;
        this.tax = this.itemTotal * 0.06;
        this.orderTotal = this.itemTotal + this.tax + this.shipping;

        this.displayOrderTotals();
    }

    displayOrderTotals() {
        document.querySelector(`${this.outputSelector} #shipping`).innerText = `$${this.shipping.toFixed(2)}`;
        document.querySelector(`${this.outputSelector} #tax`).innerText = `$${this.tax.toFixed(2)}`;
        document.querySelector(`${this.outputSelector} #orderTotal`).innerText = `$${this.orderTotal.toFixed(2)}`;
    }

    async checkout(form) {
        const order = formDataToJSON(form);
        order.orderDate = new Date().toISOString();
        order.items = packageItems(this.list);
        order.orderTotal = this.orderTotal.toFixed(2);
        order.tax = this.tax.toFixed(2);
        order.shipping = this.shipping;

        try {
            await services.checkout(order);
            // success: clear the cart and send the user to a confirmation page
            setLocalStorage(this.key, []);
            window.location.href = "/checkout/success.html";
        } catch (err) {
            alertMessage(formatErrorMessage(err));
        }
    }
}
