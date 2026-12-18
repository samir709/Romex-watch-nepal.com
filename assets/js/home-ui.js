
/*
 * ROMEX homepage interactions.
 * Women-only storefront.
 * Includes image fallback and retry handling.
 */

RomexStore.ready().then(() => {
  const grid = document.getElementById('product-grid');
  const previous = document.getElementById('product-prev');
  const next = document.getElementById('product-next');
  const greenGrid = document.getElementById('green-product-grid');
  const greenPrevious = document.getElementById('green-prev');
  const greenNext = document.getElementById('green-next');

  if (!grid) return;

  let displayedProducts = [];

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);
  }

  function collectionOf(product) {
    const explicit = String(product.collection || '')
      .toLowerCase().trim();

    if (['R-14', 'R-17', 'R-18', 'R-22', 'R-24'].includes(String(product.code || '').toUpperCase())) return 'green';
    if (explicit.includes('green')) return 'green';
    if (explicit.includes('rose')) return 'rose';
    if (explicit.includes('silver')) return 'silver';
    if (explicit.includes('gold')) return 'gold';

    const text = `${product.name || ''} ${
      product.specs?.Strap || ''
    } ${product.specs?.Dial || ''}`.toLowerCase();

    if (text.includes('rose')) return 'rose';
    if (text.includes('silver')) return 'silver';

    return 'gold';
  }

  function priceMarkup(product) {
    if (Number(product.discount) > 0) {
      return `
        <span class="sale">-${Number(product.discount)}%</span>
        <span class="now">${RomexStore.format(product.price)}</span>
        <span class="mrp">M.R.P.: <s>${RomexStore.format(product.mrp)}</s></span>
      `;
    }

    return `<span class="now">${RomexStore.format(product.price)}</span>`;
  }

  function cardMarkup(product, index) {
    const images = Array.isArray(product.images)
      ? product.images.filter(
          image => typeof image === 'string' && image.trim()
        )
      : [];

    const firstImage = images[0] || '';

    return `
      <article class="card product-rail-card">
        <a class="card-image"
           style="${product.code === 'R-07' ? 'background:#000' : ''}"
           href="product.html?id=${encodeURIComponent(product.id)}">

          <img
            src="${escapeHTML(firstImage)}"
            alt="${escapeHTML(product.name || 'ROMEX Watch')}"
            data-product-index="${index}"
            data-image-index="0"
            loading="lazy"
            fetchpriority="low"
            decoding="async">
        </a>

        <div class="card-info">
          <div class="card-code">
            ${escapeHTML(product.code || '')}
          </div>

          <div class="card-title">
            ${escapeHTML(product.name || 'ROMEX Watch')}
          </div>

          <div class="price">
            ${priceMarkup(product)}
          </div>

          <a class="card-link"
             href="product.html?id=${encodeURIComponent(product.id)}">
            Discover watch
          </a>
        </div>
      </article>
    `;
  }

  function setupImageFallbacks() {
    grid.querySelectorAll('img[data-product-index]').forEach(img => {
      img.addEventListener('error', function handleImageError() {
        const productIndex = Number(img.dataset.productIndex);
        const product = displayedProducts[productIndex];

        if (!product) {
          img.style.visibility = 'hidden';
          return;
        }

        const images = Array.isArray(product.images)
          ? product.images.filter(
              image => typeof image === 'string' && image.trim()
            )
          : [];

        let imageIndex = Number(img.dataset.imageIndex || 0);

        // Try the next available product image.
        imageIndex++;

        if (imageIndex < images.length) {
          img.dataset.imageIndex = String(imageIndex);

          img.src = new URL(
            images[imageIndex],
            document.baseURI
          ).href;

          return;
        }

        // Retry the first image once if no alternative exists.
        if (img.dataset.retried !== 'true' && images.length) {
          img.dataset.retried = 'true';

          const retryURL = new URL(
            images[0],
            document.baseURI
          );

          retryURL.searchParams.set(
            '_romex_retry',
            String(Date.now())
          );

          img.src = retryURL.href;
          return;
        }

        // Prevent a broken-image icon.
        img.style.visibility = 'hidden';

        console.warn(
          'ROMEX image failed to load:',
          product.name,
          images
        );
      });
    });
  }

  function renderGreenCollection() {
    if (!greenGrid) return;
    const greenProducts = [...RomexStore.products]
      .filter(product => product.gender === 'women' && collectionOf(product) === 'green')
      .sort((a, b) => Number(b.featured) - Number(a.featured)
        || String(a.code || '').localeCompare(String(b.code || '')));

    greenGrid.innerHTML = greenProducts.length
      ? greenProducts.map(cardMarkup).join('')
      : '<div class="collection-empty">Green dial watches will appear here soon.</div>';

    updateGreenArrows();
  }

  function updateGreenArrows() {
    if (!greenGrid) return;
    const maxScroll = greenGrid.scrollWidth - greenGrid.clientWidth;
    if (greenPrevious) greenPrevious.disabled = greenGrid.scrollLeft <= 4;
    if (greenNext) greenNext.disabled = maxScroll <= 4 || greenGrid.scrollLeft >= maxScroll - 4;
  }

  function render() {
    displayedProducts = [...RomexStore.products]
      .filter(product => product.gender === 'women' && product.active !== false)
      .sort((a, b) => Number(String(a.code || '').replace(/\D/g, '')) - Number(String(b.code || '').replace(/\D/g, '')));

    grid.innerHTML = displayedProducts.length
      ? displayedProducts.map(cardMarkup).join('')
      : '<div class="collection-empty">No timepieces in this selection yet.</div>';

    setupImageFallbacks();

    grid.scrollLeft = 0;
    updateArrows();
  }

  function updateArrows() {
    const maxScroll = grid.scrollWidth - grid.clientWidth;

    if (previous) {
      previous.disabled = grid.scrollLeft <= 4;
    }

    if (next) {
      next.disabled =
        maxScroll <= 4 ||
        grid.scrollLeft >= maxScroll - 4;
    }
  }

  function scrollByGroup(direction) {
    const maxScroll = Math.max(0, grid.scrollWidth - grid.clientWidth);
    const target = Math.min(maxScroll, Math.max(0, grid.scrollLeft + direction * grid.clientWidth));
    grid.scrollTo({ left: target, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-collection]').forEach(button => {
    button.addEventListener('click', () => {
      const collection = button.dataset.collection;

      if (collection === 'green') {
        document.getElementById('green-dial-products')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
        return;
      }

      window.location.href =
        `collection.html?collection=${encodeURIComponent(collection)}`;
    });
  });

  previous?.addEventListener('click', () => {
    scrollByGroup(-1);
  });

  next?.addEventListener('click', () => {
    scrollByGroup(1);
  });

  grid.addEventListener('scroll', updateArrows, {
    passive: true
  });

  greenPrevious?.addEventListener('click', () => {
    greenGrid.scrollBy({ left: -greenGrid.clientWidth, behavior: 'smooth' });
  });
  greenNext?.addEventListener('click', () => {
    greenGrid.scrollBy({ left: greenGrid.clientWidth, behavior: 'smooth' });
  });
  greenGrid?.addEventListener('scroll', updateGreenArrows, { passive: true });

  window.addEventListener('resize', () => {
    updateArrows();
    updateGreenArrows();
  });

  render();
  renderGreenCollection();
  window.addEventListener('romex:catalog-updated', () => {
    render();
    renderGreenCollection();
  });
});
