// ============================================================
// products.js
// All reading and writing of product data in Firestore.
// The "products" collection is the single source of truth —
// every device that has this page open gets updates in real time
// through the onSnapshot listener in watchProducts().
// ============================================================

const productsCollection = db.collection("products");

/**
 * Subscribes to the live product list. `callback` is called once
 * immediately with the current data, and again every time a
 * product is added, edited, or deleted on ANY device.
 * Returns an "unsubscribe" function in case a page needs to stop
 * listening later.
 */
function watchProducts(callback, onError) {
  return productsCollection.orderBy("name").onSnapshot(
    (snapshot) => {
      const products = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(products);
    },
    (error) => {
      console.error("Error loading products:", error);
      if (onError) onError(error);
    }
  );
}

/**
 * Adds a new product. `product` should be:
 * { name, brand, size, price, notes }
 * `brand`, `size`, and `notes` are all optional.
 */
async function addProduct(product) {
  const now = firebase.firestore.FieldValue.serverTimestamp();
  await productsCollection.add({
    name: product.name.trim(),
    brand: product.brand ? product.brand.trim() : "",
    size: product.size ? product.size.trim() : "",
    price: Number(product.price),
    notes: product.notes ? product.notes.trim() : "",
    createdAt: now,
    updatedAt: now
  });
}

/**
 * Updates an existing product by its Firestore document id.
 */
async function updateProduct(productId, updates) {
  await productsCollection.doc(productId).update({
    name: updates.name.trim(),
    brand: updates.brand ? updates.brand.trim() : "",
    size: updates.size ? updates.size.trim() : "",
    price: Number(updates.price),
    notes: updates.notes ? updates.notes.trim() : "",
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  });
}

async function deleteProduct(productId) {
  await productsCollection.doc(productId).delete();
}

/**
 * Client-side search across name, brand, and size.
 * Firestore doesn't support this kind of free-text search
 * natively, so we filter the already-synced local list — this
 * keeps search instant as the cashier types, with no extra reads.
 */
function searchProducts(products, query) {
  const q = query.trim().toLowerCase();
  if (!q) return products;
  return products.filter((p) => {
    return (
      p.name.toLowerCase().includes(q) ||
      (p.brand || "").toLowerCase().includes(q) ||
      (p.size || "").toLowerCase().includes(q) ||
      (p.notes || "").toLowerCase().includes(q)
    );
  });
}

/**
 * Sorts a product array in place-safe fashion (returns a new array).
 * `key` is one of: "name", "price", "brand", "size"
 */
function sortProducts(products, key) {
  const sorted = [...products];
  sorted.sort((a, b) => {
    if (key === "price") return a.price - b.price;
    const av = (a[key] || "").toString().toLowerCase();
    const bv = (b[key] || "").toString().toLowerCase();
    return av.localeCompare(bv);
  });
  return sorted;
}

/**
 * One-time optional migration helper: if this browser has old
 * products saved in Local Storage (from a pre-Firebase version of
 * this project), copy them into Firestore. Safe to run more than
 * once — it will just create duplicates, so it asks for confirmation
 * in script.js before running.
 */
async function migrateLocalStorageProducts() {
  const raw = localStorage.getItem("melinda_products");
  if (!raw) return 0;

  let localProducts;
  try {
    localProducts = JSON.parse(raw);
  } catch (e) {
    return 0;
  }

  if (!Array.isArray(localProducts) || localProducts.length === 0) return 0;

  const batch = db.batch();
  const now = firebase.firestore.FieldValue.serverTimestamp();

  localProducts.forEach((p) => {
    const ref = productsCollection.doc();
    batch.set(ref, {
      name: (p.name || "").trim(),
      brand: (p.brand || "").trim(),
      size: (p.size || "").trim(),
      price: Number(p.price) || 0,
      notes: (p.notes || "").trim(),
      createdAt: now,
      updatedAt: now
    });
  });

  await batch.commit();
  return localProducts.length;
}
