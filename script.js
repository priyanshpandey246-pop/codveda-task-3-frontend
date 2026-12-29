const API_URL = "https://dummyjson.com/products?limit=30";

const productsGrid = document.querySelector("#productsGrid");
const statusText = document.querySelector("#status");
const searchInput = document.querySelector("#searchInput");
const loadBtn = document.querySelector("#loadBtn");

let allProducts = [];

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const image = document.createElement("img");
  image.className = "product-image";
  image.alt = `${product.title || "Product"} image`;
  image.loading = "lazy";

  const imageUrl =
    product.thumbnail ||
    (Array.isArray(product.images) ? product.images[0] : "");

  if (imageUrl) {
    image.src = imageUrl;
  } else {
    image.alt = "Product image unavailable";
  }

  image.addEventListener("error", () => {
    image.alt = "Product image unavailable";
    image.removeAttribute("src");
  });

  const info = document.createElement("div");
  info.className = "product-info";

  const category = document.createElement("p");
  category.className = "product-category";
  category.textContent = product.category || "Product";

  const title = document.createElement("h2");
  title.className = "product-title";
  title.textContent = product.title || "Untitled product";

  const description = document.createElement("p");
  description.className = "product-description";
  description.textContent =
    product.description || "No description available.";

  const bottom = document.createElement("div");
  bottom.className = "product-bottom";

  const price = document.createElement("span");
  price.className = "product-price";

  const numericPrice = Number(product.price);
  price.textContent = Number.isFinite(numericPrice)
    ? priceFormatter.format(numericPrice)
    : "Price unavailable";

  const rating = document.createElement("span");
  rating.className = "product-rating";

  const numericRating = Number(product.rating);
  rating.textContent = Number.isFinite(numericRating)
    ? `★ ${numericRating.toFixed(1)}`
    : "No rating";

  bottom.append(price, rating);
  info.append(category, title, description, bottom);
  card.append(image, info);

  return card;
}

function showProducts(products) {
  productsGrid.replaceChildren();

  for (const product of products) {
    productsGrid.append(createProductCard(product));
  }

  if (products.length === 0) {
    statusText.textContent = allProducts.length
      ? "No products match your search."
      : "No products found.";
  } else {
    statusText.textContent =
      `Showing ${products.length} of ${allProducts.length} products.`;
  }
}

function filterProducts() {
  const searchText = searchInput.value.trim().toLowerCase();

  const matchingProducts = allProducts.filter((product) => {
    const searchableText = [
      product.title,
      product.description,
      product.category,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(searchText);
  });

  showProducts(matchingProducts);
}

async function loadProducts() {
  loadBtn.disabled = true;
  statusText.textContent = "Loading products...";
  productsGrid.replaceChildren();

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    const data = await response.json();
    allProducts = Array.isArray(data.products) ? data.products : [];

    filterProducts();
  } catch (error) {
    console.error("Could not load products:", error);
    statusText.textContent =
      "Products load nahi hue. Internet check karke Reload products dabao.";
  } finally {
    loadBtn.disabled = false;
  }
}

searchInput.addEventListener("input", filterProducts);
loadBtn.addEventListener("click", loadProducts);

loadProducts();