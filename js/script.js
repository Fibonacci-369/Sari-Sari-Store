// ============================================================
// script.js
// Wires up the index.html dashboard: rendering the product list,
// search, sorting, admin mode, modals, and theme settings.
// ============================================================

(function () {
  let allProducts = [];
  let currentSort = "name";
  let currentQuery = "";
  let isAdmin = false;
  let pendingDeleteId = null;

  // ---------- Element refs ----------
  const el = {
    list: document.getElementById("product-list"),
    search: document.getElementById("search-input"),
    resultCount: document.getElementById("result-count"),
    sortChips: document.querySelectorAll("[data-sort]"),

    stateLoading: document.getElementById("state-loading"),
    stateError: document.getElementById("state-error"),
    stateErrorMessage: document.getElementById("state-error-message"),
    stateEmpty: document.getElementById("state-empty"),
    stateNoResults: document.getElementById("state-no-results"),
    btnRetry: document.getElementById("btn-retry"),

    btnAdminLogin: document.getElementById("btn-admin-login"),
    adminAccount: document.getElementById("admin-account"),
    btnLogout: document.getElementById("btn-logout"),
    btnThemeSettings: document.getElementById("btn-theme-settings"),
    fabAdd: document.getElementById("btn-add-product"),

    productModal: document.getElementById("product-modal"),
    productModalTitle: document.getElementById("product-modal-title"),
    productForm: document.getElementById("product-form"),
    productId: document.getElementById("product-id"),
    productName: document.getElementById("product-name"),
    productBrand: document.getElementById("product-brand"),
    productSize: document.getElementById("product-size"),
    productPrice: document.getElementById("product-price"),
    productNotes: document.getElementById("product-notes"),
    formError: document.getElementById("form-error"),

    deleteModal: document.getElementById("delete-modal"),
    deleteModalText: document.getElementById("delete-modal-text"),
    btnConfirmDelete: document.getElementById("btn-confirm-delete"),

    themeModal: document.getElementById("theme-modal"),
    colorPrimary: document.getElementById("color-primary"),
    colorAccent: document.getElementById("color-accent"),
    toggleDarkMode: document.getElementById("toggle-dark-mode"),
    presetButtons: document.querySelectorAll("[data-preset]"),

    migrationBanner: document.getElementById("migration-banner"),
    btnMigrate: document.getElementById("btn-migrate"),
    btnDismissMigration: document.getElementById("btn-dismiss-migration"),

    toast: document.getElementById("toast")
  };

  // ---------- Small helpers ----------
  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.remove("is-hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.toast.classList.add("is-hidden"), 2600);
  }

  function formatPrice(price) {
    return "₱" + Number(price).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function openModal(modalEl) {
    modalEl.classList.remove("is-hidden");
    document.body.classList.add("no-scroll");
  }

  function closeModal(modalEl) {
    modalEl.classList.add("is-hidden");
    document.body.classList.remove("no-scroll");
  }

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(document.getElementById(btn.dataset.closeModal)));
  });
  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal(overlay);
    });
  });

  // ---------- Rendering ----------
  function setState(name) {
    el.stateLoading.classList.toggle("is-hidden", name !== "loading");
    el.stateError.classList.toggle("is-hidden", name !== "error");
    el.stateEmpty.classList.toggle("is-hidden", name !== "empty");
    el.stateNoResults.classList.toggle("is-hidden", name !== "no-results");
    el.list.classList.toggle("is-hidden", name !== "list");
  }

  function render() {
    const filtered = searchProducts(allProducts, currentQuery);
    const sorted = sortProducts(filtered, currentSort);

    el.resultCount.textContent = allProducts.length
      ? `${sorted.length} of ${allProducts.length} product${allProducts.length === 1 ? "" : "s"}`
      : "";

    if (allProducts.length === 0) {
      setState("empty");
      return;
    }
    if (sorted.length === 0) {
      setState("no-results");
      return;
    }
    setState("list");

    el.list.innerHTML = sorted.map(productCardHTML).join("");

    if (isAdmin) {
      el.list.querySelectorAll("[data-edit]").forEach((btn) => {
        btn.addEventListener("click", () => openEditModal(btn.dataset.edit));
      });
      el.list.querySelectorAll("[data-delete]").forEach((btn) => {
        btn.addEventListener("click", () => openDeleteModal(btn.dataset.delete, btn.dataset.deleteName));
      });
    }
  }

  function productCardHTML(p) {
    const metaParts = [p.brand, p.size].filter(Boolean);
    return `
      <li class="product-card">
        <div class="product-card__info">
          <p class="product-card__name">${escapeHTML(p.name)}</p>
          ${metaParts.length ? `<p class="product-card__meta">${escapeHTML(metaParts.join(" · "))}</p>` : ""}
          ${p.notes ? `<p class="product-card__notes">${escapeHTML(p.notes)}</p>` : ""}
        </div>
        <div class="product-card__right">
          <span class="price-tag">${formatPrice(p.price)}</span>
          ${isAdmin ? `
            <div class="product-card__actions">
              <button class="icon-btn" data-edit="${p.id}" aria-label="Edit ${escapeHTML(p.name)}" title="Edit">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
              </button>
              <button class="icon-btn icon-btn--danger" data-delete="${p.id}" data-delete-name="${escapeHTML(p.name)}" aria-label="Delete ${escapeHTML(p.name)}" title="Delete">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
              </button>
            </div>` : ""}
        </div>
      </li>
    `;
  }

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  // ---------- Search & sort ----------
  el.search.addEventListener("input", (e) => {
    currentQuery = e.target.value;
    render();
  });

  el.sortChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      el.sortChips.forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      currentSort = chip.dataset.sort;
      render();
    });
  });

  el.btnRetry.addEventListener("click", () => window.location.reload());

  // ---------- Live product data ----------
  setState("loading");
  watchProducts(
    (products) => {
      allProducts = products;
      render();
      checkForLocalMigration();
    },
    (error) => {
      el.stateErrorMessage.textContent =
        error.code === "unavailable"
          ? "No internet connection. Showing the last saved prices if available."
          : "Please check your internet connection and try again.";
      setState("error");
    }
  );

  // ---------- Admin state ----------
  watchAdminState((adminStatus) => {
    isAdmin = adminStatus;
    el.btnAdminLogin.classList.toggle("is-hidden", isAdmin);
    el.adminAccount.classList.toggle("is-hidden", !isAdmin);
    el.fabAdd.classList.toggle("is-hidden", !isAdmin);
    render();
  });

  el.btnAdminLogin.addEventListener("click", () => (window.location.href = "login.html"));
  el.btnLogout.addEventListener("click", async () => {
    await logoutAdmin();
    showToast("Logged out.");
  });

  // ---------- Add / edit product ----------
  el.fabAdd.addEventListener("click", () => openAddModal());

  function openAddModal() {
    el.productModalTitle.textContent = "Add product";
    el.productForm.reset();
    el.productId.value = "";
    el.productNotes.value = "";
    el.formError.classList.add("is-hidden");
    openModal(el.productModal);
    setTimeout(() => el.productName.focus(), 50);
  }

  function openEditModal(productId) {
    const product = allProducts.find((p) => p.id === productId);
    if (!product) return;
    el.productModalTitle.textContent = "Edit product";
    el.productId.value = product.id;
    el.productName.value = product.name;
    el.productBrand.value = product.brand || "";
    el.productSize.value = product.size || "";
    el.productPrice.value = product.price;
    el.productNotes.value = product.notes || "";
    el.formError.classList.add("is-hidden");
    openModal(el.productModal);
    setTimeout(() => el.productName.focus(), 50);
  }

  el.productForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    el.formError.classList.add("is-hidden");

    const data = {
      name: el.productName.value,
      brand: el.productBrand.value,
      size: el.productSize.value,
      price: el.productPrice.value,
      notes: el.productNotes.value
    };

    if (!data.name.trim() || data.price === "" || Number(data.price) < 0) {
      el.formError.textContent = "Please fill in the product name and a valid price.";
      el.formError.classList.remove("is-hidden");
      return;
    }

    const saveBtn = document.getElementById("btn-save-product");
    saveBtn.disabled = true;
    saveBtn.textContent = "Saving…";

    try {
      if (el.productId.value) {
        await updateProduct(el.productId.value, data);
        showToast("Product updated.");
      } else {
        await addProduct(data);
        showToast("Product added.");
      }
      closeModal(el.productModal);
    } catch (err) {
      console.error(err);
      el.formError.textContent = "Couldn't save the product. Please check your connection and try again.";
      el.formError.classList.remove("is-hidden");
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = "Save product";
    }
  });

  // ---------- Delete product ----------
  function openDeleteModal(productId, name) {
    pendingDeleteId = productId;
    el.deleteModalText.textContent = `Are you sure you want to delete "${name}"? This cannot be undone.`;
    openModal(el.deleteModal);
  }

  el.btnConfirmDelete.addEventListener("click", async () => {
    if (!pendingDeleteId) return;
    el.btnConfirmDelete.disabled = true;
    try {
      await deleteProduct(pendingDeleteId);
      showToast("Product deleted.");
      closeModal(el.deleteModal);
    } catch (err) {
      console.error(err);
      showToast("Couldn't delete the product. Please try again.");
    } finally {
      el.btnConfirmDelete.disabled = false;
      pendingDeleteId = null;
    }
  });

  // ---------- Theme settings ----------
  el.btnThemeSettings.addEventListener("click", () => openModal(el.themeModal));

  watchTheme((theme) => {
    el.colorPrimary.value = theme.primaryColor || "#2F7A4D";
    el.colorAccent.value = theme.secondaryColor || "#E0592A";
    el.toggleDarkMode.checked = !!theme.darkMode;
  });

  el.presetButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await applyPreset(btn.dataset.preset);
      } catch (err) {
        showToast("Couldn't save theme. Please try again.");
      }
    });
  });

  let colorDebounce;
  function debouncedSaveColors() {
    clearTimeout(colorDebounce);
    colorDebounce = setTimeout(async () => {
      try {
        await saveTheme({
          preset: "custom",
          primaryColor: el.colorPrimary.value,
          secondaryColor: el.colorAccent.value
        });
      } catch (err) {
        showToast("Couldn't save theme. Please try again.");
      }
    }, 300);
  }
  el.colorPrimary.addEventListener("input", debouncedSaveColors);
  el.colorAccent.addEventListener("input", debouncedSaveColors);

  el.toggleDarkMode.addEventListener("change", async () => {
    try {
      await saveTheme({ darkMode: el.toggleDarkMode.checked });
    } catch (err) {
      showToast("Couldn't save theme. Please try again.");
    }
  });

  // ---------- Optional Local Storage migration ----------
  function checkForLocalMigration() {
    if (!isAdmin) return; // only offer this to a logged-in admin
    const raw = localStorage.getItem("melinda_products");
    const dismissed = sessionStorage.getItem("migration_dismissed");
    if (raw && !dismissed) {
      el.migrationBanner.classList.remove("is-hidden");
    }
  }

  el.btnDismissMigration.addEventListener("click", () => {
    sessionStorage.setItem("migration_dismissed", "1");
    el.migrationBanner.classList.add("is-hidden");
  });

  el.btnMigrate.addEventListener("click", async () => {
    el.btnMigrate.disabled = true;
    el.btnMigrate.textContent = "Copying…";
    try {
      const count = await migrateLocalStorageProducts();
      showToast(count > 0 ? `Copied ${count} product(s) into the shared database.` : "No products found to copy.");
      localStorage.removeItem("melinda_products");
      el.migrationBanner.classList.add("is-hidden");
    } catch (err) {
      console.error(err);
      showToast("Couldn't copy old products. Please try again.");
    } finally {
      el.btnMigrate.disabled = false;
      el.btnMigrate.textContent = "Copy them in";
    }
  });

  // Also re-check for migration once admin logs in after initial load.
  watchAdminState((adminStatus) => {
    if (adminStatus) checkForLocalMigration();
  });
})();
