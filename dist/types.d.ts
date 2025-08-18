export interface WeatherData {
    date: string;
    temperature: number;
    humidity: number;
    windSpeed: number;
    precipitation: number;
    weatherCode: number;
    description: string;
    hourlyData?: HourlyWeatherData[];
}
export interface HourlyWeatherData {
    hour: string;
    temperature: number;
    humidity: number;
    windSpeed: number;
    precipitation: number;
}
export interface LaundryRecommendation {
    date: string;
    dayName: string;
    weather: WeatherData;
    score: number;
    recommendation: 'excellent' | 'good' | 'fair' | 'poor';
    reasons: string[];
    dryingTime?: {
        thin: import('./drying-time.js').DryingTimeResult;
        medium: import('./drying-time.js').DryingTimeResult;
        thick: import('./drying-time.js').DryingTimeResult;
    };
}
export interface Location {
    latitude: number;
    longitude: number;
}
//# sourceMappingURL=types.d.ts.map