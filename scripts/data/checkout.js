import { cart, removeFromCart, setDeliveryOption, updateCartItem } from "./cart.js";
import { products, loadProducts } from "./products.js";
import { placeOrder } from "./orders.js";


function getOrderDate() {
    return new Date();
}

const dateOptions = {
    weekday: "long",
    month: "long",
    day: "numeric"
};


const shippingOptions = [
    {
        days: 7,
        label: "FREE Delivery",
        price: 0
    },
    {
        days: 5,
        label: "Standard Delivery-$4.99",
        price: 4.99
    },
    {
        days: 3,
        label: "Express Delivery-$9.99",
        price: 9.99
    }
];



function getDeliveryDateText(daysFromOrder) {

    const deliveryDate = getOrderDate();

    deliveryDate.setDate(
        deliveryDate.getDate() + daysFromOrder
    );

    return deliveryDate.toLocaleDateString(
        "en-US",
        dateOptions
    );

}



function getSelectedShippingOption(cartItem) {

    return shippingOptions.find(
        option =>
            option.label === cartItem.deliveryOption
    ) || shippingOptions[0];

}



function calculateItemsPrice() {

    return cart.reduce((total, cartItem) => {

        const product = products.find(
            item => String(item.id) === String(cartItem.productId)
        );


        if (!product) return total;


        return total +
            (Number(product.price) * cartItem.quantity);


    }, 0);

}

function calculateShipping() {
    return cart.reduce(
        (total, item) =>
            total + getSelectedShippingOption(item).price,
        0
    );
}

function calculateTax(amount) {
    return amount * 0.10;
}

function calculateOrderTotal(amount) {
    return amount + calculateTax(amount);
}



function updateOrderSummary() {
    const itemsPrice = calculateItemsPrice();
    const shipping = calculateShipping();
    const beforeTax = itemsPrice + shipping;
    const tax = calculateTax(beforeTax);
    const total = calculateOrderTotal(beforeTax);
    document.querySelector(".JS-checkout-count")
        .textContent =
        cart.reduce(
            (sum, item) => sum + item.quantity,
            0
        );
    document.querySelector(".JS-items-price")
        .textContent =
        `$${itemsPrice.toFixed(2)}`;
    document.querySelector(".JS-shipping")
        .textContent =
        `$${shipping.toFixed(2)}`;
    document.querySelector(".JS-total-before-tax")
        .textContent =
        `$${beforeTax.toFixed(2)}`;
    document.querySelector(".JS-estimated-tax")
        .textContent =
        `$${tax.toFixed(2)}`;
    document.querySelector(".JS-order-total")
        .textContent =
        `$${total.toFixed(2)}`;

}

function renderCart() {
    const container =
        document.querySelector(".JS-order-summary");
    if (!container) return;
    if (cart.length === 0) {
        container.innerHTML =
            `
    <div class="empty-state">
        Your cart is empty.
    </div>
    `;
        updateOrderSummary();
        return;
    }
    container.innerHTML = cart.map(
        (cartItem, index) => {
            console.log("CART DATA:", cart);
            console.log("PRODUCT DATA:", products);
            console.log("CURRENT ITEM:", cartItem);
            const product =
                products.find(
                    item => String(item.id) === String(cartItem.productId)
                );
            console.log("FOUND PRODUCT:", product);
            if (!product) return "";
            const shipping =
                getSelectedShippingOption(cartItem);
            return `
<div class="item JS-cart-item-container" data-cart-index="${index}">
<p class="delivery-date">
Delivery date:
${getDeliveryDateText(shipping.days)}
</p>
<div class="item-content">
<div class="product">
<img src="${product.thumbnail || product.image || product.images?.[0]}">
<div class="info">
<h4>
${product.title}
</h4>
<div class="price">
$${Number(product.price).toFixed(2)}
</div>
<div class="current-selection">
<label>
Quantity:
<select class="JS-quantity-select">
<option value="1" ${cartItem.quantity == 1 ? 'selected' : ''}>1</option>
<option value="2" ${cartItem.quantity == 2 ? 'selected' : ''}>2</option>
<option value="3" ${cartItem.quantity == 3 ? 'selected' : ''}>3</option>
<option value="4" ${cartItem.quantity == 4 ? 'selected' : ''}>4</option>
<option value="5" ${cartItem.quantity == 5 ? 'selected' : ''}>5</option>
</select>
</label>

${cartItem.size ? `
<br>
Size:
${cartItem.size}
` : ""}


${cartItem.color ? `
<br>
Color:
${cartItem.color}
`: ""}

</div>
<div class="action-row">

<span class="item-buttons JS-delete-button"
data-index="${index}">
Delete
</span>


<span class="item-buttons JS-update-button"
data-index="${index}">
Update
</span>
</div>
</div>
</div>
<div class="row">
<div class="box delivery">
<h5>
Choose a Delivery Option:
</h5>
${shippingOptions.map(option => `
<div class="option">
<input
class="JS-delivery-option"
type="radio"
name="delivery-${index}"
value="${option.label}"
data-index="${index}"
${option.label === shipping.label ? "checked" : ""}
/>
<label>
${getDeliveryDateText(option.days)}
</label>
<p>
${option.label}
</p>
</div>
`).join("")}
</div>
</div>
</div>
</div>
`;
        }
    ).join("");
   updateOrderSummary();

}

async function initCheckout() {
    await loadProducts();
    renderCart();
    const deleteButtons =
        document.querySelectorAll(".JS-delete-button");
    deleteButtons.forEach(button => {
        button.addEventListener(
            "click",
            () => {
                const index =
                    Number(button.dataset.index);
                removeFromCart(index);
                renderCart();
            });
    });
    const updateButtons =
        document.querySelectorAll(".JS-update-button");
    updateButtons.forEach(button => {
        button.addEventListener(
            "click",
            () => {

                const index =
                    Number(button.dataset.index);
                const cartItem = cart[index];
                const container =
                    button.closest(".JS-cart-item-container");
                const quantity =
                    container.querySelector(".JS-quantity-select");
                const size =
                    container.querySelector(
                        `input[name="size-${cartItem.productId}"]:checked`
                    );
                const color =
                    container.querySelector(
                        `input[name="color-${cartItem.productId}"]:checked`
                    );
                updateCartItem(index, {
                    quantity: quantity
                        ? Number(quantity.value)
                        : cartItem.quantity,

                    size: size
                        ? size.value
                        : "",
                    color: color
                        ? color.value
                        : ""
                });
                renderCart();
            });
    });
    document
        .querySelector(".JS-order-summary")
        .addEventListener(
            "change",
            (event) => {
                if (
                    event.target.classList.contains(
                        "JS-delivery-option"
                    )
                ) {
                    const index =
                        Number(event.target.dataset.index);
                    setDeliveryOption(
                        index,
                        event.target.value
                    );
                    renderCart();
                }
            });
    const orderButton =
        document.querySelector(".JS-place-order");
    if (orderButton) {
        orderButton.addEventListener(
            "click",
            () => {
                if (cart.length === 0) {
                    alert("Your cart is empty.");
                    return;
                }
                const shipping =
                    calculateShipping();
                const subtotal =
                    calculateItemsPrice() + shipping;
                placeOrder({
                    cartItems: [...cart],
                    shippingCost: shipping,
                    subtotal,
                    tax: calculateTax(subtotal),
                    totalAmount:
                        calculateOrderTotal(subtotal)
                });
                window.location.href = "orders.html";
            });
        }
}
initCheckout();