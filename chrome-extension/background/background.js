/**
 * Background Service Worker
 * Handles communication between content scripts and popup
 */

const API_URL = 'http://localhost:8000';

// Store current product data
let currentProduct = null;
let matches = null;

// Listen for messages from content script and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[Background] Message received:', request.type);

  if (request.type === 'PRODUCT_EXTRACTED') {
    // Store extracted product from content script
    currentProduct = request.data;
    console.log('[Background] Product stored:', currentProduct);
    
    // Notify popup that product is ready
    chrome.runtime.sendMessage({
      type: 'PRODUCT_READY',
      data: currentProduct
    }).catch(() => console.log('Popup not open yet'));
    
    sendResponse({ success: true });
  }

  if (request.type === 'GET_CURRENT_PRODUCT') {
    // Return stored product to popup
    sendResponse({ product: currentProduct });
  }

  if (request.type === 'FIND_MATCHES') {
    // Send request to backend API
    findMatches(request.productData)
      .then(result => sendResponse({ success: true, matches: result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    
    return true; // Keep channel open for async response
  }

  if (request.type === 'SAVE_BOOKMARK') {
    saveBookmark(request.matchId);
    sendResponse({ success: true });
  }
});

/**
 * Call backend API to find matching products
 */
async function findMatches(productData) {
  try {
    const response = await fetch(`${API_URL}/api/matches/find`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await getAuthToken()}`
      },
      body: JSON.stringify({
        sourceProduct: productData,
        targetPlatform: productData.platform === 'amazon' ? 'flipkart' : 'amazon'
      })
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const result = await response.json();
    matches = result;
    return result;
  } catch (error) {
    console.error('[Background] Error finding matches:', error);
    throw error;
  }
}

/**
 * Get stored auth token
 */
async function getAuthToken() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['authToken'], (result) => {
      resolve(result.authToken || '');
    });
  });
}

/**
 * Save bookmark to backend
 */
async function saveBookmark(matchId) {
  try {
    const response = await fetch(`${API_URL}/api/matches/${matchId}/bookmark`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${await getAuthToken()}`
      }
    });

    if (response.ok) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon-128.png',
        title: 'ProductMatch',
        message: 'Match bookmarked successfully!'
      });
    }
  } catch (error) {
    console.error('Error saving bookmark:', error);
  }
}

// Handle extension installation/update
chrome.runtime.onInstalled.addListener(() => {
  console.log('ProductMatch Extension installed');
  chrome.storage.local.set({ isInstalled: true });
});
