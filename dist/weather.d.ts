import { WeatherData, HourlyWeatherData, Location } from "./types.js";
export declare class WeatherService {
    private static readonly BASE_URL;
    static getSevenDayForecast(location: Location): Promise<WeatherData[]>;
    static getSevenDayForecastWithHourly(location: Location): Promise<{
        daily: WeatherData[];
        hourly: HourlyWeatherData[];
    }>;
    private static parseWeatherData;
    private static getWeatherDescription;
    private static parseHourlyWeatherData;
    static groupHourlyByDay(hourlyData: HourlyWeatherData[]): Map<string, HourlyWeatherData[]>;
}
//# sourceMappingURL=weather.d.ts.map