const demoProducts = [
    { id: "demo-iphone-16-pro", name: "iPhone 16 Pro", model: "256 GB · Natural Titanium", category: "phone", price: 15999000, image_url: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80", description: "A18 Pro chip va professional kamera tizimi." },
    { id: "demo-samsung-s25", name: "Samsung Galaxy S25 Ultra", model: "256 GB · Titanium Gray", category: "phone", price: 14999000, image_url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80", description: "Yuqori aniqlikdagi kamera va S Pen." },
    { id: "demo-macbook-pro", name: "MacBook Pro 14”", model: "M4 · 16 GB · 512 GB SSD", category: "laptop", price: 22999000, image_url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80", description: "Ijodkorlar va mutaxassislar uchun kuchli noutbuk." },
    { id: "demo-asus-zenbook", name: "ASUS Zenbook 14", model: "Core Ultra 7 · 16 GB · 1 TB", category: "laptop", price: 13999000, image_url: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80", description: "Yengil korpus, OLED ekran va uzoq batareya." },
    { id: "demo-gaming-pc", name: "Gaming PC Aurora", model: "RTX 4070 · Core i7 · 32 GB", category: "computer", price: 18999000, image_url: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=800&q=80", description: "Yuqori unumdorlikdagi tayyor o‘yin kompyuteri." },
    { id: "demo-imac", name: "iMac 24”", model: "M4 · 16 GB · 256 GB SSD", category: "computer", price: 19999000, image_url: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80", description: "Ish va ijod uchun nafis all-in-one kompyuter." },
    { id: "demo-airpods", name: "AirPods Pro 2", model: "USB-C · Active Noise Cancellation", category: "accessory", price: 2999000, image_url: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=800&q=80", description: "Shovqinni faol kamaytirish va tiniq ovoz." },
    { id: "demo-watch", name: "Apple Watch Series 10", model: "46 mm · Jet Black", category: "accessory", price: 5499000, image_url: "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=800&q=80", description: "Salomatlik, mashg‘ulot va kundalik bildirishnomalar." }
];

const categoryNames = {
    phone: "Smartfon",
    laptop: "Noutbuk",
    computer: "Kompyuter",
    accessory: "Aksessuar"
};
const cartStorageKey = "technoCart";
const fallbackProductImage = "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80";
const productGrid = document.getElementById("product-grid");
const cartItemsElement = document.getElementById("cart-items");
const searchInput = document.getElementById("search-input");
const catalogStatus = document.getElementById("catalog-status");
let products = demoProducts;
let selectedCategory = "all";
let searchTerm = "";
let sortMode = "featured";
let toastTimer;
let storeClient = null;
let adminProducts = [];

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
}

function safeImageUrl(value) {
    if (typeof value !== "string" || !value.trim()) return fallbackProductImage;
    try {
        const url = new URL(value, window.location.href);
        return url.protocol === "https:" || url.protocol === "http:"
            ? url.href
            : fallbackProductImage;
    } catch (error) {
        return fallbackProductImage;
    }
}

function formatPrice(price) {
    return `${new Intl.NumberFormat("uz-UZ").format(Number(price))} so‘m`;
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function getCart() {
    try {
        const saved = localStorage.getItem(cartStorageKey);
        if (!saved) return [];
        const cart = JSON.parse(saved);
        if (!Array.isArray(cart) || cart.some(item =>
            !item || typeof item.id !== "string" || typeof item.name !== "string"
            || !Number.isFinite(Number(item.price)) || !Number.isInteger(item.quantity)
            || item.quantity < 1
        )) {
            throw new Error("Savatcha ma'lumotlari noto‘g‘ri formatda.");
        }
        return cart;
    } catch (error) {
        showToast(`Savatchani o‘qib bo‘lmadi: ${error.message}`);
        return [];
    }
}

let cart = getCart();

function saveCart() {
    try {
        localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    } catch (error) {
        showToast(`Savatchani saqlab bo‘lmadi: ${error.message}`);
    }
    renderCart();
}

function getVisibleProducts() {
    let visible = products.filter(product => {
        const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
        const searchText = `${product.name} ${product.model} ${categoryNames[product.category] || ""}`.toLocaleLowerCase("uz");
        return matchesCategory && searchText.includes(searchTerm.toLocaleLowerCase("uz"));
    });
    if (sortMode === "price-asc") visible = visible.slice().sort((a, b) => Number(a.price) - Number(b.price));
    if (sortMode === "price-desc") visible = visible.slice().sort((a, b) => Number(b.price) - Number(a.price));
    if (sortMode === "name") visible = visible.slice().sort((a, b) => a.name.localeCompare(b.name, "uz"));
    return visible;
}

function renderProducts() {
    const visibleProducts = getVisibleProducts();
    document.getElementById("empty-state").hidden = visibleProducts.length > 0;
    productGrid.innerHTML = visibleProducts.map(product => `
        <article class="product-card">
            <div class="product-image-wrap">
                <img class="product-image" src="${escapeHtml(safeImageUrl(product.image_url))}" alt="${escapeHtml(product.name)}" loading="lazy">
                <span class="product-tag">${escapeHtml(categoryNames[product.category] || "Texnika")}</span>
            </div>
            <div class="product-info">
                <div class="product-category">${escapeHtml(categoryNames[product.category] || "Texnika")}</div>
                <h3 class="product-name">${escapeHtml(product.name)}</h3>
                <div class="product-model">${escapeHtml(product.model || "")}</div>
                <div class="product-bottom">
                    <strong class="product-price">${escapeHtml(formatPrice(product.price))}</strong>
                    <button class="add-button" type="button" data-add="${escapeHtml(product.id)}" aria-label="${escapeHtml(product.name)} savatchaga qo‘shish">+</button>
                </div>
            </div>
        </article>
    `).join("");
}

function renderCart() {
    const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
    const subtotal = cart.reduce((total, item) => total + Number(item.price) * item.quantity, 0);
    document.getElementById("cart-count").textContent = String(itemCount);
    document.getElementById("drawer-item-count").textContent = `(${itemCount})`;
    document.getElementById("cart-empty").hidden = cart.length > 0;
    document.getElementById("cart-summary").hidden = cart.length === 0;
    document.getElementById("cart-subtotal").textContent = formatPrice(subtotal);
    document.getElementById("cart-total").textContent = formatPrice(subtotal);
    cartItemsElement.innerHTML = cart.map(item => `
        <div class="cart-row">
            <img src="${escapeHtml(safeImageUrl(item.image_url))}" alt="${escapeHtml(item.name)}">
            <div class="cart-row-info">
                <strong>${escapeHtml(item.name)}</strong>
                <small>${escapeHtml(item.model || "")}</small>
                <div class="quantity-control">
                    <button type="button" data-quantity="${escapeHtml(item.id)}" data-change="-1" aria-label="Miqdorni kamaytirish">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" data-quantity="${escapeHtml(item.id)}" data-change="1" aria-label="Miqdorni oshirish">+</button>
                </div>
            </div>
            <div class="cart-row-end">
                <strong>${escapeHtml(formatPrice(Number(item.price) * item.quantity))}</strong>
                <button class="remove-item" type="button" data-remove="${escapeHtml(item.id)}">O‘chirish</button>
            </div>
        </div>
    `).join("");
}

function addToCart(product) {
    const existing = cart.find(item => item.id === String(product.id));
    if (existing) existing.quantity += 1;
    else cart.push({ ...product, id: String(product.id), quantity: 1 });
    saveCart();
    showToast(`${product.name} savatchaga qo‘shildi`);
}

function setDrawerOpen(isOpen) {
    document.getElementById("cart-drawer").classList.toggle("open", isOpen);
    document.getElementById("drawer-backdrop").classList.toggle("open", isOpen);
    document.getElementById("cart-drawer").setAttribute("aria-hidden", String(!isOpen));
    document.body.classList.toggle("drawer-open", isOpen);
    if (isOpen) document.getElementById("close-cart").focus();
}

async function loadSupabaseProducts() {
    const config = window.STORE_CONFIG || {};
    const configured = config.SUPABASE_URL && config.SUPABASE_ANON_KEY;
    if (!configured) {
        renderProducts();
        return;
    }
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
        catalogStatus.textContent = "Supabase kutubxonasi yuklanmadi. Demo mahsulotlar ko‘rsatilmoqda.";
        catalogStatus.hidden = false;
        renderProducts();
        return;
    }

    try {
        const client = window.supabase.createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY);
        storeClient = client;
        const { data, error } = await client
            .from("tech_products")
            .select("id, name, model, category, price, image_url, description")
            .eq("is_active", true)
            .order("created_at", { ascending: false });
        if (error) throw error;
        products = (data || []).map(product => ({ ...product, id: String(product.id), price: Number(product.price) }));
        if (products.length === 0) {
            catalogStatus.textContent = "Supabase jadvalida hozircha mahsulot yo‘q. Demo mahsulotlar ko‘rsatilmoqda.";
            catalogStatus.hidden = false;
            products = demoProducts;
        } else {
            catalogStatus.hidden = true;
        }
    } catch (error) {
        catalogStatus.textContent = `Supabase’dan mahsulotlarni olib bo‘lmadi: ${error.message}. Demo mahsulotlar ko‘rsatilmoqda.`;
        catalogStatus.hidden = false;
        products = demoProducts;
    }
    renderProducts();
}

document.getElementById("category-list").addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    selectedCategory = button.dataset.category;
    document.querySelectorAll(".category-button").forEach(categoryButton => {
        categoryButton.classList.toggle("active", categoryButton === button);
    });
    renderProducts();
});

productGrid.addEventListener("click", event => {
    const button = event.target.closest("[data-add]");
    if (!button) return;
    const product = products.find(item => String(item.id) === button.dataset.add);
    if (product) addToCart(product);
});

cartItemsElement.addEventListener("click", event => {
    const quantityButton = event.target.closest("[data-quantity]");
    const removeButton = event.target.closest("[data-remove]");
    if (quantityButton) {
        const item = cart.find(entry => entry.id === quantityButton.dataset.quantity);
        if (item) {
            item.quantity += Number(quantityButton.dataset.change);
            if (item.quantity <= 0) cart = cart.filter(entry => entry.id !== item.id);
            saveCart();
        }
    }
    if (removeButton) {
        cart = cart.filter(item => item.id !== removeButton.dataset.remove);
        saveCart();
    }
});

searchInput.addEventListener("input", () => {
    searchTerm = searchInput.value.trim();
    renderProducts();
});
document.getElementById("sort-select").addEventListener("change", event => {
    sortMode = event.target.value;
    renderProducts();
});
document.getElementById("open-cart").addEventListener("click", () => setDrawerOpen(true));
document.getElementById("close-cart").addEventListener("click", () => setDrawerOpen(false));
document.getElementById("drawer-backdrop").addEventListener("click", () => setDrawerOpen(false));
document.getElementById("continue-shopping").addEventListener("click", () => setDrawerOpen(false));
document.getElementById("checkout-button").addEventListener("click", () => {
    showToast("Buyurtma qabul qilish uchun Supabase Edge Function yoki buyurtma jadvalini ulang.");
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        setDrawerOpen(false);
        setAdminOpen(false);
    }
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
        event.preventDefault();
        searchInput.focus();
    }
});

function setAdminOpen(isOpen) {
    document.getElementById("admin-panel").classList.toggle("open", isOpen);
    document.getElementById("admin-backdrop").classList.toggle("open", isOpen);
    document.getElementById("admin-panel").setAttribute("aria-hidden", String(!isOpen));
    document.body.classList.toggle("drawer-open", isOpen);
}

function showAdminDashboard(session) {
    document.getElementById("admin-login").hidden = Boolean(session);
    document.getElementById("admin-dashboard").hidden = !session;
    if (session) loadAdminProducts();
}

async function loadAdminProducts() {
    if (!storeClient) {
        showToast("Avval Supabase konfiguratsiyasini tekshiring.");
        return;
    }
    const { data, error } = await storeClient
        .from("tech_products")
        .select("id, name, model, category, price, image_url, description, is_active")
        .order("created_at", { ascending: false });
    if (error) {
        showToast(`Mahsulotlarni yuklab bo‘lmadi: ${error.message}`);
        return;
    }
    adminProducts = data || [];
    renderAdminProducts();
}

function renderAdminProducts() {
    document.getElementById("admin-product-count").textContent =
        `${adminProducts.length} ta mahsulot`;
    document.getElementById("admin-empty").hidden = adminProducts.length > 0;
    document.getElementById("admin-product-list").innerHTML = adminProducts.map(product => `
        <tr>
            <td>
                <div class="admin-product-cell">
                    <img src="${escapeHtml(safeImageUrl(product.image_url))}" alt="">
                    <div>
                        <strong>${escapeHtml(product.name)}</strong>
                        <small>${escapeHtml(product.model || "")}</small>
                    </div>
                </div>
            </td>
            <td>${escapeHtml(categoryNames[product.category] || "Texnika")}</td>
            <td>${escapeHtml(formatPrice(product.price))}</td>
            <td><span class="status-pill ${product.is_active ? "" : "off"}">${product.is_active ? "Faol" : "Yashirin"}</span></td>
            <td>
                <div class="admin-row-actions">
                    <button type="button" data-edit-admin="${escapeHtml(product.id)}">Tahrirlash</button>
                    <button class="delete-admin-product" type="button" data-delete-admin="${escapeHtml(product.id)}">O‘chirish</button>
                </div>
            </td>
        </tr>
    `).join("");
}

function resetAdminProductForm() {
    document.getElementById("admin-product-form").reset();
    document.getElementById("product-id").value = "";
    document.getElementById("product-active").checked = true;
    document.getElementById("admin-form-title").textContent = "Yangi mahsulot";
}

function setAdminFormOpen(isOpen) {
    document.getElementById("admin-form-wrap").hidden = !isOpen;
    if (isOpen) document.getElementById("product-name").focus();
}

document.getElementById("open-admin").addEventListener("click", async () => {
    setAdminOpen(true);
    if (storeClient) {
        const { data } = await storeClient.auth.getSession();
        showAdminDashboard(data.session);
    }
});
document.getElementById("open-admin-mobile").addEventListener("click", async () => {
    setAdminOpen(true);
    if (storeClient) {
        const { data } = await storeClient.auth.getSession();
        showAdminDashboard(data.session);
    }
});
document.getElementById("close-admin").addEventListener("click", () => setAdminOpen(false));
document.getElementById("admin-backdrop").addEventListener("click", () => setAdminOpen(false));

document.getElementById("admin-login-form").addEventListener("submit", async event => {
    event.preventDefault();
    if (!storeClient) {
        showToast("Supabase konfiguratsiyasi yoki kutubxonasi yuklanmadi.");
        return;
    }
    const submitButton = event.submitter;
    submitButton.disabled = true;
    const { data, error } = await storeClient.auth.signInWithPassword({
        email: document.getElementById("admin-email").value.trim(),
        password: document.getElementById("admin-password").value
    });
    submitButton.disabled = false;
    if (error) {
        showToast(`Kirish amalga oshmadi: ${error.message}`);
        return;
    }
    showAdminDashboard(data.session);
});

document.getElementById("admin-signout").addEventListener("click", async () => {
    if (storeClient) await storeClient.auth.signOut();
    resetAdminProductForm();
    setAdminFormOpen(false);
    showAdminDashboard(null);
});

document.getElementById("show-product-form").addEventListener("click", () => {
    resetAdminProductForm();
    setAdminFormOpen(true);
});
document.getElementById("hide-product-form").addEventListener("click", () => setAdminFormOpen(false));
document.getElementById("cancel-product-form").addEventListener("click", () => setAdminFormOpen(false));

document.getElementById("admin-product-list").addEventListener("click", async event => {
    const editButton = event.target.closest("[data-edit-admin]");
    const deleteButton = event.target.closest("[data-delete-admin]");
    if (editButton) {
        const product = adminProducts.find(item => String(item.id) === editButton.dataset.editAdmin);
        if (!product) return;
        document.getElementById("product-id").value = product.id;
        document.getElementById("product-name").value = product.name || "";
        document.getElementById("product-model").value = product.model || "";
        document.getElementById("product-category").value = product.category;
        document.getElementById("product-price").value = String(product.price);
        document.getElementById("product-image").value = product.image_url || "";
        document.getElementById("product-description").value = product.description || "";
        document.getElementById("product-active").checked = product.is_active !== false;
        document.getElementById("admin-form-title").textContent = "Mahsulotni tahrirlash";
        setAdminFormOpen(true);
    }
    if (deleteButton) {
        const product = adminProducts.find(item => String(item.id) === deleteButton.dataset.deleteAdmin);
        if (!product || !window.confirm(`"${product.name}" mahsulotini o‘chirishni xohlaysizmi?`)) return;
        const { error } = await storeClient.from("tech_products").delete().eq("id", product.id);
        if (error) {
            showToast(`O‘chirib bo‘lmadi: ${error.message}`);
            return;
        }
        showToast("Mahsulot o‘chirildi.");
        await loadAdminProducts();
        await loadSupabaseProducts();
    }
});

document.getElementById("admin-product-form").addEventListener("submit", async event => {
    event.preventDefault();
    if (!storeClient) return;
    const id = document.getElementById("product-id").value;
    const product = {
        name: document.getElementById("product-name").value.trim(),
        model: document.getElementById("product-model").value.trim(),
        category: document.getElementById("product-category").value,
        price: Number(document.getElementById("product-price").value),
        image_url: document.getElementById("product-image").value.trim(),
        description: document.getElementById("product-description").value.trim(),
        is_active: document.getElementById("product-active").checked
    };
    if (!product.name || !Number.isFinite(product.price) || product.price < 0) {
        showToast("Mahsulot nomi va to‘g‘ri narxni kiriting.");
        return;
    }
    const submitButton = event.submitter;
    submitButton.disabled = true;
    const result = id
        ? await storeClient.from("tech_products").update(product).eq("id", id)
        : await storeClient.from("tech_products").insert(product);
    submitButton.disabled = false;
    if (result.error) {
        showToast(`Saqlab bo‘lmadi: ${result.error.message}`);
        return;
    }
    showToast(id ? "Mahsulot yangilandi." : "Mahsulot qo‘shildi.");
    resetAdminProductForm();
    setAdminFormOpen(false);
    await loadAdminProducts();
    await loadSupabaseProducts();
});

renderCart();
loadSupabaseProducts();
