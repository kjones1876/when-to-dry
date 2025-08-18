import { DryingTimeResult } from "./drying-time.js";
export interface ChartDataPoint {
    hour: number;
    value: number;
    category: string;
}
export declare class DryingTimeChart {
    private static readonly CHART_HEIGHT;
    private static readonly CHART_WIDTH;
    private static readonly MARGIN;
    static createHourlyChart(dryingTimeResults: DryingTimeResult[], fabricType: string): HTMLElement;
    private static createSVGChart;
    private static createLegend;
    private static getCategoryColor;
    private static getFabricDisplayName;
}
//# sourceMappingURL=chart.d.ts.map