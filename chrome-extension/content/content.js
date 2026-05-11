/**
 * Content Script for Product Extraction
 * Runs on Amazon and Flipkart pages
 */

const AMAZON_DOMAINS = ['amazon.com', 'amazon.in'];
const FLIPKART_DOMAINS = ['flipkart.com'];

/**
 * Detect which platform we're on
 */
function detectPlatform() {
  const hostname = window.location.hostname;
  if (AMAZON_DOMAINS.some(d => hostname.includes(d))) return 'amazon';
  if (FLIPKART_DOMAINS.some(d => hostname.includes(d))) return 'flipkart';
  return null;
}

/**
 * Extract product details from Amazon page
 */
function extractAmazonProduct() {
  try {
    const productName = document.querySelector('h1 span')?.textContent?.trim() || 'Unknown';
    const priceText = document.querySelector('.a-price-whole')?.textContent || '0';
    const price = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 0;
    const ratingText = document.querySelector('[data-a-icon-star] span')?.textContent || '0';
    const rating = parseFloat(ratingText.split(' ')[0]) || 0;
    const reviewCount = document.querySelector('[data-hook="see-all-reviews-link"] span')?.textContent || '0';
    const imageUrl = document.querySelector('img.a-dynamic-image')?.src || '';
    const productUrl = window.location.href;
    const availability = document.querySelector('.availability')?.textContent?.includes('In Stock') ? 'in-stock' : 'out-of-stock';

    return {
      platform: 'amazon',
      productName,
      price,
      rating,
      reviewCount: parseInt(reviewCount) || 0,
      imageUrl,
      productUrl,
      availability,
      extractedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error('[Content] Error extracting Amazon product:', error);
    return null;
  }
}

/**
 * Extract product details from Flipkart page
 */
function extractFlipkartProduct() {
  try {
    const productName = document.querySelector('span.VU-ZEz')?.textContent?.trim() || 'Unknown';
    const priceText = document.querySelector('div._30jeq3')?.textContent || '0';
    const price = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 0;
    const ratingText = document.querySelector('div._3LWZlK')?.textContent || '0';
    const rating = parseFloat(ratingText.split(' ')[0]) || 0;
    const reviewCount = document.querySelector('span._2_R_DZ')?.textContent || '0';
    const imageUrl = document.querySelector('img.DByg4q')?.src || '';
    const productUrl = window.location.href;
    const availability = document.querySelector('button._2KpZ6l[disabled]') ? 'out-of-stock' : 'in-stock';

    return {
      platform: 'flipkart',
      productName,
      price,
      rating,
      reviewCount: parseInt(reviewCount) || 0,
      imageUrl,
      productUrl,
      availability,
      extractedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error('[Content] Error extracting Flipkart product:', error);
    return null;
  }
}

/**
 * Extract product from current page
 */
function extractProduct() {
  const platform = detectPlatform();
  let product = null;

  if (platform === 'amazon') {
    product = extractAmazonProduct();
  } else if (platform === 'flipkart') {
    product = extractFlipkartProduct();
  }

  if (product) {
    console.log('[Content] Product extracted:', product);
    // Send to background script
    chrome.runtime.sendMessage({
      type: 'PRODUCT_EXTRACTED',
      data: product
    }).catch(err => console.log('[Content] Background not ready:', err.message));
  }
}

/**
 * Use MutationObserver to detect page changes
 */
function setupMutationObserver() {
  const observer = new MutationObserver((mutations) => {
    // Check if main product content changed
    const relevantChange = mutations.some(mutation => {
      return mutation.type === 'childList' && 
             (mutation.target.classList?.contains('a-dynamic-image') ||
              mutation.target.classList?.contains('DByg4q'));
    });

    if (relevantChange) {
      setTimeout(extractProduct, 500); // Debounce
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: false,
    characterData: false
  });
}

/**
 * Listen for messages from background/popup
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_PRODUCT') {
    const platform = detectPlatform();
    let product = null;

    if (platform === 'amazon') {
      product = extractAmazonProduct();
    } else if (platform === 'flipkart') {
      product = extractFlipkartProduct();
    }

    sendResponse({ product });
  }

  if (request.type === 'INJECT_WIDGET') {
    injectFloatingWidget();
    sendResponse({ success: true });
  }
});

/**
 * Inject floating compare widget on page
 */
function injectFloatingWidget() {
  // Create widget container
  const widget = document.createElement('div');
  widget.id = 'productmatch-widget';
  widget.innerHTML = `
    <div style="
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 16px 20px;
      border-radius: 50px;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(0,0,0,0.2);
      font-weight: bold;
      z-index: 9999;
      user-select: none;
      transition: transform 0.2s;
    " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
      🔍 Compare Price
    </div>
  `;

  widget.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'WIDGET_CLICKED' });
  });

  document.body.appendChild(widget);
  console.log('[Content] Floating widget injected');
}

// Extract product on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    extractProduct();
    setupMutationObserver();
    injectFloatingWidget();
  });
} else {
  extractProduct();
  setupMutationObserver();
  injectFloatingWidget();
}
