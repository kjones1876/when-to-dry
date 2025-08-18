export class DryingTimeCalculator {
    static calculateDryingTime(weather, fabricType = "medium") {
        if (weather.temperature <= 0) {
            return {
                hours: 24,
                minutes: 0,
                totalMinutes: 1440,
                category: "very-slow",
                description: "Freezing conditions prevent drying",
            };
        }
        if (weather.precipitation > 0) {
            return {
                hours: 12,
                minutes: 0,
                totalMinutes: 720,
                category: "very-slow",
                description: "Rain prevents outdoor drying",
            };
        }
        // Base drying time calculation using empirical model
        // Based on research: temperature, humidity, and wind are key factors
        const baseDryingTime = this.calculateBaseDryingTime(weather);
        // Apply fabric thickness modifier
        const fabricMultiplier = this.getFabricMultiplier(fabricType);
        // Apply weather condition modifiers
        const weatherMultiplier = this.getWeatherConditionMultiplier(weather);
        // Final calculation
        const totalMinutes = Math.round(baseDryingTime * fabricMultiplier * weatherMultiplier);
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        return {
            hours,
            minutes,
            totalMinutes,
            category: this.getDryingCategory(totalMinutes),
            description: this.getDryingDescription(totalMinutes, weather),
        };
    }
    static calculateBaseDryingTime(weather) {
        // Empirical formula based on research findings
        // Reference conditions: 21°C, 50% humidity, 10 km/h wind = ~2 hours
        // Temperature factor (exponential relationship)
        // Higher temperature = faster drying
        const tempFactor = Math.exp(-0.04 * (weather.temperature - 21));
        // Humidity factor (exponential relationship)
        // Lower humidity = faster drying
        const humidityFactor = Math.exp(0.02 * (weather.humidity - 50));
        // Wind factor (inverse relationship with saturation)
        // More wind = faster drying, but with diminishing returns
        const windSpeedKmh = weather.windSpeed;
        const windFactor = Math.max(0.3, 1 / (1 + 0.1 * windSpeedKmh));
        // Base time: 120 minutes under reference conditions
        const baseTime = 120;
        return baseTime * tempFactor * humidityFactor * windFactor;
    }
    static getFabricMultiplier(fabricType) {
        // Based on fabric thickness and water retention
        switch (fabricType) {
            case "thin":
                return 0.6; // T-shirts, sheets
            case "medium":
                return 1.0; // Jeans, towels
            case "thick":
                return 1.8; // Heavy sweaters, blankets
            default:
                return 1.0;
        }
    }
    static getWeatherConditionMultiplier(weather) {
        let multiplier = 1.0;
        // Weather code modifiers
        if (weather.weatherCode >= 95) {
            multiplier *= 2.0; // Thunderstorms
        }
        else if (weather.weatherCode >= 80 && weather.weatherCode <= 86) {
            multiplier *= 1.8; // Heavy showers
        }
        else if (weather.weatherCode >= 61 && weather.weatherCode <= 67) {
            multiplier *= 1.6; // Rain
        }
        else if (weather.weatherCode >= 51 && weather.weatherCode <= 57) {
            multiplier *= 1.3; // Drizzle
        }
        else if (weather.weatherCode >= 45 && weather.weatherCode <= 48) {
            multiplier *= 1.4; // Fog
        }
        else if (weather.weatherCode <= 3) {
            multiplier *= 0.8; // Clear/sunny conditions
        }
        return multiplier;
    }
    static getDryingCategory(totalMinutes) {
        if (totalMinutes <= 90)
            return "very-fast";
        if (totalMinutes <= 180)
            return "fast";
        if (totalMinutes <= 360)
            return "normal";
        if (totalMinutes <= 600)
            return "slow";
        return "very-slow";
    }
    static getDryingDescription(totalMinutes, weather) {
        const category = this.getDryingCategory(totalMinutes);
        switch (category) {
            case "very-fast":
                return "Excellent drying conditions";
            case "fast":
                return "Good drying conditions";
            case "normal":
                return "Average drying time";
            case "slow":
                return "Slow drying - consider indoor alternatives";
            case "very-slow":
                return "Very slow drying - indoor drying recommended";
            default:
                return "Drying time estimated";
        }
    }
    // Utility method for displaying time
    static formatDryingTime(result) {
        if (result.hours === 0) {
            return `${result.minutes} minutes`;
        }
        else if (result.minutes === 0) {
            return `${result.hours} hour${result.hours > 1 ? "s" : ""}`;
        }
        else {
            return `${result.hours}h ${result.minutes}m`;
        }
    }
    // Calculate hourly drying times for a full day
    static calculateHourlyDryingTimes(hourlyWeatherData, fabricType = "medium") {
        return hourlyWeatherData.map((hourlyWeather) => this.calculateDryingTime(hourlyWeather, fabricType));
    }
    // Calculate hourly drying times for all fabric types
    static calculateAllFabricHourlyDryingTimes(hourlyWeatherData) {
        return {
            thin: this.calculateHourlyDryingTimes(hourlyWeatherData, "thin"),
            medium: this.calculateHourlyDryingTimes(hourlyWeatherData, "medium"),
            thick: this.calculateHourlyDryingTimes(hourlyWeatherData, "thick"),
        };
    }
    // Method to get optimal drying conditions explanation
    static getOptimalConditionsAdvice() {
        return [
            "Temperature above 21°C (70°F)",
            "Relative humidity below 70%",
            "Wind speed 8-12 mph (13-19 km/h)",
            "Clear or partly cloudy skies",
            "Direct sunlight when possible",
        ];
    }
}
//# sourceMappingURL=drying-time.js.map