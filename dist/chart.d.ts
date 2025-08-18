export interface HourlyChartData {
    hour: number;
    dryingTime: number;
    category: "very-fast" | "fast" | "normal" | "slow" | "very-slow";
}
export declare class HourlyDryingChart {
    private static readonly CHART_WIDTH;
    private static readonly CHART_HEIGHT;
    private static readonly PADDING;
    static createChart(data: HourlyChartData[], fabricType: "thin" | "medium" | "thick"): HTMLElement;
    private static addGrid;
    private static createLinePath;
    private static addDataPoints;
    private static addAxes;
    private static getCategoryColor;
    private static formatMinutes;
    private static getFabricDisplayName;
}
//# sourceMappingURL=chart.d.ts.map