# 🚰 Water Finder

A web application that helps users find nearby stores to purchase bottled water, with real-time location detection and personalized pricing.

![Water Finder](https://img.shields.io/badge/status-active-success.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## 🌟 Features

- **📍 Geolocation**: Automatically detects your current location
- **🗺️ Interactive Map**: Displays all nearby stores on an OpenStreetMap-powered map
- **🏪 Store Search**: Finds supermarkets and convenience stores within 3km radius
- **💰 Price Tracking**: View estimated prices for 24-pack 500ml bottled water
- **✏️ Custom Pricing**: Edit and save real prices you find at stores
- **📊 Smart Sorting**: Stores sorted by distance from your location
- **🔍 Price Filter**: Option to show only stores under $10
- **💾 Local Storage**: Your custom prices are saved in your browser

## 🚀 Live Demo

Visit the live site: [Water Finder](https://your-username.github.io/water-finder/)

## 📸 Screenshots

*Add your screenshots here*

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Mapping**: Leaflet.js with OpenStreetMap tiles
- **Data Source**: Overpass API (OpenStreetMap)
- **Storage**: Browser LocalStorage API

## 💡 How It Works

1. Click "Get My Location" to enable geolocation
2. The app searches for nearby supermarkets and convenience stores using OpenStreetMap data
3. Stores are displayed with estimated prices (based on average chain pricing)
4. Click the ✏️ button next to any price to update it with the real price you find
5. Your custom prices are saved locally and persist across sessions
6. Click any store card to see its location on the map

## 📦 Installation

### Local Development

1. Clone this repository:
```bash
git clone https://github.com/your-username/water-finder.git
cd water-finder
```

2. Open `index.html` in your browser:
```bash
open index.html
```

That's it! No build process or dependencies required.

## 🎯 Estimated Prices by Store Chain

The app includes estimated prices for major US store chains:

- Costco: $3.49
- Trader Joe's: $3.99
- Walmart: $3.99
- Kroger: $4.29
- Safeway: $4.49
- Target: $4.99
- CVS: $5.49
- Walgreens: $5.99
- Whole Foods: $6.99

*Prices are estimates and may vary by location. Use the edit feature to update with actual prices.*

## 🔧 Configuration

You can modify the search radius by editing `script.js`:

```javascript
const radius = 3000; // Change radius in meters (currently 3km)
```

## 🌐 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

*Requires browser support for Geolocation API*

## 📱 Mobile Friendly

Fully responsive design works on:
- Desktop computers
- Tablets
- Mobile phones

## 🤝 Contributing

Contributions are welcome! Feel free to:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- OpenStreetMap contributors for location data
- Leaflet.js for the mapping library
- Overpass API for real-time store queries

## 👤 Author

Created with ❤️ by Kaitlyn Xie

## 📧 Contact

If you have any questions or suggestions, feel free to open an issue!

---

**Note**: This app uses free, public APIs. If you experience slow loading times, it may be due to high server load on the Overpass API. Simply refresh and try again.
