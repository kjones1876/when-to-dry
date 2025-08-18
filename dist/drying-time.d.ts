import { WeatherData, HourlyWeatherData } from "./types.js";
export interface DryingTimeResult {
    hours: number;
    minutes: number;
    totalMinutes: number;
    category: "very-fast" | "fast" | "normal" | "slow" | "very-slow";
    description: string;
}
export declare class DryingTimeCalculator {
    static calculateDryingTime(weather: WeatherData | HourlyWeatherData, fabricType?: "thin" | "medium" | "thick"): DryingTimeResult;
    private static calculateBaseDryingTime;
    private static getFabricMultiplier;
    private static getWeatherConditionMultiplier;
    private static getDryingCategory;
    private static getDryingDescription;
    static formatDryingTime(result: DryingTimeResult): string;
    static calculateHourlyDryingTimes(hourlyWeatherData: HourlyWeatherData[], fabricType?: "thin" | "medium" | "thick"): DryingTimeResult[];
    static calculateAllFabricHourlyDryingTimes(hourlyWeatherData: HourlyWeatherData[]): {
        thin: DryingTimeResult[];
        medium: DryingTimeResult[];
        thick: DryingTimeResult[];
    };
    static getOptimalConditionsAdvice(): string[];
}
//# sourceMappingURL=drying-time.d.ts.map