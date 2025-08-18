import { DryingTimeCalculator } from "./drying-time.js";
export class LaundryAdvisor {
    static calculateRecommendations(weatherData) {
        // Legacy method for backward compatibility
        return weatherData.map((weather) => this.calculateSingleRecommendation(weather));
    }
    static calculateRecommendationsWithHourly(weatherData) {
        const recommendations = [];
        for (const weather of weatherData) {
            const dayName = this.getDayName(weather.date);
            const score = this.calculateLaundryScore(weather);
            const recommendation = this.getRecommendationLevel(score);
            const reasons = this.getReasons(weather, score);
            // Calculate daily average drying times for different fabric types
            const dryingTime = {
                thin: DryingTimeCalculator.calculateDryingTime(weather, "thin"),
                medium: DryingTimeCalculator.calculateDryingTime(weather, "medium"),
                thick: DryingTimeCalculator.calculateDryingTime(weather, "thick"),
            };
            // Calculate hourly drying times
            const hourlyDryingTimes = DryingTimeCalculator.calculateAllFabricHourlyDryingTimes(weather.hourlyData);
            recommendations.push({
                date: weather.date,
                dayName,
                weather,
                score,
                recommendation,
                reasons,
                dryingTime,
                hourlyDryingTimes,
            });
        }
        return recommendations.sort((a, b) => b.score - a.score);
    }
    static calculateSingleRecommendation(weather) {
        const dayName = this.getDayName(weather.date);
        const score = this.calculateLaundryScore(weather);
        const recommendation = this.getRecommendationLevel(score);
        const reasons = this.getReasons(weather, score);
        // Calculate drying times for different fabric types
        const dryingTime = {
            thin: DryingTimeCalculator.calculateDryingTime(weather, "thin"),
            medium: DryingTimeCalculator.calculateDryingTime(weather, "medium"),
            thick: DryingTimeCalculator.calculateDryingTime(weather, "thick"),
        };
        // Convert WeatherData to DailyWeatherWithHourly with empty hourly data for compatibility
        const weatherWithHourly = {
            ...weather,
            hourlyData: [],
        };
        return {
            date: weather.date,
            dayName,
            weather: weatherWithHourly,
            score,
            recommendation,
            reasons,
            dryingTime,
        };
    }
    static getBestDay(recommendations) {
        if (recommendations.length === 0)
            return null;
        return recommendations[0] ?? null;
    }
    static calculateLaundryScore(weather) {
        let score = 100;
        // Rain/precipitation penalty (most important factor)
        if (weather.precipitation > 0) {
            if (weather.precipitation > 10) {
                score -= 60; // Heavy rain
            }
            else if (weather.precipitation > 5) {
                score -= 40; // Moderate rain
            }
            else if (weather.precipitation > 1) {
                score -= 20; // Light rain
            }
            else {
                score -= 10; // Very light precipitation
            }
        }
        // Wind bonus (helps clothes dry faster)
        if (weather.windSpeed > 15) {
            score += 20; // Strong wind
        }
        else if (weather.windSpeed > 10) {
            score += 15; // Good wind
        }
        else if (weather.windSpeed > 5) {
            score += 10; // Light wind
        }
        // No penalty for no wind, just no bonus
        // Humidity penalty (high humidity slows drying)
        if (weather.humidity > 80) {
            score -= 15; // Very humid
        }
        else if (weather.humidity > 70) {
            score -= 10; // Quite humid
        }
        else if (weather.humidity > 60) {
            score -= 5; // Somewhat humid
        }
        // Low humidity is good for drying
        // Temperature considerations
        if (weather.temperature > 25) {
            score += 10; // Warm weather helps drying
        }
        else if (weather.temperature > 20) {
            score += 5; // Pleasant temperature
        }
        else if (weather.temperature < 5) {
            score -= 10; // Very cold, clothes may freeze
        }
        else if (weather.temperature < 10) {
            score -= 5; // Cold weather slows drying
        }
        // Weather condition penalties
        if (weather.weatherCode >= 95) {
            score -= 30; // Thunderstorms
        }
        else if (weather.weatherCode >= 80 && weather.weatherCode <= 86) {
            score -= 25; // Heavy showers/snow
        }
        else if (weather.weatherCode >= 61 && weather.weatherCode <= 67) {
            score -= 20; // Rain
        }
        else if (weather.weatherCode >= 51 && weather.weatherCode <= 57) {
            score -= 15; // Drizzle
        }
        else if (weather.weatherCode >= 71 && weather.weatherCode <= 77) {
            score -= 25; // Snow
        }
        else if (weather.weatherCode >= 45 && weather.weatherCode <= 48) {
            score -= 10; // Fog
        }
        return Math.max(0, Math.min(100, score));
    }
    static getRecommendationLevel(score) {
        if (score >= 80)
            return "excellent";
        if (score >= 60)
            return "good";
        if (score >= 40)
            return "fair";
        return "poor";
    }
    static getReasons(weather, score) {
        const reasons = [];
        // Positive factors
        if (weather.precipitation === 0) {
            reasons.push("No rain expected");
        }
        if (weather.windSpeed > 10) {
            reasons.push(`Good wind (${weather.windSpeed.toFixed(1)} km/h) for faster drying`);
        }
        if (weather.humidity < 60) {
            reasons.push("Low humidity aids drying");
        }
        if (weather.temperature > 20) {
            reasons.push(`Warm temperature (${weather.temperature}°C) helps drying`);
        }
        // Negative factors
        if (weather.precipitation > 0) {
            if (weather.precipitation > 10) {
                reasons.push(`Heavy rain expected (${weather.precipitation.toFixed(1)}mm)`);
            }
            else if (weather.precipitation > 5) {
                reasons.push(`Moderate rain expected (${weather.precipitation.toFixed(1)}mm)`);
            }
            else {
                reasons.push(`Light rain possible (${weather.precipitation.toFixed(1)}mm)`);
            }
        }
        if (weather.humidity > 70) {
            reasons.push(`High humidity (${weather.humidity}%) slows drying`);
        }
        if (weather.windSpeed < 5) {
            reasons.push("Low wind may slow drying");
        }
        if (weather.temperature < 10) {
            reasons.push(`Cold temperature (${weather.temperature}°C) slows drying`);
        }
        if (weather.weatherCode >= 95) {
            reasons.push("Thunderstorms expected");
        }
        else if (weather.weatherCode >= 71 && weather.weatherCode <= 77) {
            reasons.push("Snow expected");
        }
        return reasons;
    }
    static getDayName(dateString) {
        const date = new Date(dateString);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        date.setHours(0, 0, 0, 0);
        const diffTime = date.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays === 0)
            return "Today";
        if (diffDays === 1)
            return "Tomorrow";
        return date.toLocaleDateString("en-US", { weekday: "long" });
    }
}
//# sourceMappingURL=laundry-advisor.js.map