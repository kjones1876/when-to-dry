import { WeatherData, DailyWeatherWithHourly, Location } from "./types.js";
export declare class WeatherService {
    private static readonly BASE_URL;
    static getSevenDayForecast(location: Location): Promise<WeatherData[]>;
    static getSevenDayForecastWithHourly(location: Location): Promise<DailyWeatherWithHourly[]>;
    private static parseWeatherData;
    private static getWeatherDescription;
    private static parseWeatherDataWithHourly;
}
//# sourceMappingURL=weather.d.ts.map