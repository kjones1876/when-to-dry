export class WeatherService {
    static async getSevenDayForecast(location) {
        const params = new URLSearchParams({
            latitude: location.latitude.toString(),
            longitude: location.longitude.toString(),
            daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,windspeed_10m_max,relative_humidity_2m_max,weathercode",
            timezone: "auto",
            forecast_days: "7",
        });
        const url = `${this.BASE_URL}?${params}`;
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Weather API error: ${response.status}`);
            }
            const data = await response.json();
            return this.parseWeatherData(data);
        }
        catch (error) {
            if (error instanceof Error) {
                throw new Error(`Failed to fetch weather data: ${error.message}`);
            }
            throw new Error("Failed to fetch weather data: Unknown error");
        }
    }
    static async getSevenDayForecastWithHourly(location) {
        const params = new URLSearchParams({
            latitude: location.latitude.toString(),
            longitude: location.longitude.toString(),
            daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,windspeed_10m_max,relative_humidity_2m_max,weathercode",
            hourly: "temperature_2m,relative_humidity_2m,windspeed_10m,precipitation,weathercode",
            timezone: "auto",
            forecast_days: "7",
        });
        const url = `${this.BASE_URL}?${params}`;
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Weather API error: ${response.status}`);
            }
            const data = await response.json();
            return {
                daily: this.parseWeatherData(data),
                hourly: this.parseHourlyWeatherData(data),
            };
        }
        catch (error) {
            if (error instanceof Error) {
                throw new Error(`Failed to fetch weather data: ${error.message}`);
            }
            throw new Error("Failed to fetch weather data: Unknown error");
        }
    }
    static parseWeatherData(apiData) {
        const daily = apiData.daily;
        const weatherData = [];
        for (let i = 0; i < daily.time.length; i++) {
            const weatherCode = daily.weathercode[i];
            weatherData.push({
                date: daily.time[i],
                temperature: Math.round((daily.temperature_2m_max[i] + daily.temperature_2m_min[i]) / 2),
                humidity: daily.relative_humidity_2m_max[i] || 0,
                windSpeed: daily.windspeed_10m_max[i] || 0,
                precipitation: daily.precipitation_sum[i] || 0,
                weatherCode,
                description: this.getWeatherDescription(weatherCode),
            });
        }
        return weatherData;
    }
    static getWeatherDescription(code) {
        const weatherCodes = {
            0: "Clear sky",
            1: "Mainly clear",
            2: "Partly cloudy",
            3: "Overcast",
            45: "Fog",
            48: "Depositing rime fog",
            51: "Light drizzle",
            53: "Moderate drizzle",
            55: "Dense drizzle",
            56: "Light freezing drizzle",
            57: "Dense freezing drizzle",
            61: "Slight rain",
            63: "Moderate rain",
            65: "Heavy rain",
            66: "Light freezing rain",
            67: "Heavy freezing rain",
            71: "Slight snow fall",
            73: "Moderate snow fall",
            75: "Heavy snow fall",
            77: "Snow grains",
            80: "Slight rain showers",
            81: "Moderate rain showers",
            82: "Violent rain showers",
            85: "Slight snow showers",
            86: "Heavy snow showers",
            95: "Thunderstorm",
            96: "Thunderstorm with slight hail",
            99: "Thunderstorm with heavy hail",
        };
        return weatherCodes[code] || "Unknown weather";
    }
    static parseHourlyWeatherData(apiData) {
        const hourly = apiData.hourly;
        const hourlyData = [];
        for (let i = 0; i < hourly.time.length; i++) {
            const timeString = hourly.time[i];
            const date = new Date(timeString);
            const hour = date.getHours();
            const weatherCode = hourly.weathercode[i];
            hourlyData.push({
                time: timeString,
                hour,
                temperature: Math.round(hourly.temperature_2m[i]) || 0,
                humidity: hourly.relative_humidity_2m[i] || 0,
                windSpeed: hourly.windspeed_10m[i] || 0,
                precipitation: hourly.precipitation[i] || 0,
                weatherCode,
                description: this.getWeatherDescription(weatherCode),
            });
        }
        return hourlyData;
    }
    static groupHourlyByDay(hourlyData) {
        const grouped = new Map();
        for (const hour of hourlyData) {
            const date = hour.time.split("T")[0]; // Get just the date part (YYYY-MM-DD)
            if (date) {
                if (!grouped.has(date)) {
                    grouped.set(date, []);
                }
                grouped.get(date).push(hour);
            }
        }
        return grouped;
    }
}
WeatherService.BASE_URL = "https://api.open-meteo.com/v1/forecast";
//# sourceMappingURL=weather.js.map