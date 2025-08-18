import { WeatherData, DailyWeatherWithHourly, LaundryRecommendation } from "./types.js";
export declare class LaundryAdvisor {
    static calculateRecommendations(weatherData: WeatherData[]): LaundryRecommendation[];
    static calculateRecommendationsWithHourly(weatherData: DailyWeatherWithHourly[]): LaundryRecommendation[];
    private static calculateSingleRecommendation;
    static getBestDay(recommendations: LaundryRecommendation[]): LaundryRecommendation | null;
    private static calculateLaundryScore;
    private static getRecommendationLevel;
    private static getReasons;
    private static getDayName;
}
//# sourceMappingURL=laundry-advisor.d.ts.map