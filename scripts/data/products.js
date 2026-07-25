import API from "../config.js";
import {
    getAdminProducts,
    getEditedProducts,
    getDeletedProducts
} from "./admin-storage.js";

export let products = [];

export async function loadProducts() {

    try {

        const response = await fetch(API.PRODUCTS);

        const data = await response.json();

        let apiProducts = data.products || [];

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

        apiProducts = apiProducts.filter((product) => {

            return !deletedProducts.includes(product.id);

        });

        const localProducts = getAdminProducts();

        products.length = 0;

        products.push(

            ...localProducts,

            ...apiProducts

        );

    } catch (error) {

        console.error("Failed to load products:", error);

        products.length = 0;

    }

}