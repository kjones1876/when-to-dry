# 🧺 When to Dry - Laundry Weather App

A Progressive Web App that uses weather forecasts to recommend the best days for doing laundry. Built with TypeScript and vanilla JavaScript.

## ✨ Features

- 📍 **Location-based**: Uses your location to get accurate weather data
- 🌤️ **7-day forecast**: Shows weather recommendations for the next week
- 🧺 **Smart algorithm**: Considers rain, wind, humidity, and temperature
- ⏰ **Drying time calculator**: Estimates how long clothes will take to dry based on weather conditions
- 👕 **Fabric type support**: Different calculations for thin, medium, and thick fabrics
- 📱 **Progressive Web App**: Works offline and can be installed on mobile
- 🎨 **Responsive design**: Works on all devices

## 🚀 Live Demo

Visit: [https://kjones1876.github.io/when-to-dry/](https://kjones1876.github.io/when-to-dry/)

## 🛠️ Development

### Prerequisites
- Node.js 18+
- npm

### Setup
```bash
# Install dependencies
npm install

# Type check
npm run check

# Build TypeScript
npm run build

# Serve locally
npm run serve

# Run tests
npm run test
```

### Project Structure
```
src/
├── app.ts              # Main application logic
├── geolocation.ts      # Location services
├── weather.ts          # Weather API integration
├── laundry-advisor.ts  # Recommendation algorithm
└── types.ts           # TypeScript interfaces

dist/
├── index.html         # Main HTML file
├── manifest.json      # PWA manifest
├── sw.js             # Service worker
└── *.js              # Compiled JavaScript
```

## 🌤️ How It Works

The app analyzes weather conditions and assigns scores based on:

- ☔ **Rain**: Major penalty for any precipitation
- 💨 **Wind**: Bonus for good drying conditions
- 💧 **Humidity**: Penalty for high humidity that slows drying
- 🌡️ **Temperature**: Warm weather helps, cold weather hinders
- ⛈️ **Weather conditions**: Thunderstorms, fog, snow are bad for laundry

## ⏰ Drying Time Algorithm

The drying time calculator uses empirical formulas based on meteorological research:

- **Base calculation**: Uses temperature, humidity, and wind speed
- **Fabric types**: Thin (60% faster), Medium (baseline), Thick (80% slower)
- **Weather modifiers**: Clear skies speed drying, storms slow it down
- **Physical factors**: Higher temperature and lower humidity = faster evaporation
- **Wind effect**: More wind removes humid air and speeds drying

**Example conditions**:
- Perfect: 25°C, 40% humidity, 15 km/h wind = ~1-2 hours
- Poor: 10°C, 80% humidity, no wind = ~6-8 hours

## 🔧 API

Uses the free [Open-Meteo API](https://open-meteo.com/) for weather data - no API key required.

## 📱 PWA Features

- Offline support with service worker
- Installable on mobile devices
- Responsive design
- Fast loading with caching

## 🚀 Deployment

This project is set up for automatic deployment to GitHub Pages:

1. Push to the `main` branch
2. GitHub Actions builds and deploys automatically
3. Available at `https://[username].github.io/[repository-name]/`

### Manual Deployment

To deploy manually:
```bash
npm run build
# Upload the dist/ folder to your hosting provider
```

## 🧪 Testing

Automated testing with Playwright:
```bash
npm run test        # Run tests
npm run test:debug  # Debug mode
```

## 📄 License

MIT License - feel free to use this project however you'd like!

## 🤝 Contributing

Contributions welcome! Please feel free to submit issues or pull requests.