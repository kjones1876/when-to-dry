import { DryingTimeCalculator, DryingTimeResult } from "./drying-time.js";

export interface HourlyChartData {
  hour: number;
  dryingTime: number; // in minutes
  category: "very-fast" | "fast" | "normal" | "slow" | "very-slow";
}

export class HourlyDryingChart {
  private static readonly CHART_WIDTH = 300;
  private static readonly CHART_HEIGHT = 120;
  private static readonly PADDING = {
    top: 15,
    right: 15,
    bottom: 25,
    left: 35,
  };

  static createChart(
    data: HourlyChartData[],
    fabricType: "thin" | "medium" | "thick"
  ): HTMLElement {
    const container = document.createElement("div");
    container.className = "hourly-chart";

    if (data.length === 0) {
      container.innerHTML =
        '<p class="chart-error">No hourly data available</p>';
      return container;
    }

    // Create SVG element
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", this.CHART_WIDTH.toString());
    svg.setAttribute("height", this.CHART_HEIGHT.toString());
    svg.setAttribute("viewBox", `0 0 ${this.CHART_WIDTH} ${this.CHART_HEIGHT}`);
    svg.setAttribute("class", "chart-svg");

    // Calculate scales
    const plotWidth = this.CHART_WIDTH - this.PADDING.left - this.PADDING.right;
    const plotHeight =
      this.CHART_HEIGHT - this.PADDING.top - this.PADDING.bottom;

    const minTime = Math.min(...data.map((d) => d.dryingTime));
    const maxTime = Math.max(...data.map((d) => d.dryingTime));
    const timeRange = maxTime - minTime;

    // Add some padding to the y-axis range
    const yMin = Math.max(0, minTime - timeRange * 0.1);
    const yMax = maxTime + timeRange * 0.1;
    const yRange = yMax - yMin;

    // Create background grid
    this.addGrid(svg, plotWidth, plotHeight);

    // Create the line path
    const path = this.createLinePath(data, plotWidth, plotHeight, yMin, yRange);
    svg.appendChild(path);

    // Add data points
    this.addDataPoints(svg, data, plotWidth, plotHeight, yMin, yRange);

    // Add axes
    this.addAxes(svg, data, plotWidth, plotHeight, yMin, yMax);

    // Add title
    const title = document.createElement("div");
    title.className = "chart-title";
    title.textContent = `Hourly Drying Time (${this.getFabricDisplayName(
      fabricType
    )})`;

    container.appendChild(title);
    container.appendChild(svg);

    return container;
  }

  private static addGrid(
    svg: SVGElement,
    plotWidth: number,
    plotHeight: number
  ): void {
    const grid = document.createElementNS("http://www.w3.org/2000/svg", "g");
    grid.setAttribute("class", "chart-grid");

    // Horizontal grid lines (for time)
    for (let i = 0; i <= 4; i++) {
      const y = this.PADDING.top + (plotHeight * i) / 4;
      const line = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "line"
      );
      line.setAttribute("x1", this.PADDING.left.toString());
      line.setAttribute("y1", y.toString());
      line.setAttribute("x2", (this.PADDING.left + plotWidth).toString());
      line.setAttribute("y2", y.toString());
      line.setAttribute("stroke", "#e0e0e0");
      line.setAttribute("stroke-width", "1");
      grid.appendChild(line);
    }

    // Vertical grid lines (for hours)
    for (let i = 0; i <= 6; i++) {
      const x = this.PADDING.left + (plotWidth * i) / 6;
      const line = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "line"
      );
      line.setAttribute("x1", x.toString());
      line.setAttribute("y1", this.PADDING.top.toString());
      line.setAttribute("x2", x.toString());
      line.setAttribute("y2", (this.PADDING.top + plotHeight).toString());
      line.setAttribute("stroke", "#e0e0e0");
      line.setAttribute("stroke-width", "1");
      grid.appendChild(line);
    }

    svg.appendChild(grid);
  }

  private static createLinePath(
    data: HourlyChartData[],
    plotWidth: number,
    plotHeight: number,
    yMin: number,
    yRange: number
  ): SVGPathElement {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");

    let pathData = "";

    data.forEach((point, index) => {
      const x = this.PADDING.left + (plotWidth * index) / (data.length - 1);
      const y =
        this.PADDING.top +
        plotHeight -
        ((point.dryingTime - yMin) / yRange) * plotHeight;

      if (index === 0) {
        pathData += `M ${x} ${y}`;
      } else {
        pathData += ` L ${x} ${y}`;
      }
    });

    path.setAttribute("d", pathData);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#4CAF50");
    path.setAttribute("stroke-width", "2");
    path.setAttribute("class", "chart-line");

    return path;
  }

  private static addDataPoints(
    svg: SVGElement,
    data: HourlyChartData[],
    plotWidth: number,
    plotHeight: number,
    yMin: number,
    yRange: number
  ): void {
    data.forEach((point, index) => {
      const x = this.PADDING.left + (plotWidth * index) / (data.length - 1);
      const y =
        this.PADDING.top +
        plotHeight -
        ((point.dryingTime - yMin) / yRange) * plotHeight;

      const circle = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "circle"
      );
      circle.setAttribute("cx", x.toString());
      circle.setAttribute("cy", y.toString());
      circle.setAttribute("r", "3");
      circle.setAttribute("fill", this.getCategoryColor(point.category));
      circle.setAttribute("stroke", "#fff");
      circle.setAttribute("stroke-width", "1");
      circle.setAttribute("class", "chart-point");

      // Add hover effect
      const title = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "title"
      );
      title.textContent = `${point.hour}:00 - ${this.formatMinutes(
        point.dryingTime
      )}`;
      circle.appendChild(title);

      svg.appendChild(circle);
    });
  }

  private static addAxes(
    svg: SVGElement,
    data: HourlyChartData[],
    plotWidth: number,
    plotHeight: number,
    yMin: number,
    yMax: number
  ): void {
    // X-axis (hours)
    const xAxisGroup = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "g"
    );
    xAxisGroup.setAttribute("class", "chart-x-axis");

    // X-axis labels (every 4 hours)
    for (let i = 0; i < data.length; i += 4) {
      const x = this.PADDING.left + (plotWidth * i) / (data.length - 1);
      const y = this.PADDING.top + plotHeight + 15;

      const text = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "text"
      );
      text.setAttribute("x", x.toString());
      text.setAttribute("y", y.toString());
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("font-size", "11");
      text.setAttribute("fill", "#666");
      text.textContent = `${data[i]?.hour || 0}:00`;
      xAxisGroup.appendChild(text);
    }

    // Y-axis (time)
    const yAxisGroup = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "g"
    );
    yAxisGroup.setAttribute("class", "chart-y-axis");

    // Y-axis labels
    const ySteps = 4;
    for (let i = 0; i <= ySteps; i++) {
      const time = yMin + ((yMax - yMin) * i) / ySteps;
      const y = this.PADDING.top + plotHeight - (plotHeight * i) / ySteps;
      const x = this.PADDING.left - 5;

      const text = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "text"
      );
      text.setAttribute("x", x.toString());
      text.setAttribute("y", (y + 3).toString());
      text.setAttribute("text-anchor", "end");
      text.setAttribute("font-size", "10");
      text.setAttribute("fill", "#666");
      text.textContent = this.formatMinutes(time, true);
      yAxisGroup.appendChild(text);
    }

    svg.appendChild(xAxisGroup);
    svg.appendChild(yAxisGroup);
  }

  private static getCategoryColor(category: string): string {
    switch (category) {
      case "very-fast":
        return "#4CAF50";
      case "fast":
        return "#8BC34A";
      case "normal":
        return "#FFC107";
      case "slow":
        return "#FF9800";
      case "very-slow":
        return "#F44336";
      default:
        return "#9E9E9E";
    }
  }

  private static formatMinutes(
    minutes: number,
    short: boolean = false
  ): string {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);

    if (short) {
      if (hours === 0) return `${mins}m`;
      if (mins === 0) return `${hours}h`;
      return `${hours}h${mins}m`;
    }

    if (hours === 0) {
      return `${mins} minutes`;
    } else if (mins === 0) {
      return `${hours} hour${hours > 1 ? "s" : ""}`;
    } else {
      return `${hours}h ${mins}m`;
    }
  }

  private static getFabricDisplayName(
    fabricType: "thin" | "medium" | "thick"
  ): string {
    switch (fabricType) {
      case "thin":
        return "Thin Fabrics";
      case "medium":
        return "Medium Fabrics";
      case "thick":
        return "Thick Fabrics";
      default:
        return "Medium Fabrics";
    }
  }
}
