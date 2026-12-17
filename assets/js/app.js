
/*
 * ROMEX storefront state and Supabase product access.
 * Women-only storefront.
 * Orders are completed through WhatsApp.
 */

(function initializeRomexStore() {
  const baseProducts = window.ROMEX_PRODUCTS || [];
  const cartKey = 'romex_cart_v2';
  const whatsappNumber = '9779746878973';

  let products = [...baseProducts];
  let readyPromise = null;
  let cloudRefreshPromise = null;

  function format(number) {
    return `Rs. ${Number(number || 0).toLocaleString('en-NP')}`;
  }

  // Match cloud products with bundled products.
  function findLocalProduct(product, localProducts) {
    return localProducts.find((local) =>
      String(local.id) === String(product.id)
    ) || localProducts.find((local) =>
      local.code &&
      product.code &&
      String(local.code).toLowerCase() ===
        String(product.code).toLowerCase()
    );
  }

  // Preserve local images when cloud images are missing.
  function mergeProduct(product, localProduct) {
    const cloudImages = Array.isArray(product.images)
      ? product.images.filter(
          (image) => typeof image === 'string' && image.trim()
        )
      : [];

    const localImages = Array.isArray(localProduct?.images)
      ? localProduct.images.filter(
          (image) => typeof image === 'string' && image.trim()
        )
      : [];

    return {
      ...localProduct,
      ...product,
      gender: 'women',
      images: ['R-11', 'R-12', 'R-14', 'R-15'].includes(String(product.code || '').toUpperCase()) && localImages.length
        ? localImages
        : (cloudImages.length ? cloudImages : localImages),
      specs: product.specs || localProduct?.specs || {}
    };
  }

  // Render the bundled catalogue immediately; refresh cloud data in the background.
  function refreshCloudCatalog() {
    if (cloudRefreshPromise || !window.RomexCloud?.ready || !window.RomexCloud?.client) {
      return cloudRefreshPromise;
    }

    cloudRefreshPromise = (async () => {
      let timeoutId;

      try {
        const cloudRequest = window.RomexCloud.client
          .from('products')
          .select('*')
          .eq('active', true)
          .order('featured', { ascending: false })
          .order('created_at', { ascending: true });

        const result = await Promise.race([
          cloudRequest,
          new Promise((resolve) => {
            timeoutId = setTimeout(() => {
              resolve({ data: null, error: { message: 'catalog timeout' } });
            }, 5000);
          })
        ]);

        if (!result.error && Array.isArray(result.data)) {
          const mergedProducts = result.data.map((product) => {
            const localProduct = findLocalProduct(product, baseProducts);
            return mergeProduct(product, localProduct);
          });

          if (mergedProducts.length) {
            products = mergedProducts.map((product) => ({
              ...product,
              gender: 'women',
              images: Array.isArray(product.images) ? product.images : []
            }));
            updateCartCount();
            window.dispatchEvent(new CustomEvent('romex:catalog-updated', {
              detail: { products }
            }));
          }
        } else if (result.error) {
          console.warn('ROMEX cloud catalog unavailable; using bundled products.', result.error);
        }
      } catch (error) {
        console.warn('ROMEX cloud product refresh failed; using bundled products.', error);
      } finally {
        clearTimeout(timeoutId);
      }
    })();

    return cloudRefreshPromise;
  }

  function load() {
    if (!readyPromise) {
      products = baseProducts.map((product) => ({
        ...product,
        gender: 'women',
        images: Array.isArray(product.images) ? product.images : []
      }));
      updateCartCount();
      readyPromise = Promise.resolve(products);
      refreshCloudCatalog();
    }

    return readyPromise;
  }

  function cart() {
    try {
      return JSON.parse(
        localStorage.getItem(cartKey) || '[]'
      );
    } catch (error) {
      console.warn('ROMEX cart could not be loaded.', error);
      return [];
    }
  }

  function setCart(items) {
    localStorage.setItem(cartKey, JSON.stringify(items));
    updateCartCount();
  }

  function get(id) {
    return products.find(
      (product) => String(product.id) === String(id)
    );
  }

  function add(id) {
    const product = get(id);

    if (!product || product.stock < 1) {
      return false;
    }

    const items = cart();
    const row = items.find(
      (item) => String(item.id) === String(id)
    );

    if (row) {
      row.qty = Math.min(
        row.qty + 1,
        product.stock
      );
    } else {
      items.push({ id: product.id, qty: 1 });
    }

    setCart(items);
    return true;
  }

  function remove(id) {
    setCart(
      cart().filter(
        (item) => String(item.id) !== String(id)
      )
    );
  }

  function change(id, quantity) {
    const product = get(id);
    const items = cart();
    const row = items.find(
      (item) => String(item.id) === String(id)
    );

    if (!row || !product) {
      return;
    }

    if (quantity <= 0) {
      remove(id);
      return;
    }

    row.qty = Math.min(
      Number(quantity),
      product.stock
    );

    setCart(items);
  }

  function updateCartCount() {
    document.querySelectorAll('[data-cart-count]').forEach(
      (element) => {
        element.textContent = cart().reduce(
          (total, item) => total + Number(item.qty || 0),
          0
        );
      }
    );
  }

  function subtotal() {
    return cart().reduce((total, item) => {
      return total +
        (get(item.id)?.price || 0) * item.qty;
    }, 0);
  }

  function productPageUrl(product) {
    return new URL(
      `product.html?id=${encodeURIComponent(product.id)}`,
      window.location.href
    ).href;
  }

  function productImageUrl(product) {
    const image = product.images?.[0];

    if (!image) {
      return '';
    }

    try {
      return new URL(image, document.baseURI).href;
    } catch (error) {
      return '';
    }
  }

  function whatsappOrder(product, quantity = 1) {
    if (!product) {
      return false;
    }

    const message = [
      'Hello ROMEX Watch Nepal, I want to order this watch.',
      '',
      `Product: ${product.name}`,
      `Code: ${product.code || '—'}`,
      `Price: ${format(product.price)}`,
      `Quantity: ${quantity}`,
      '',
      `Product page: ${productPageUrl(product)}`,
      `Product image: ${productImageUrl(product)}`,
      '',
      'Please confirm availability and send me the payment/order instructions here on WhatsApp.'
    ].join('\n');

    const url =
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    window.open(url, '_blank', 'noopener');

    return true;
  }

  function whatsappCartOrder() {
    const items = cart();

    if (!items.length) {
      return false;
    }

    const lines = [
      'Hello ROMEX Watch Nepal, I want to order these watches.',
      ''
    ];

    let total = 0;

    items.forEach((item, index) => {
      const product = get(item.id);

      if (!product) {
        return;
      }

      const lineTotal = product.price * item.qty;
      total += lineTotal;

      lines.push(
        `${index + 1}. ${product.name} (${product.code || '—'})`,
        `   Quantity: ${item.qty}`,
        `   Price: ${format(product.price)}`,
        `   Product page: ${productPageUrl(product)}`,
        `   Product image: ${productImageUrl(product)}`,
        ''
      );
    });

    lines.push(
      `Estimated total: ${format(total)}`,
      '',
      'Please confirm availability and send me the payment/order instructions here on WhatsApp.'
    );

    const url =
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;

    window.open(url, '_blank', 'noopener');

    return true;
  }

  window.RomexStore = {
    ready: load,
    format,
    cart,
    setCart,
    get,
    add,
    remove,
    change,
    updateCartCount,
    subtotal,
    whatsappOrder,
    whatsappCartOrder,

    get products() {
      return products;
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    load();
  });

})();
