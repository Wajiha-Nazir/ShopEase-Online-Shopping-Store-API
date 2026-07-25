// Created Products

export function getAdminProducts() {

    return JSON.parse(localStorage.getItem("adminProducts")) || [];

}

export function saveAdminProducts(products) {

    localStorage.setItem(
        "adminProducts",
        JSON.stringify(products)
    );

}



// Edited Products

export function getEditedProducts() {

    return JSON.parse(localStorage.getItem("editedProducts")) || {};

}

export function saveEditedProducts(products) {

    localStorage.setItem(
        "editedProducts",
        JSON.stringify(products)
    );

}



// Deleted Products

export function getDeletedProducts() {

    return JSON.parse(localStorage.getItem("deletedProducts")) || [];

}

export function saveDeletedProducts(ids) {

    localStorage.setItem(
        "deletedProducts",
        JSON.stringify(ids)
    );

}