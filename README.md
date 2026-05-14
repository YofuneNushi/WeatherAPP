# 🌍 Global Weather Tracker

A beautiful, green-themed weather app that allows you to search for and compare weather conditions across different locations worldwide.

## ✨ Features

- 🔍 **Search Locations**: Search for cities and locations with autocomplete suggestions
- 🌡️ **Real-time Weather Data**: Get current weather conditions including temperature, humidity, and wind speed
- 🌍 **Compare Locations**: Add multiple locations to compare weather side-by-side
- 🎨 **Green Theme**: Modern, eco-friendly green color scheme throughout the app
- 🌡️ **Temperature Units**: Switch between Celsius and Fahrenheit
- 💾 **Persistent Storage**: Your selected locations are saved in browser storage
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- No API key required - uses Open-Meteo free weather API

### Installation

1. Clone or download this repository
2. Open `index.html` in your web browser
3. Start searching for locations!

## 📖 How to Use

1. **Search for a Location**
   - Type a city or location name in the search box
   - You'll see suggestions as you type
   - Click a suggestion to add it or press Enter

2. **View Weather Details**
   - Each location displays:
     - Current temperature
     - Weather condition
     - Humidity percentage
     - Wind speed

3. **Compare Multiple Locations**
   - Add as many locations as you want
   - Compare weather conditions side-by-side
   - All cards update in real-time

4. **Manage Locations**
   - Click the × button on any card to remove that location
   - Use "Clear All" button to remove all locations

5. **Change Temperature Unit**
   - Use the temperature unit selector to switch between °C and °F
   - All temperatures update automatically

## 🌐 APIs Used

This app uses the free **Open-Meteo API**:
- **Weather API**: `https://api.open-meteo.com/v1/forecast`
- **Geocoding API**: `https://geocoding-api.open-meteo.com/v1/search`

No API key is required!

## 🎨 Color Scheme

The app uses a beautiful green theme:
- **Primary Green**: `#10b981`
- **Secondary Green**: `#059669`
- **Light Green**: `#d1fae5`
- **Dark Green**: `#047857`

## 📁 Project Structure

```
WeatherAPP/
├── index.html      # Main HTML file
├── style.css       # Styling with green theme
├── script.js       # Weather app logic
└── README.md       # Documentation
```

## 🔧 Customization

### Change the Color Scheme
Edit the CSS variables in `style.css`:

```css
:root {
    --primary-green: #10b981;
    --secondary-green: #059669;
    /* ... more colors ... */
}
```

### Add More Weather Details
Modify the `fetchWeather()` function in `script.js` to request additional weather parameters from Open-Meteo.

### Use Different Weather API
Replace the API endpoints and update the data parsing logic accordingly.

## 🌟 Features to Consider Adding

- ☀️ Weather forecast for next 7 days
- 📊 Weather charts and graphs
- 🗺️ Interactive map view
- 🔔 Weather alerts and notifications
- 🌙 Dark mode toggle
- 📍 Current location detection
- 📤 Share weather comparison via link

## 🐛 Troubleshooting

### Locations not persisting?
- Check if localStorage is enabled in your browser
- Try clearing browser cache and cookies

### Weather data not loading?
- Verify your internet connection
- Check browser console for error messages
- The Open-Meteo API may be temporarily unavailable

### Search not working?
- Make sure JavaScript is enabled in your browser
- Try using a more specific location name
- Check if you're typing at least 2 characters

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Feel free to fork this project and submit pull requests with improvements!

## 📧 Support

If you have questions or run into issues, feel free to open an issue in the repository.

---

**Enjoy tracking weather worldwide! 🌍☀️**