/**
 * Extension Popup Script
 * Handles UI interactions and API communication
 */

const API_URL = 'http://localhost:8000';

// DOM Elements
const loading = document.getElementById('loading');
const productCard = document.getElementById('productCard');
const results = document.getElementById('results');
const noProduct = document.getElementById('noProduct');
const error = document.getElementById('error');
const compareBtn = document.getElementById('compareBtn');
const bookmarkBtn = document.getElementById('bookmarkBtn');
const backBtn = document.getElementById('backBtn');
const retryBtn = document.getElementById('retryBtn');

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  await loadProduct();
});

/**
 * Load product from current page
 */
async function loadProduct() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Request product from content script
    chrome.tabs.sendMessage(tab.id, { type: 'GET_PRODUCT' }, (response) => {
      if (chrome.runtime.lastError) {
        console.log('Content script not loaded, trying background script...');
        chrome.runtime.sendMessage(
          { type: 'GET_CURRENT_PRODUCT' },
          (response) => handleProductResponse(response?.product)
        );
      } else {
        handleProductResponse(response?.product);
      }
    });
  } catch (error) {
    console.error('Error loading product:', error);
    showError('Failed to load product information');
  }
}

/**
 * Handle product response
 */
function handleProductResponse(product) {
  loading.classList.add('hidden');

  if (!product) {
    noProduct.classList.remove('hidden');
    return;
  }

  // Populate product details
  document.getElementById('productName').textContent = product.productName;
  document.getElementById('productPrice').textContent = `₹${product.price.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  document.getElementById('productRating').textContent = `⭐ ${product.rating || 0}`;
  document.getElementById('productImage').src = product.imageUrl;
  document.getElementById('platformBadge').textContent = product.platform.toUpperCase();
  document.getElementById('availabilityBadge').textContent = 
    product.availability === 'in-stock' ? '✓ In Stock' : '✗ Out of Stock';
  
  productCard.classList.remove('hidden');

  // Setup button handlers
  compareBtn.addEventListener('click', () => findMatches(product));
  bookmarkBtn.addEventListener('click', () => saveProduct(product));
}

/**
 * Find matching products
 */
async function findMatches(product) {
  compareBtn.disabled = true;
  compareBtn.textContent = '🔄 Searching...';

  try {
    const response = await fetch(`${API_URL}/api/matches/find`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        sourceProductId: product.productUrl,
        targetPlatform: product.platform === 'amazon' ? 'flipkart' : 'amazon'
      })
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const matches = await response.json();
    displayMatches(product, matches);
    productCard.classList.add('hidden');
    results.classList.remove('hidden');
  } catch (error) {
    console.error('Error finding matches:', error);
    showError('Failed to find matching products. Make sure backend is running.');
  } finally {
    compareBtn.disabled = false;
    compareBtn.textContent = '🔍 Find Cheaper Alternatives';
  }
}

/**
 * Display matching products
 */
function displayMatches(sourceProduct, matchesData) {
  const matchList = document.getElementById('matchList');
  matchList.innerHTML = '';

  if (!matchesData.matches || matchesData.matches.length === 0) {
    matchList.innerHTML = '<p class="text-gray-400 text-center py-6">No matching products found</p>';
    return;
  }

  matchesData.matches.forEach((match, index) => {
    const product = match.product;
    const savings = sourceProduct.price - product.price;
    const savingsPercent = Math.round((savings / sourceProduct.price) * 100);

    const matchCard = document.createElement('div');
    matchCard.className = 'glass-effect p-3 rounded-lg slide-in';
    matchCard.innerHTML = `
      <div class="flex gap-3">
        <img src="${product.imageUrl}" alt="${product.productName}" class="w-16 h-16 object-cover rounded">
        <div class="flex-1">
          <h4 class="font-semibold text-sm mb-1 line-clamp-2">${product.productName}</h4>
          <div class="flex justify-between items-center mb-2">
            <span class="text-lg font-bold gradient-text">₹${product.price.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
            <span class="text-xs bg-${savings > 0 ? 'green' : 'red'}-500/20 text-${savings > 0 ? 'green' : 'red'}-300 px-2 py-1 rounded">
              ${savings > 0 ? '💰 Save' : 'More'} ₹${Math.abs(savings).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </span>
          </div>
          <div class="flex items-center justify-between text-xs text-gray-400">
            <span>⭐ ${product.rating || 0} • ${product.platform}</span>
            <span class="text-purple-300 font-semibold">${match.similarity_score}% match</span>
          </div>
        </div>
      </div>
    `;

    matchList.appendChild(matchCard);
  });

  // Add back button handler
  backBtn.onclick = () => {
    results.classList.add('hidden');
    productCard.classList.remove('hidden');
  };
}

/**
 * Save product as bookmark
 */
async function saveProduct(product) {
  try {
    chrome.storage.local.get(['bookmarks'], (result) => {
      const bookmarks = result.bookmarks || [];
      bookmarks.push({
        ...product,
        savedAt: new Date().toISOString()
      });
      chrome.storage.local.set({ bookmarks });
      showNotification('✓ Product bookmarked!');
    });
  } catch (error) {
    console.error('Error saving bookmark:', error);
  }
}

/**
 * Show error state
 */
function showError(message) {
  loading.classList.add('hidden');
  productCard.classList.add('hidden');
  noProduct.classList.add('hidden');
  error.classList.remove('hidden');
  document.getElementById('errorMessage').textContent = message;
  retryBtn.onclick = loadProduct;
}

/**
 * Show notification
 */
function showNotification(message) {
  // Create temporary notification
  const notif = document.createElement('div');
  notif.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg slide-in';
  notif.textContent = message;
  document.body.appendChild(notif);
  setTimeout(() => notif.remove(), 2000);
}
