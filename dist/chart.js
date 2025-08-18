import { DryingTimeCalculator } from './drying-time.js';
export class HourlyDryingChart {
    static createChart(hourlyData, fabricType = 'medium') {
        const chartContainer = document.createElement('div');
        chartContainer.className = 'hourly-drying-chart';
        if (!hourlyData || hourlyData.length === 0) {
            chartContainer.innerHTML = '<div class="no-data">No hourly data available</div>';
            return chartContainer;
        }
        // Calculate drying times for each hour
        const chartData = hourlyData.map(hourData => {
            const weatherData = {
                date: hourData.hour.split('T')[0] || '',
                temperature: hourData.temperature,
                humidity: hourData.humidity,
                windSpeed: hourData.windSpeed,
                precipitation: hourData.precipitation,
                weatherCode: hourData.precipitation > 0 ? 61 : 0, // Simple weather code estimation
                description: hourData.precipitation > 0 ? 'Rain' : 'Clear'
            };
            const dryingTime = DryingTimeCalculator.calculateDryingTime(weatherData, fabricType);
            const hour = new Date(hourData.hour).getHours();
            return {
                hour,
                dryingTimeMinutes: dryingTime.totalMinutes,
                category: dryingTime.category,
                displayTime: hour.toString().padStart(2, '0') + ':00'
            };
        });
        // Find min/max for scaling
        const minTime = Math.min(...chartData.map(d => d.dryingTimeMinutes));
        const maxTime = Math.max(...chartData.map(d => d.dryingTimeMinutes));
        const timeRange = maxTime - minTime;
        // Create chart
        const chart = document.createElement('div');
        chart.className = 'chart-content';
        const title = document.createElement('div');
        title.className = 'chart-title';
        title.textContent = `Hourly Drying Times (${fabricType} fabric)`;
        chart.appendChild(title);
        const chartArea = document.createElement('div');
        chartArea.className = 'chart-area';
        // Create bars
        chartData.forEach(data => {
            const barContainer = document.createElement('div');
            barContainer.className = 'bar-container';
            const bar = document.createElement('div');
            bar.className = `bar ${data.category}`;
            // Scale height (max 100px)
            const heightPercent = timeRange > 0 ? ((data.dryingTimeMinutes - minTime) / timeRange) * 100 : 50;
            bar.style.height = Math.max(10, heightPercent) + '%';
            const label = document.createElement('div');
            label.className = 'bar-label';
            label.textContent = data.displayTime;
            const value = document.createElement('div');
            value.className = 'bar-value';
            const hours = Math.floor(data.dryingTimeMinutes / 60);
            const minutes = data.dryingTimeMinutes % 60;
            value.textContent = hours > 0 ? `${hours}h${minutes > 0 ? ` ${minutes}m` : ''}` : `${minutes}m`;
            barContainer.appendChild(bar);
            barContainer.appendChild(label);
            barContainer.appendChild(value);
            chartArea.appendChild(barContainer);
        });
        chart.appendChild(chartArea);
        chartContainer.appendChild(chart);
        return chartContainer;
    }
}
//# sourceMappingURL=chart.js.map