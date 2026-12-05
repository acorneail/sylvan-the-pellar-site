/* Sylvan the Pellar — cart, shop, and PayPal checkout. */
(function () {
  "use strict";

  var STORAGE_KEY = "sylvan-cart-v1";
  var CATEGORY_LABELS = {
    potions: "Potions",
    mixes: "Mixes",
    trinkets: "Trinkets",
  };

  var config = window.SYLVAN_CONFIG || {};
  var products = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  var productMap = {};
  products.forEach(function (p) {
    productMap[p.id] = p;
  });

  var grid = document.getElementById("product-grid");
  var drawer = document.getElementById("cart-drawer");
  var overlay = document.querySelector("[data-cart-overlay]");
  var itemsEl = document.querySelector("[data-cart-items]");
  var totalsEl = document.querySelector("[data-cart-totals]");
  var countEls = document.querySelectorAll("[data-cart-count]");
  var checkoutBtn = document.querySelector("[data-checkout]");
  var checkoutMsg = document.querySelector("[data-checkout-msg]");
  var shippingNote = document.querySelector("[data-shipping-note]");
  var cartBtns = document.querySelectorAll(".cart-btn");
  var closeBtns = document.querySelectorAll("[data-cart-close]");
  var nav = document.getElementById("site-nav");
  var navToggle = document.querySelector(".nav-toggle");
  var lastFocus = null;
  var activeFilter = "all";

  function money(n) {
    var value = Number(n) || 0;
    return value.toLocaleString("en-US", {
      style: "currency",
      currency: config.CURRENCY_CODE || "USD",
    });
  }

  function shippingAmount() {
    var n = Number(config.SHIPPING_FLAT);
    return isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
  }

  function readCart() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map(function (line) {
          var qty = parseInt(line.qty, 10);
          if (!line.id || !productMap[line.id] || !isFinite(qty) || qty < 1) {
            return null;
          }
          return { id: line.id, qty: qty };
        })
        .filter(Boolean);
    } catch (err) {
      return [];
    }
  }

  function writeCart(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }

  function cartCount(cart) {
    return cart.reduce(function (sum, line) {
      return sum + line.qty;
    }, 0);
  }

  function cartSubtotal(cart) {
    return cart.reduce(function (sum, line) {
      var product = productMap[line.id];
      return sum + (product ? product.price * line.qty : 0);
    }, 0);
  }

  function addToCart(id, qty) {
    var product = productMap[id];
    if (!product || !product.inStock) return;
    var cart = readCart();
    var found = cart.find(function (line) {
      return line.id === id;
    });
    var add = qty || 1;
    if (found) found.qty += add;
    else cart.push({ id: id, qty: add });
    writeCart(cart);
    renderCart();
    openCart();
  }

  function setQty(id, qty) {
    var next = Math.max(0, parseInt(qty, 10) || 0);
    var cart = readCart().filter(function (line) {
      if (line.id !== id) return true;
      if (next < 1) return false;
      line.qty = next;
      return true;
    });
    writeCart(cart);
    renderCart();
  }

  function removeFromCart(id) {
    writeCart(
      readCart().filter(function (line) {
        return line.id !== id;
      })
    );
    renderCart();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderProducts() {
    if (!grid) return;
    var list = products.filter(function (p) {
      return activeFilter === "all" || p.category === activeFilter;
    });
    if (!list.length) {
      grid.innerHTML = "<p class='cart-empty'>No pieces in this category yet.</p>";
      return;
    }
    grid.innerHTML = list
      .map(function (p) {
        var badge = p.sample
          ? '<span class="badge">Sample</span>'
          : "";
        var action = p.inStock
          ? '<button class="btn" type="button" data-add="' +
            escapeHtml(p.id) +
            '">Add to cart</button>'
          : '<span class="sold-out">Sold out</span>';
        return (
          '<article class="product-card" data-category="' +
          escapeHtml(p.category) +
          '">' +
          '<div class="product-media">' +
          badge +
          '<img src="' +
          escapeHtml(p.image) +
          '" alt="' +
          escapeHtml(p.name) +
          '">' +
          "</div>" +
          '<div class="product-body">' +
          '<p class="product-cat">' +
          escapeHtml(CATEGORY_LABELS[p.category] || p.category) +
          "</p>" +
          "<h3>" +
          escapeHtml(p.name) +
          "</h3>" +
          "<p>" +
          escapeHtml(p.description) +
          "</p>" +
          '<div class="product-row"><span class="price">' +
          money(p.price) +
          "</span>" +
          action +
          "</div></div></article>"
        );
      })
      .join("");
  }

  function renderCart() {
    var cart = readCart();
    var count = cartCount(cart);
    countEls.forEach(function (el) {
      el.textContent = String(count);
      el.classList.toggle("is-zero", count === 0);
    });
    cartBtns.forEach(function (btn) {
      var label = count
        ? "Open cart, " + count + (count === 1 ? " item" : " items")
        : "Open cart";
      btn.setAttribute("aria-label", label);
    });

    if (!itemsEl || !totalsEl) return;

    if (!cart.length) {
      itemsEl.innerHTML =
        '<div class="cart-empty"><p>Your basket is empty.</p><p>Browse the shop to add a potion, mix, or trinket.</p></div>';
    } else {
      itemsEl.innerHTML = cart
        .map(function (line) {
          var p = productMap[line.id];
          if (!p) return "";
          return (
            '<div class="cart-line" data-line="' +
            escapeHtml(p.id) +
            '">' +
            '<img src="' +
            escapeHtml(p.image) +
            '" alt="">' +
            "<div>" +
            "<h3>" +
            escapeHtml(p.name) +
            "</h3>" +
            '<p class="line-meta">' +
            money(p.price) +
            " each</p>" +
            '<div class="qty">' +
            '<button type="button" data-qty-delta="-1" data-id="' +
            escapeHtml(p.id) +
            '" aria-label="Decrease quantity">−</button>' +
            "<span>" +
            line.qty +
            "</span>" +
            '<button type="button" data-qty-delta="1" data-id="' +
            escapeHtml(p.id) +
            '" aria-label="Increase quantity">+</button>' +
            "</div></div>" +
            '<div class="line-right">' +
            '<div class="line-price">' +
            money(p.price * line.qty) +
            "</div>" +
            '<button class="remove-line" type="button" data-remove="' +
            escapeHtml(p.id) +
            '">Remove</button>' +
            "</div></div>"
          );
        })
        .join("");
    }

    var subtotal = cartSubtotal(cart);
    var ship = shippingAmount();
    var total = subtotal + ship;
    var rows =
      '<div class="totals-row"><span>Subtotal</span><span>' +
      money(subtotal) +
      "</span></div>";
    if (ship > 0) {
      rows +=
        '<div class="totals-row"><span>Shipping</span><span>' +
        money(ship) +
        "</span></div>";
    }
    rows +=
      '<div class="totals-row total"><span>Total</span><span>' +
      money(total) +
      "</span></div>";
    totalsEl.innerHTML = rows;

    if (shippingNote) {
      if (ship > 0) {
        shippingNote.hidden = true;
        shippingNote.textContent = "";
      } else {
        shippingNote.hidden = !cart.length;
        shippingNote.textContent =
          "Shipping and tax, if any, will be confirmed when you check out with PayPal.";
      }
    }

    if (checkoutBtn) {
      checkoutBtn.disabled = cart.length === 0;
    }
    if (checkoutMsg) {
      checkoutMsg.hidden = true;
      checkoutMsg.textContent = "";
    }
  }

  function getFocusable(container) {
    return Array.prototype.slice.call(
      container.querySelectorAll(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
      )
    ).filter(function (el) {
      return !el.hasAttribute("hidden") && el.offsetParent !== null;
    });
  }

  function openCart() {
    if (!drawer) return;
    lastFocus = document.activeElement;
    drawer.hidden = false;
    if (overlay) overlay.hidden = false;
    requestAnimationFrame(function () {
      drawer.classList.add("is-open");
      if (overlay) overlay.classList.add("is-open");
    });
    document.body.classList.add("cart-open");
    cartBtns.forEach(function (btn) {
      btn.setAttribute("aria-expanded", "true");
    });
    var close = drawer.querySelector("[data-cart-close]");
    if (close) close.focus();
  }

  function closeCart() {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    if (overlay) overlay.classList.remove("is-open");
    document.body.classList.remove("cart-open");
    cartBtns.forEach(function (btn) {
      btn.setAttribute("aria-expanded", "false");
    });
    window.setTimeout(function () {
      if (!drawer.classList.contains("is-open")) {
        drawer.hidden = true;
        if (overlay) overlay.hidden = true;
      }
    }, 320);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("nav-open");
  }

  function toggleNav() {
    if (!nav || !navToggle) return;
    var open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("nav-open", open);
  }

  function origin() {
    if (window.location.origin && window.location.origin !== "null") {
      return window.location.origin;
    }
    return "https://sylvanthepellar.com";
  }

  function buildPayPalFields(cart) {
    var business = (config.PAYPAL_BUSINESS || "").trim();
    var fields = {
      cmd: "_cart",
      upload: "1",
      business: business,
      currency_code: config.CURRENCY_CODE || "USD",
      charset: "utf-8",
      no_shipping: "2",
      return: origin() + "/thank-you.html",
      cancel_return: origin() + "/#shop",
    };
    cart.forEach(function (line, i) {
      var p = productMap[line.id];
      var n = i + 1;
      fields["item_name_" + n] = p.name;
      fields["amount_" + n] = Number(p.price).toFixed(2);
      fields["quantity_" + n] = String(line.qty);
      fields["item_number_" + n] = p.id;
    });
    var ship = shippingAmount();
    if (ship > 0) {
      fields.handling_cart = ship.toFixed(2);
    }
    return fields;
  }

  function checkout() {
    var cart = readCart();
    if (!cart.length) return;
    var business = (config.PAYPAL_BUSINESS || "").trim();
    if (!business) {
      if (checkoutMsg) {
        checkoutMsg.hidden = false;
        checkoutMsg.textContent =
          "Checkout isn’t set up yet. The shop still needs a PayPal business email in config.js.";
      }
      return;
    }
    if (checkoutMsg) {
      checkoutMsg.hidden = true;
      checkoutMsg.textContent = "";
    }

    var fields = buildPayPalFields(cart);
    if (typeof console !== "undefined" && console.info) {
      console.info("Sylvan PayPal cart fields", fields);
    }

    var form = document.createElement("form");
    form.method = "POST";
    form.action = config.PAYPAL_ACTION || "https://www.paypal.com/cgi-bin/webscr";
    form.acceptCharset = "UTF-8";
    form.setAttribute("data-paypal-cart", "true");
    Object.keys(fields).forEach(function (name) {
      var input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = fields[name];
      form.appendChild(input);
    });
    document.body.appendChild(form);
    form.submit();
  }

  /* Events */
  if (grid) {
    grid.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-add]");
      if (!btn) return;
      addToCart(btn.getAttribute("data-add"), 1);
    });
  }

  document.querySelectorAll(".filter-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeFilter = btn.getAttribute("data-filter") || "all";
      document.querySelectorAll(".filter-btn").forEach(function (other) {
        var on = other === btn;
        other.classList.toggle("is-active", on);
        other.setAttribute("aria-selected", on ? "true" : "false");
      });
      renderProducts();
    });
  });

  if (itemsEl) {
    itemsEl.addEventListener("click", function (event) {
      var remove = event.target.closest("[data-remove]");
      if (remove) {
        removeFromCart(remove.getAttribute("data-remove"));
        return;
      }
      var deltaBtn = event.target.closest("[data-qty-delta]");
      if (!deltaBtn) return;
      var id = deltaBtn.getAttribute("data-id");
      var delta = parseInt(deltaBtn.getAttribute("data-qty-delta"), 10);
      var cart = readCart();
      var line = cart.find(function (item) {
        return item.id === id;
      });
      if (!line) return;
      setQty(id, line.qty + delta);
    });
  }

  cartBtns.forEach(function (btn) {
    btn.addEventListener("click", openCart);
  });
  closeBtns.forEach(function (btn) {
    btn.addEventListener("click", closeCart);
  });
  if (overlay) overlay.addEventListener("click", closeCart);
  if (checkoutBtn) checkoutBtn.addEventListener("click", checkout);

  if (navToggle) navToggle.addEventListener("click", toggleNav);
  if (nav) {
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (drawer && drawer.classList.contains("is-open")) closeCart();
      closeNav();
      return;
    }
    if (
      event.key === "Tab" &&
      drawer &&
      drawer.classList.contains("is-open")
    ) {
      var list = getFocusable(drawer);
      if (!list.length) return;
      var first = list[0];
      var last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  renderProducts();
  renderCart();

  /* Exposed for QA / debugging. */
  window.SylvanShop = {
    addToCart: addToCart,
    setQty: setQty,
    removeFromCart: removeFromCart,
    readCart: readCart,
    buildPayPalFields: buildPayPalFields,
    openCart: openCart,
    closeCart: closeCart,
  };
})();
