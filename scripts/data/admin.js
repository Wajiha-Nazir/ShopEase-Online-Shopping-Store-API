import API from "../config.js";
import {

    getAdminProducts,
    saveAdminProducts,

    getEditedProducts,
    saveEditedProducts,

    getDeletedProducts,
    saveDeletedProducts

} from "./admin-storage.js";

let products = [];
let editProductId = null;
let isEditing = false;

async function loadProducts() {

    try {

        const response = await fetch(API.PRODUCTS);
        //Go to the DummyJSON products API, wait until it responds, then store the server's response in the variable named response.

        const data = await response.json();
        //Convert the JSON into a JavaScript object.

        let apiProducts = data.products;
        //Take only the products array.

        const editedProducts = getEditedProducts();

        apiProducts = apiProducts.map((product) => {

            if (editedProducts[product.id]) {

                return {

                    ...product,

                    ...editedProducts[product.id]

                };

            }

            return product;

        });

        const deletedProducts = getDeletedProducts();

        apiProducts = apiProducts.filter(

            product => !deletedProducts.includes(product.id)

        );

        const localProducts = getAdminProducts();

        products = [

            ...localProducts,

            ...apiProducts

        ];

        renderProducts(products);

    } catch (error) {

        console.error("Failed to load products", error);

    }
}

function renderProducts(products) {

    const container = document.querySelector(".JS-admin-products");

    let html = "";

    products.forEach((product) => {

        html += `

            <div class="admin-card">

                <img src="${product.thumbnail}" alt="${product.title}">

                <h3>${product.title}</h3>

                <p>Price: $${Number(product.price).toFixed(2)}</p>

                <p>Category: ${product.category}</p>

                <button
    class="edit-btn"
    data-id="${product.id}"
>
    Edit
</button>

                <button
    class="delete-btn"
    data-id="${product.id}"
>
    Delete
</button>

            </div>

        `;

    });

    container.innerHTML = html;
    document.querySelectorAll(".edit-btn").forEach((button) => {

        button.addEventListener("click", () => {

            const id = Number(button.dataset.id);

            startEditing(id);

        });

    });
    document.querySelectorAll(".delete-btn").forEach((button) => {

        button.addEventListener("click", () => {

            const id = Number(button.dataset.id);

            deleteProduct(id);

        });

    });

}
function startEditing(productId) {

    const product = products.find(product => product.id === productId);

    if (!product) return;

    editProductId = product.id;

    isEditing = true;

    document.getElementById("title").value = product.title;

    document.getElementById("price").value = product.price;

    document.getElementById("category").value = product.category;

    document.getElementById("description").value = product.description;

    document.getElementById("submit-btn").textContent = "Update Product";
    document.getElementById("form-title").textContent = "Edit Product";

    document.getElementById("cancel-btn").style.display = "block";
    document.getElementById("product-form").scrollIntoView({
    behavior: "smooth",
    block: "start"
});
}

function resetForm() {

    document.getElementById("product-form").reset();

    document.getElementById("submit-btn").textContent =
        "Add Product";

    document.getElementById("form-title").textContent =
        "Add Product";

    document.getElementById("cancel-btn").style.display =
        "none";

    
    isEditing = false;

    editProductId = null;

}

const form = document.getElementById("product-form");

form.addEventListener("submit", createProduct);
loadProducts();


function validateForm(title, price, category, image, description) {

    if (title.trim() === "") {
        alert("Please enter product title.");
        return false;
    }

    if (price <= 0 || isNaN(price)) {
        alert("Please enter a valid price.");
        return false;
    }

    if (category.trim() === "") {
        alert("Please enter product category.");
        return false;
    }

    if (image.trim() === "") {
        alert("Please enter image name.");
        return false;
    }

    if (description.trim() === "") {
        alert("Please enter product description.");
        return false;
    }

    return true;

}

async function createProduct(event) {

    event.preventDefault();

    const title = document.getElementById("title").value;
    const price = parseFloat(document.getElementById("price").value);
    const category = document.getElementById("category").value;
    let image = document.getElementById("image").value.trim();

    if (image !== "" && !image.startsWith("images/")) {

        image = "images/products/" + image;

    }
    const description = document.getElementById("description").value;
    if (!validateForm(title, price, category, image, description)) {
        return;
    }
    const newProduct = {

        title,
        price,
        category,
        description,
        thumbnail: image

    };
    if (isEditing) {

        updateProduct(newProduct);

        return;

    }

    try {

        const response = await fetch(API.PRODUCTS + "/add", {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify(newProduct)

        });

        const createdProduct = await response.json();

        const localProducts = getAdminProducts();

        localProducts.unshift(createdProduct);

        saveAdminProducts(localProducts);

        products.unshift(createdProduct);

        loadProducts();

        resetForm();

        alert("Product added successfully!");

    } catch (error) {

        console.error(error);

    }

}
async function updateProduct(updatedProduct) {
    let image = document.getElementById("image").value.trim();

    if (image !== "" && !image.startsWith("images/")) {

        image = "images/products/" + image;

    }

    try {

        const response = await fetch(

            API.PRODUCT(editProductId),

            {

                method: "PUT",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify(updatedProduct)

            }

        );

        const product = await response.json();

        const index = products.findIndex(

            item => item.id === editProductId

        );

        const localProducts = getAdminProducts();

        const localIndex = localProducts.findIndex((item) => item.id === editProductId);

        if (localIndex !== -1) {

            localProducts[localIndex] = {

                ...localProducts[localIndex],

                ...updatedProduct

            };

            saveAdminProducts(localProducts);

        } else {

            const editedProducts = getEditedProducts();

            editedProducts[editProductId] = updatedProduct;

            saveEditedProducts(editedProducts);

        }

        loadProducts();

        resetForm();

        alert("Product updated successfully!");

    }

    catch (error) {

        console.error(error);

    }

}
async function deleteProduct(productId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) {

        return;

    }

    try {

        await fetch(

            API.PRODUCT(productId),

            {

                method: "DELETE"

            }

        );

        const localProducts = getAdminProducts();

        const localIndex = localProducts.findIndex(
            product => product.id === productId
        );

        if (localIndex !== -1) {

            localProducts.splice(localIndex, 1);

            saveAdminProducts(localProducts);

        } else {

            const deletedProducts = getDeletedProducts();

            if (!deletedProducts.includes(productId)) {
                deletedProducts.push(productId);
            }

            saveDeletedProducts(deletedProducts);

        }
        loadProducts();

        alert("Product deleted successfully!");

    }

    catch (error) {

        console.error(error);

    }

}

document
    .getElementById("cancel-btn")
    .addEventListener("click", () => {

        resetForm();

    });