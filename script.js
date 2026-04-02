const appState = {
  cartCount: 0,
  cartTotal: 0,
  orderCount: 2,
  orderTotal: 18.48,
  toastTimer: null
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

function markActiveNav() {
  const currentPage = document.body.dataset.page;
  document.querySelectorAll(".main-nav a, .mobile-nav a").forEach((link) => {
    const href = link.getAttribute("href");
    if (!href) {
      return;
    }
    const normalized = href.replace(".html", "");
    const pageName = normalized === "index" ? "home" : normalized;
    if (pageName === currentPage) {
      link.classList.add("is-active");
    }
  });
}

function syncCartLabels() {
  const countLabel = `${appState.cartCount} ${appState.cartCount === 1 ? "item" : "items"}`;
  const totalLabel = `${currency.format(appState.cartTotal)} total`;

  document.querySelectorAll("[data-cart-count]").forEach((node) => {
    node.textContent = countLabel;
  });

  document.querySelectorAll("[data-cart-total]").forEach((node) => {
    node.textContent = totalLabel;
  });
}

function syncOrderLabels() {
  const orderItemsLabel = `${appState.orderCount} ${appState.orderCount === 1 ? "item" : "items"}`;
  const orderTotalLabel = `${currency.format(appState.orderTotal)} estimated total`;

  document.querySelectorAll("[data-order-items]").forEach((node) => {
    node.textContent = orderItemsLabel;
  });

  document.querySelectorAll("[data-order-total]").forEach((node) => {
    node.textContent = orderTotalLabel;
  });
}

function showToast(message) {
  const toast = document.querySelector("[data-toast]");
  if (!toast) {
    return;
  }

  toast.textContent = message;
  toast.classList.add("is-visible");

  window.clearTimeout(appState.toastTimer);
  appState.toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2200);
}

function initCookieBar() {
  const cookieBar = document.querySelector("[data-cookie-bar]");
  if (!cookieBar) {
    return;
  }

  const accepted = window.localStorage.getItem("bk-cookie-choice");
  if (accepted) {
    cookieBar.classList.add("is-hidden");
  }

  cookieBar.querySelectorAll("[data-cookie]").forEach((button) => {
    button.addEventListener("click", () => {
      const mode = button.dataset.cookie;
      const message = mode === "accept" ? "Cookies accepted. Personalised deals enabled." : "Cookie preferences saved with limited personalisation.";
      window.localStorage.setItem("bk-cookie-choice", mode);
      cookieBar.classList.add("is-hidden");
      showToast(message);
    });
  });
}

function initYearStamp() {
  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = new Date().getFullYear();
  });
}

function initScrollState() {
  const header = document.querySelector(".site-header");
  if (!header) {
    return;
  }

  const setHeaderState = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  setHeaderState();
  window.addEventListener("scroll", setHeaderState, { passive: true });
}

function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) {
    return;
  }

  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  items.forEach((item) => observer.observe(item));
}

function initMenuFilters() {
  const filterGroups = document.querySelectorAll('[data-filter-group="menu"]');
  if (!filterGroups.length) {
    return;
  }

  const cards = document.querySelectorAll(".menu-card");

  filterGroups.forEach((group) => {
    group.querySelectorAll("[data-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        group.querySelectorAll("[data-filter]").forEach((item) => item.classList.remove("is-active"));
        button.classList.add("is-active");

        const selected = button.dataset.filter;
        cards.forEach((card) => {
          const shouldShow = selected === "all" || card.dataset.category === selected;
          card.classList.toggle("is-hidden", !shouldShow);
        });
      });
    });
  });
}

function initLocationFilters() {
  const groups = document.querySelectorAll('[data-filter-group="locations"]');
  if (!groups.length) {
    return;
  }

  const cards = document.querySelectorAll(".location-item");

  groups.forEach((group) => {
    group.querySelectorAll("[data-loc-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        group.querySelectorAll("[data-loc-filter]").forEach((item) => item.classList.remove("is-active"));
        button.classList.add("is-active");

        const selected = button.dataset.locFilter;
        cards.forEach((card) => {
          const tags = card.dataset.tags || "";
          const shouldShow = selected === "all" || tags.includes(selected);
          card.classList.toggle("is-hidden", !shouldShow);
        });
      });
    });
  });
}

function initCountdowns() {
  const timers = document.querySelectorAll(".countdown[data-expiry]");
  if (!timers.length) {
    return;
  }

  const tick = () => {
    const now = Date.now();

    timers.forEach((timer) => {
      const expiry = new Date(timer.dataset.expiry).getTime();
      const remaining = Math.max(0, expiry - now);
      const hours = Math.floor(remaining / 3600000);
      const minutes = Math.floor((remaining % 3600000) / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);

      timer.textContent = [hours, minutes, seconds]
        .map((value) => String(value).padStart(2, "0"))
        .join(":");
    });
  };

  tick();
  window.setInterval(tick, 1000);
}

function addCartItem(name, price) {
  appState.cartCount += 1;
  appState.cartTotal += price;
  syncCartLabels();
  showToast(`${name} added to your menu cart.`);
}

function addOrderItem(name, price) {
  appState.orderCount += 1;
  appState.orderTotal += price;
  syncOrderLabels();
  showToast(`${name} added to checkout.`);
}

function initCartTriggers() {
  document.querySelectorAll(".add-trigger").forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.dataset.item || "Item";
      const price = Number(button.dataset.price || 0);
      addCartItem(name, price);
    });
  });

  document.querySelectorAll(".order-trigger").forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.dataset.item || "Item";
      const price = Number(button.dataset.price || 0);
      addOrderItem(name, price);
      button.classList.add("is-active");
      button.textContent = "Added";
    });
  });
}

function initServiceToggles() {
  const groups = document.querySelectorAll('[data-toggle-group="service"]');
  if (!groups.length) {
    return;
  }

  groups.forEach((group) => {
    group.querySelectorAll("[data-value]").forEach((button) => {
      button.addEventListener("click", () => {
        group.querySelectorAll("[data-value]").forEach((item) => item.classList.remove("is-active"));
        button.classList.add("is-active");
        showToast(`${button.dataset.value} selected for this order.`);
      });
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  markActiveNav();
  initYearStamp();
  initCookieBar();
  initScrollState();
  initReveal();
  initMenuFilters();
  initLocationFilters();
  initCountdowns();
  initCartTriggers();
  initServiceToggles();
  syncCartLabels();
  syncOrderLabels();
});
