export interface WeatherData {
    date: string;
    temperature: number;
    humidity: number;
    windSpeed: number;
    precipitation: number;
    weatherCode: number;
    description: string;
}
export interface HourlyWeatherData {
    datetime: string;
    hour: number;
    temperature: number;
    humidity: number;
    windSpeed: number;
    precipitation: number;
    weatherCode: number;
    description: string;
}
export interface DailyWeatherWithHourly extends WeatherData {
    hourlyData: HourlyWeatherData[];
}
export interface LaundryRecommendation {
    date: string;
    dayName: string;
    weather: DailyWeatherWithHourly;
    score: number;
    recommendation: "excellent" | "good" | "fair" | "poor";
    reasons: string[];
    dryingTime?: {
        thin: import("./drying-time.js").DryingTimeResult;
        medium: import("./drying-time.js").DryingTimeResult;
        thick: import("./drying-time.js").DryingTimeResult;
    };
    hourlyDryingTimes?: {
        thin: import("./drying-time.js").DryingTimeResult[];
        medium: import("./drying-time.js").DryingTimeResult[];
        thick: import("./drying-time.js").DryingTimeResult[];
    };
}
export interface Location {
    latitude: number;
    longitude: number;
}
//# sourceMappingURL=types.d.ts.map