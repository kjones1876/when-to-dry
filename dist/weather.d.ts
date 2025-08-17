import { WeatherData, Location } from './types.js';
export declare class WeatherService {
    private static readonly BASE_URL;
    static getSevenDayForecast(location: Location): Promise<WeatherData[]>;
    private static parseWeatherData;
    private static getWeatherDescription;
}
//# sourceMappingURL=weather.d.ts.map