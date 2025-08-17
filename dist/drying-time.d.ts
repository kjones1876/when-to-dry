import { WeatherData } from './types.js';
export interface DryingTimeResult {
    hours: number;
    minutes: number;
    totalMinutes: number;
    category: 'very-fast' | 'fast' | 'normal' | 'slow' | 'very-slow';
    description: string;
}
export declare class DryingTimeCalculator {
    static calculateDryingTime(weather: WeatherData, fabricType?: 'thin' | 'medium' | 'thick'): DryingTimeResult;
    private static calculateBaseDryingTime;
    private static getFabricMultiplier;
    private static getWeatherConditionMultiplier;
    private static getDryingCategory;
    private static getDryingDescription;
    static formatDryingTime(result: DryingTimeResult): string;
    static getOptimalConditionsAdvice(): string[];
}
//# sourceMappingURL=drying-time.d.ts.map