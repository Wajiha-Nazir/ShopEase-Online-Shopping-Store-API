export function getFilterCategory(category) {

    category = String(category).toLowerCase();

    // Clothing
    if (
        category.includes("shirt") ||
        category.includes("dress") ||
        category.includes("top") ||
        category.includes("clothing")
    ) {
        return "clothing";
    }

    // Footwear
    if (
        category.includes("shoe")
    ) {
        return "footwear";
    }

    // Electronics
    if (
        category.includes("phone") ||
        category.includes("laptop") ||
        category.includes("tablet") ||
        category.includes("mobile") ||
        category.includes("computer")
    ) {
        return "electronics";
    }

    // Sports
    if (
        category.includes("sport")
    ) {
        return "sports";
    }

    // Accessories
    if (
        category.includes("watch") ||
        category.includes("bag") ||
        category.includes("jewellery") ||
        category.includes("accessories") ||
        category.includes("sunglasses")
    ) {
        return "accessories";
    }

    return "other";
}