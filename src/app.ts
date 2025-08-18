import { GeolocationService } from './geolocation.js';
import { WeatherService } from './weather.js';
import { LaundryAdvisor } from './laundry-advisor.js';
import { DryingTimeCalculator } from './drying-time.js';
import { HourlyDryingChart, HourlyChartData } from './chart.js';
import { LaundryRecommendation, HourlyWeatherData } from './types.js';

class App {
  private getLocationBtn: HTMLButtonElement;
  private loadingEl: HTMLElement;
  private errorEl: HTMLElement;
  private errorMessageEl: HTMLElement;
  private forecastEl: HTMLElement;
  private bestDayEl: HTMLElement;
  private forecastDaysEl: HTMLElement;
  private fabricTypeEl: HTMLSelectElement;

  constructor() {
    this.getLocationBtn = document.getElementById('getLocationBtn') as HTMLButtonElement;
    this.loadingEl = document.getElementById('loading') as HTMLElement;
    this.errorEl = document.getElementById('error') as HTMLElement;
    this.errorMessageEl = document.getElementById('errorMessage') as HTMLElement;
    this.forecastEl = document.getElementById('forecast') as HTMLElement;
    this.bestDayEl = document.getElementById('bestDay') as HTMLElement;
    this.forecastDaysEl = document.getElementById('forecastDays') as HTMLElement;
    this.fabricTypeEl = document.getElementById('fabricType') as HTMLSelectElement;

    this.bindEvents();
  }

  private bindEvents(): void {
    this.getLocationBtn.addEventListener('click', () => {
      this.handleGetWeather();
    });
    
    // Update display when fabric type changes
    this.fabricTypeEl.addEventListener('change', () => {
      this.updateForecastDisplay();
    });
  }

  private currentRecommendations: LaundryRecommendation[] = [];

  private updateForecastDisplay(): void {
    if (this.currentRecommendations.length > 0) {
      this.displayRecommendations(this.currentRecommendations);
    }
  }

  private async handleGetWeather(): Promise<void> {
    try {
      this.showLoading();
      this.hideError();

      const location = await GeolocationService.getCurrentLocation();
      const { daily: weatherData, hourly: hourlyData } = await WeatherService.getSevenDayForecastWithHourly(location);
      const hourlyDataByDay = WeatherService.groupHourlyByDay(hourlyData);
      const recommendations = LaundryAdvisor.calculateRecommendationsWithHourly(weatherData, hourlyDataByDay);

      this.displayRecommendations(recommendations);
      this.hideLoading();
    } catch (error) {
      this.hideLoading();
      this.showError(error instanceof Error ? error.message : 'An unknown error occurred');
    }
  }

  private displayRecommendations(recommendations: LaundryRecommendation[]): void {
    this.currentRecommendations = recommendations;
    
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

  private displayBestDay(bestDay: LaundryRecommendation): void {
    const emoji = this.getRecommendationEmoji(bestDay.recommendation);
    const fabricType = this.fabricTypeEl.value as 'thin' | 'medium' | 'thick';
    const dryingTime = bestDay.dryingTime?.[fabricType];
    const dryingTimeText = dryingTime ? DryingTimeCalculator.formatDryingTime(dryingTime) : '';
    
    this.bestDayEl.innerHTML = `
      ${emoji} Best day for laundry: <strong>${bestDay.dayName}</strong>
      <br>
      <small>Score: ${bestDay.score}/100</small>
      ${dryingTime ? `<br><small>⏰ Estimated drying time: ${dryingTimeText}</small>` : ''}
    `;
    this.bestDayEl.style.display = 'block';
  }

  private createDayCard(recommendation: LaundryRecommendation): HTMLElement {
    const dayCard = document.createElement('div');
    dayCard.className = 'day-card';
    
    if (recommendation.recommendation === 'excellent' || recommendation.recommendation === 'good') {
      dayCard.classList.add('recommended');
    } else {
      dayCard.classList.add('not-recommended');
    }

    const emoji = this.getRecommendationEmoji(recommendation.recommendation);
    const recommendationText = this.getRecommendationText(recommendation.recommendation);
    const recommendationClass = recommendation.recommendation === 'excellent' || recommendation.recommendation === 'good' ? 'good' : 'bad';

    // Get selected fabric type for drying time display
    const fabricType = this.fabricTypeEl.value as 'thin' | 'medium' | 'thick';
    const dryingTime = recommendation.dryingTime?.[fabricType];
    const dryingTimeText = dryingTime ? DryingTimeCalculator.formatDryingTime(dryingTime) : 'N/A';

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
        ${dryingTime ? `
          <div class="drying-time">
            <div class="drying-time-display">
              <span>⏰ Drying time:</span>
              <span class="time-badge ${dryingTime.category}">${dryingTimeText}</span>
            </div>
            <small>${dryingTime.description}</small>
          </div>
        ` : ''}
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

    // Add hourly chart if hourly data is available
    if (recommendation.hourlyWeather && recommendation.hourlyWeather.length > 0) {
      const chartContainer = document.createElement('div');
      chartContainer.className = 'hourly-chart-container';
      
      const chartData = this.prepareHourlyChartData(recommendation.hourlyWeather, fabricType);
      const chart = HourlyDryingChart.createChart(chartData, fabricType);
      chartContainer.appendChild(chart);
      
      dayCard.appendChild(chartContainer);
    }

    return dayCard;
  }

  private prepareHourlyChartData(hourlyWeather: HourlyWeatherData[], fabricType: 'thin' | 'medium' | 'thick'): HourlyChartData[] {
    const chartData: HourlyChartData[] = [];
    
    for (const hour of hourlyWeather) {
      // Convert HourlyWeatherData to WeatherData format for calculation
      const weatherForCalc = {
        date: hour.time.split('T')[0] || '',
        temperature: hour.temperature,
        humidity: hour.humidity,
        windSpeed: hour.windSpeed,
        precipitation: hour.precipitation,
        weatherCode: hour.weatherCode,
        description: hour.description
      };
      
      const dryingTime = DryingTimeCalculator.calculateDryingTime(weatherForCalc, fabricType);
      
      chartData.push({
        hour: hour.hour,
        dryingTime: dryingTime.totalMinutes,
        category: dryingTime.category
      });
    }
    
    return chartData;
  }

  private getRecommendationEmoji(recommendation: string): string {
    switch (recommendation) {
      case 'excellent': return '🌟';
      case 'good': return '✅';
      case 'fair': return '⚠️';
      case 'poor': return '❌';
      default: return '❓';
    }
  }

  private getRecommendationText(recommendation: string): string {
    switch (recommendation) {
      case 'excellent': return 'Perfect!';
      case 'good': return 'Good';
      case 'fair': return 'Okay';
      case 'poor': return 'Not ideal';
      default: return 'Unknown';
    }
  }

  private showLoading(): void {
    this.loadingEl.style.display = 'block';
    this.getLocationBtn.disabled = true;
    this.forecastEl.classList.remove('visible');
  }

  private hideLoading(): void {
    this.loadingEl.style.display = 'none';
    this.getLocationBtn.disabled = false;
  }

  private showError(message: string): void {
    this.errorMessageEl.textContent = message;
    this.errorEl.style.display = 'block';
    this.forecastEl.classList.remove('visible');
  }

  private hideError(): void {
    this.errorEl.style.display = 'none';
  }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new App();
});