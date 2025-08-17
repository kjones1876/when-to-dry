import { GeolocationService } from './geolocation.js';
import { WeatherService } from './weather.js';
import { LaundryAdvisor } from './laundry-advisor.js';
class App {
    constructor() {
        this.getLocationBtn = document.getElementById('getLocationBtn');
        this.loadingEl = document.getElementById('loading');
        this.errorEl = document.getElementById('error');
        this.errorMessageEl = document.getElementById('errorMessage');
        this.forecastEl = document.getElementById('forecast');
        this.bestDayEl = document.getElementById('bestDay');
        this.forecastDaysEl = document.getElementById('forecastDays');
        this.bindEvents();
    }
    bindEvents() {
        this.getLocationBtn.addEventListener('click', () => {
            this.handleGetWeather();
        });
    }
    async handleGetWeather() {
        try {
            this.showLoading();
            this.hideError();
            const location = await GeolocationService.getCurrentLocation();
            const weatherData = await WeatherService.getSevenDayForecast(location);
            const recommendations = LaundryAdvisor.calculateRecommendations(weatherData);
            this.displayRecommendations(recommendations);
            this.hideLoading();
        }
        catch (error) {
            this.hideLoading();
            this.showError(error instanceof Error ? error.message : 'An unknown error occurred');
        }
    }
    displayRecommendations(recommendations) {
        const bestDay = LaundryAdvisor.getBestDay(recommendations);
        if (bestDay) {
            this.displayBestDay(bestDay);
        }
        this.forecastDaysEl.innerHTML = '';
        for (const recommendation of recommendations) {
            const dayCard = this.createDayCard(recommendation);
            this.forecastDaysEl.appendChild(dayCard);
        }
        this.forecastEl.classList.add('visible');
    }
    displayBestDay(bestDay) {
        const emoji = this.getRecommendationEmoji(bestDay.recommendation);
        this.bestDayEl.innerHTML = `
      ${emoji} Best day for laundry: <strong>${bestDay.dayName}</strong>
      <br>
      <small>Score: ${bestDay.score}/100</small>
    `;
        this.bestDayEl.style.display = 'block';
    }
    createDayCard(recommendation) {
        const dayCard = document.createElement('div');
        dayCard.className = 'day-card';
        if (recommendation.recommendation === 'excellent' || recommendation.recommendation === 'good') {
            dayCard.classList.add('recommended');
        }
        else {
            dayCard.classList.add('not-recommended');
        }
        const emoji = this.getRecommendationEmoji(recommendation.recommendation);
        const recommendationText = this.getRecommendationText(recommendation.recommendation);
        const recommendationClass = recommendation.recommendation === 'excellent' || recommendation.recommendation === 'good' ? 'good' : 'bad';
        dayCard.innerHTML = `
      <div class="day-info">
        <div class="day-name">${recommendation.dayName}</div>
        <div class="day-weather">
          ${recommendation.weather.description} • ${recommendation.weather.temperature}°C
          <br>
          Wind: ${recommendation.weather.windSpeed.toFixed(1)} km/h • 
          Humidity: ${recommendation.weather.humidity}% • 
          Rain: ${recommendation.weather.precipitation.toFixed(1)}mm
        </div>
        ${recommendation.reasons.length > 0 ? `
          <div class="reasons">
            <small>${recommendation.reasons.slice(0, 2).join(' • ')}</small>
          </div>
        ` : ''}
      </div>
      <div class="recommendation ${recommendationClass}">
        ${emoji}
        <div>${recommendationText}</div>
        <div><small>${recommendation.score}/100</small></div>
      </div>
    `;
        return dayCard;
    }
    getRecommendationEmoji(recommendation) {
        switch (recommendation) {
            case 'excellent': return '🌟';
            case 'good': return '✅';
            case 'fair': return '⚠️';
            case 'poor': return '❌';
            default: return '❓';
        }
    }
    getRecommendationText(recommendation) {
        switch (recommendation) {
            case 'excellent': return 'Perfect!';
            case 'good': return 'Good';
            case 'fair': return 'Okay';
            case 'poor': return 'Not ideal';
            default: return 'Unknown';
        }
    }
    showLoading() {
        this.loadingEl.style.display = 'block';
        this.getLocationBtn.disabled = true;
        this.forecastEl.classList.remove('visible');
    }
    hideLoading() {
        this.loadingEl.style.display = 'none';
        this.getLocationBtn.disabled = false;
    }
    showError(message) {
        this.errorMessageEl.textContent = message;
        this.errorEl.style.display = 'block';
        this.forecastEl.classList.remove('visible');
    }
    hideError() {
        this.errorEl.style.display = 'none';
    }
}
// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new App();
});
//# sourceMappingURL=app.js.map