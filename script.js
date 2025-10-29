// Default price estimates for different store chains (24-pack × 500ml water)
const defaultPrices = {
    'trader joe': 3.99,
    'costco': 3.49,
    'walmart': 3.99,
    'target': 4.99,
    'cvs': 5.49,
    'walgreens': 5.99,
    'whole foods': 6.99,
    'safeway': 4.49,
    'kroger': 4.29,
    'albertsons': 4.79,
    'rite aid': 5.99,
    '7-eleven': 6.49,
    'circle k': 5.99
};

let map;
let userLocation = null;
let markers = [];
let storesWithDistance = [];
let userPrices = {}; // Store user-submitted prices

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    initMap();
    loadUserPrices();

    document.getElementById('getLocation').addEventListener('click', getUserLocation);
    document.getElementById('filterPrice').addEventListener('change', filterStores);
});

// Load user prices from localStorage
function loadUserPrices() {
    const saved = localStorage.getItem('waterFinderPrices');
    if (saved) {
        userPrices = JSON.parse(saved);
    }
}

// Save user prices to localStorage
function saveUserPrices() {
    localStorage.setItem('waterFinderPrices', JSON.stringify(userPrices));
}

// Initialize map
function initMap() {
    // Default center: US center
    map = L.map('map').setView([39.8283, -98.5795], 4);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);
}

// Get user location
function getUserLocation() {
    const statusDiv = document.getElementById('locationStatus');
    const button = document.getElementById('getLocation');

    button.disabled = true;
    button.textContent = 'Getting location...';
    statusDiv.textContent = 'Locating...';
    statusDiv.className = 'status-message';

    if (!navigator.geolocation) {
        showError('Your browser does not support geolocation');
        button.disabled = false;
        button.textContent = '📍 Get My Location';
        return;
    }

    navigator.geolocation.getCurrentPosition(
        position => {
            userLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };

            statusDiv.textContent = `✓ Location found! Searching for nearby stores...`;
            statusDiv.className = 'status-message success';

            // Update map center
            map.setView([userLocation.lat, userLocation.lng], 13);

            // Add user location marker
            L.marker([userLocation.lat, userLocation.lng], {
                icon: L.divIcon({
                    className: 'user-marker',
                    html: '<div style="background: #4CAF50; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>',
                    iconSize: [20, 20]
                })
            }).addTo(map).bindPopup('Your Location');

            // Fetch nearby stores using Overpass API
            fetchNearbyStores();

            button.disabled = false;
            button.textContent = '📍 Refresh Location';
        },
        error => {
            let errorMessage = 'Unable to get location';
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage = 'Please allow browser to access your location';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage = 'Location information unavailable';
                    break;
                case error.TIMEOUT:
                    errorMessage = 'Request timed out, please try again';
                    break;
            }
            showError(errorMessage);
            button.disabled = false;
            button.textContent = '📍 Get My Location';
        }
    );
}

// Fetch nearby stores using Overpass API
async function fetchNearbyStores() {
    const statusDiv = document.getElementById('locationStatus');
    const loadingSpinner = document.getElementById('loadingSpinner');

    statusDiv.textContent = 'Searching for nearby stores...';
    loadingSpinner.style.display = 'block';

    // Reduced radius for faster query - search within 3km
    const radius = 3000; // 3km in meters

    // Simplified query - only search for nodes (faster than including ways)
    const query = `
        [out:json][timeout:15];
        (
          node["shop"="supermarket"](around:${radius},${userLocation.lat},${userLocation.lng});
          node["shop"="convenience"](around:${radius},${userLocation.lat},${userLocation.lng});
        );
        out body;
    `;

    // Add timeout to the fetch request
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000); // 20 second timeout

    try {
        const response = await fetch('https://overpass-api.de/api/interpreter', {
            method: 'POST',
            body: query,
            signal: controller.signal
        });

        clearTimeout(timeoutId);
        loadingSpinner.style.display = 'none';

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.elements.length === 0) {
            statusDiv.textContent = '⚠ No stores found nearby (within 3km). Click "Refresh Location" to try again.';
            statusDiv.className = 'status-message error';
            return;
        }

        // Process the results
        const stores = data.elements.map(element => {
            const lat = element.lat;
            const lng = element.lon;
            const name = element.tags?.name || 'Unknown Store';
            const brand = element.tags?.brand || '';

            // Create a unique ID for this store
            const storeId = `${name}_${lat.toFixed(4)}_${lng.toFixed(4)}`;

            // Get price (user price or default estimate)
            const price = getUserPrice(storeId, name, brand);

            return {
                id: storeId,
                name: name,
                brand: brand,
                address: formatAddress(element.tags),
                lat: lat,
                lng: lng,
                price: price,
                type: element.tags?.shop || 'supermarket'
            };
        }).filter(store => store.lat && store.lng); // Only keep stores with valid coordinates

        statusDiv.textContent = `✓ Found ${stores.length} stores nearby!`;
        statusDiv.className = 'status-message success';

        // Calculate distances and display
        calculateDistancesAndDisplay(stores);
    } catch (error) {
        clearTimeout(timeoutId);
        loadingSpinner.style.display = 'none';

        if (error.name === 'AbortError') {
            statusDiv.textContent = '✗ Request timed out. The server might be busy. Please try again.';
        } else {
            console.error('Error fetching stores:', error);
            statusDiv.textContent = '✗ Error loading stores. Please try again.';
        }
        statusDiv.className = 'status-message error';
    }
}

// Format address from OpenStreetMap tags
function formatAddress(tags) {
    const parts = [];
    if (tags['addr:housenumber']) parts.push(tags['addr:housenumber']);
    if (tags['addr:street']) parts.push(tags['addr:street']);
    if (tags['addr:city']) parts.push(tags['addr:city']);
    if (tags['addr:state']) parts.push(tags['addr:state']);

    return parts.length > 0 ? parts.join(', ') : 'Address not available';
}

// Get price for a store (user price if available, otherwise estimate)
function getUserPrice(storeId, name, brand) {
    // Check if user has set a price for this specific store
    if (userPrices[storeId]) {
        return userPrices[storeId];
    }

    // Otherwise, try to estimate based on store name/brand
    const searchText = (name + ' ' + brand).toLowerCase();

    for (const [key, price] of Object.entries(defaultPrices)) {
        if (searchText.includes(key)) {
            return price;
        }
    }

    // Default price if no match found
    return 5.49;
}

// Show error message
function showError(message) {
    const statusDiv = document.getElementById('locationStatus');
    statusDiv.textContent = `✗ ${message}`;
    statusDiv.className = 'status-message error';
}

// Calculate distance between two points (using Haversine formula)
function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;

    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;

    return distance; // Returns kilometers
}

// Calculate distances and display stores
function calculateDistancesAndDisplay(stores) {
    if (!userLocation) return;

    // Clear existing store markers
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];

    // Calculate distance for each store
    storesWithDistance = stores.map(store => {
        const distance = calculateDistance(
            userLocation.lat,
            userLocation.lng,
            store.lat,
            store.lng
        );
        return { ...store, distance };
    });

    // Sort by distance
    storesWithDistance.sort((a, b) => a.distance - b.distance);

    // Display stores
    displayStores(storesWithDistance);

    // Add store markers to map
    storesWithDistance.forEach((store, index) => {
        const marker = L.marker([store.lat, store.lng])
            .addTo(map)
            .bindPopup(`
                <strong>${store.name}</strong><br>
                ${store.address}<br>
                <strong>Price:</strong> $${store.price.toFixed(2)}<br>
                <strong>Distance:</strong> ${store.distance.toFixed(2)} km
            `);

        marker.storeIndex = index;
        marker.on('click', function() {
            highlightStore(index);
        });

        markers.push(marker);
    });
}

// Display store list
function displayStores(stores) {
    const storesList = document.getElementById('storesList');

    if (stores.length === 0) {
        storesList.innerHTML = '<p class="placeholder">No stores found matching the criteria</p>';
        return;
    }

    storesList.innerHTML = stores.map((store, index) => {
        const priceClass = store.price < 5 ? '' : store.price < 6 ? 'expensive' : 'very-expensive';
        const isUserPrice = userPrices[store.id] !== undefined;
        const priceLabel = isUserPrice ? '💰 Your Price' : '📊 Estimated';

        return `
            <div class="store-card" data-index="${index}" data-store-id="${index}">
                <div class="store-header">
                    <div class="store-name" onclick="highlightStore(${index})">${store.name}</div>
                    <div class="store-distance">${store.distance.toFixed(2)} km</div>
                </div>
                <div class="store-address" onclick="highlightStore(${index})">📍 ${store.address}</div>
                <div class="store-price">
                    <div>
                        <div class="price-label">24-pack × 500ml</div>
                        <div style="font-size: 0.85em; color: #999; margin-top: 3px;">${priceLabel}</div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div class="price-value ${priceClass}">$${store.price.toFixed(2)}</div>
                        <button class="edit-price-btn" onclick="editPrice(${index})" title="Edit price">✏️</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Edit price for a store
function editPrice(index) {
    const store = storesWithDistance[index];
    const currentPrice = store.price;

    const newPrice = prompt(`Enter new price for ${store.name}\n(24-pack × 500ml bottled water)`, currentPrice.toFixed(2));

    if (newPrice !== null && newPrice.trim() !== '') {
        const price = parseFloat(newPrice);

        if (isNaN(price) || price < 0) {
            alert('Please enter a valid price');
            return;
        }

        // Save the price
        userPrices[store.id] = price;
        saveUserPrices();

        // Update the store in our list
        store.price = price;

        // Re-display stores
        displayStores(storesWithDistance);

        // Show confirmation
        const statusDiv = document.getElementById('locationStatus');
        statusDiv.textContent = `✓ Price updated for ${store.name}: $${price.toFixed(2)}`;
        statusDiv.className = 'status-message success';

        setTimeout(() => {
            statusDiv.textContent = '';
        }, 3000);
    }
}

// Highlight selected store
function highlightStore(index) {
    // Remove all highlights
    document.querySelectorAll('.store-card').forEach(card => {
        card.classList.remove('highlighted');
    });

    // Highlight selected card
    const selectedCard = document.querySelector(`[data-index="${index}"]`);
    if (selectedCard) {
        selectedCard.classList.add('highlighted');
        selectedCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Show corresponding marker popup on map
    if (markers[index]) {
        const store = storesWithDistance[index];
        map.setView([store.lat, store.lng], 15);
        markers[index].openPopup();
    }
}

// Filter stores
function filterStores() {
    const filterChecked = document.getElementById('filterPrice').checked;

    let filteredStores = [...storesWithDistance];

    if (filterChecked) {
        filteredStores = filteredStores.filter(store => store.price < 10);
    }

    displayStores(filteredStores);
}

// Expose functions to global scope for onclick access in HTML
window.highlightStore = highlightStore;
window.editPrice = editPrice;
