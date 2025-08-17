export interface WeatherData {
    date: string;
    temperature: number;
    humidity: number;
    windSpeed: number;
    precipitation: number;
    weatherCode: number;
    description: string;
}
export interface LaundryRecommendation {
    date: string;
    dayName: string;
    weather: WeatherData;
    score: number;
    recommendation: 'excellent' | 'good' | 'fair' | 'poor';
    reasons: string[];
}
export interface Location {
    latitude: number;
    longitude: number;
}
//# sourceMappingURL=types.d.ts.map