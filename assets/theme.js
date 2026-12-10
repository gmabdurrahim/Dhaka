/* Dhaka theme global behaviour: header, drawers, cart and product forms. */
(() => {
  'use strict';

  const root = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  let toastTimer;

  function showToast(message, isError = false) {
    const toast = $('#CartToast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.toggle('is-error', isError);
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3500);
  }

  function updateCartCount(count) {
    $$('[data-cart-count]').forEach((element) => {
      element.textContent = count;
      element.hidden = count === 0;
    });
  }

  async function fetchCart() {
    const response = await fetch(`${root}cart.js`, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Cart could not be loaded');
    return response.json();
  }

  async function refreshCartDrawer(open = false) {
    const sectionResponse = await fetch(`${root}?sections=cart-drawer`, {
      headers: { Accept: 'application/json' },
    });
    const cart = await fetchCart();

    if (sectionResponse.ok) {
      const sections = await sectionResponse.json();
      const html = sections['cart-drawer'];
      const wrapper = document.getElementById('shopify-section-cart-drawer');
      if (html && wrapper) {
        wrapper.innerHTML = html;
        if (open) {
          const dialog = document.getElementById('CartDrawer');
          if (dialog) dialog.showModal();
        }
      }
    }

    updateCartCount(cart.item_count);
  }

  function openCartDrawer() {
    const dialog = document.getElementById('CartDrawer');
    if (dialog) {
      dialog.showModal();
    } else {
      window.location.href = `${root}cart`;
    }
  }

  function setLoading(button, loading) {
    if (!button) return;
    button.classList.toggle('is-loading', loading);
    button.disabled = loading;
  }

  /* Header and drawers */
  document.addEventListener('click', (event) => {
    const openCart = event.target.closest('[data-cart-drawer-open]');
    if (openCart) {
      event.preventDefault();
      openCartDrawer();
      return;
    }

    if (event.target.closest('[data-cart-drawer-close]')) {
      const dialog = document.getElementById('CartDrawer');
      if (dialog) dialog.close();
      return;
    }

    if (event.target.closest('[data-menu-open]')) {
      const dialog = document.getElementById('MenuDrawer');
      if (dialog) dialog.showModal();
      return;
    }

    if (event.target.closest('[data-menu-close]')) {
      const dialog = document.getElementById('MenuDrawer');
      if (dialog) dialog.close();
      return;
    }

    if (event.target.closest('[data-search-open]')) {
      const dialog = document.getElementById('SearchDialog');
      if (dialog) {
        dialog.showModal();
        const input = $('.search-dialog__input', dialog);
        if (input) window.setTimeout(() => input.focus(), 50);
      }
      return;
    }

    if (event.target.closest('[data-search-close]')) {
      const dialog = document.getElementById('SearchDialog');
      if (dialog) dialog.close();
      return;
    }

    const dropdownToggle = event.target.closest('[data-dropdown-toggle]');
    if (dropdownToggle) {
      const item = dropdownToggle.closest('.site-header__nav-item');
      const isOpen = item.classList.toggle('is-open');
      dropdownToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      return;
    }

    if (!event.target.closest('.site-header__nav-item')) {
      $$('.site-header__nav-item.is-open').forEach((item) => {
        item.classList.remove('is-open');
        const toggle = $('[data-dropdown-toggle]', item);
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
      });
    }
  });

  $$('dialog').forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  /* Header shadow */
  const header = $('[data-header]');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Quantity selectors */
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-qty-change]');
    if (!button) return;
    const wrapper = button.closest('[data-quantity]');
    const input = wrapper && $('.quantity__input', wrapper);
    if (!input) return;
    const current = Number(input.value) || 1;
    const minimum = Number(input.min) || 1;
    const next = Math.max(minimum, current + Number(button.dataset.qtyChange));
    input.value = next;
  });

  /* Cart line changes */
  async function changeCartLine(line, quantity) {
    const response = await fetch(`${root}cart/change.js`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ line, quantity }),
    });
    if (!response.ok) {
      showToast('Could not update your cart. Please try again.', true);
      return;
    }
    const insideDrawer = Boolean(document.querySelector('#CartDrawer [data-cart-item]'));
    if (document.body.dataset.template === 'cart' || !insideDrawer) {
      window.location.reload();
      return;
    }
    await refreshCartDrawer(true);
  }

  document.addEventListener('click', (event) => {
    const qtyButton = event.target.closest('[data-cart-qty]');
    if (qtyButton) {
      const item = qtyButton.closest('[data-cart-item]');
      if (!item) return;
      const valueElement = $('[data-cart-qty-value]', item);
      const current = Number(valueElement && valueElement.textContent) || 1;
      const next = Math.max(0, current + Number(qtyButton.dataset.cartQty));
      changeCartLine(Number(item.dataset.line), next);
      return;
    }

    const removeButton = event.target.closest('[data-cart-remove]');
    if (removeButton) {
      const item = removeButton.closest('[data-cart-item]');
      if (item) changeCartLine(Number(item.dataset.line), 0);
    }
  });

  /* Add to cart with AJAX */
  document.addEventListener('submit', async (event) => {
    const form = event.target.closest('form[data-ajax-cart]');
    if (!form) return;
    event.preventDefault();

    const button = $('[type="submit"]', form);
    setLoading(button, true);

    try {
      const response = await fetch(`${root}cart/add.js`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      const result = await response.json();

      if (!response.ok) {
        showToast(result.description || result.message || 'Could not add this item.', true);
        return;
      }

      await refreshCartDrawer(true);
    } catch (error) {
      showToast('Could not add this item. Please try again.', true);
    } finally {
      setLoading(button, false);
    }
  });

  /* Product variant picker */
  if (!customElements.get('variant-picker')) {
    class VariantPicker extends HTMLElement {
      connectedCallback() {
        const json = $('[data-variant-json]', this);
        if (!json) return;
        this.variants = JSON.parse(json.textContent);
        this.selects = $$('[data-variant-select]', this);
        this.selects.forEach((select) => select.addEventListener('change', () => this.update()));
        this.update();
      }

      update() {
        if (!this.selects.length) return;

        const selected = this.selects.map((select) => select.value);
        const variant = this.variants.find(
          (candidate) =>
            candidate.options.length === selected.length &&
            candidate.options.every((option, index) => option === selected[index])
        );

        const addButton = $('[data-add-to-cart]', this);
        const priceWrap = $('[data-price-wrapper]', this);

        if (!variant) {
          if (addButton) {
            addButton.disabled = true;
            addButton.textContent = addButton.dataset.unavailableLabel || 'Unavailable';
          }
          return;
        }

        $$('[data-variant-id]', this).forEach((input) => {
          input.value = variant.id;
        });

        const price = $('[data-price-current]', this);
        if (price) price.textContent = variant.price;

        const compare = $('[data-price-compare]', this);
        if (compare) {
          if (variant.compare_at) {
            compare.textContent = variant.compare_at;
            compare.hidden = false;
          } else {
            compare.hidden = true;
          }
        }

        if (priceWrap) priceWrap.classList.toggle('is-on-sale', Boolean(variant.compare_at));

        if (addButton) {
          addButton.disabled = !variant.available;
          addButton.textContent = variant.available
            ? addButton.dataset.addLabel || 'Add to cart'
            : addButton.dataset.soldOutLabel || 'Sold out';
        }

        if (variant.url) {
          window.history.replaceState({}, '', variant.url);
        }
      }
    }

    customElements.define('variant-picker', VariantPicker);
  }

  /* Product gallery */
  $$('[data-product-gallery]').forEach((gallery) => {
    const items = $$('[data-media-item]', gallery);
    const thumbnails = $$('[data-media-target]', gallery);

    thumbnails.forEach((thumbnail) => {
      thumbnail.addEventListener('click', () => {
        const target = thumbnail.dataset.mediaTarget;
        items.forEach((item) => item.classList.toggle('is-active', item.dataset.mediaItem === target));
        thumbnails.forEach((item) => item.classList.toggle('is-active', item === thumbnail));
      });
    });
  });

  /* Collection sorting */
  const sortBy = $('[data-sort-by]');
  if (sortBy) {
    sortBy.addEventListener('change', () => {
      const url = new URL(window.location.href);
      url.searchParams.set('sort_by', sortBy.value);
      url.searchParams.delete('page');
      window.location.href = url.toString();
    });
  }

  /* Auto submit filter forms */
  $$('[data-filter-form]').forEach((form) => {
    form.addEventListener('change', () => form.submit());
  });
})();
