export class DryingTimeChart {
    static createHourlyChart(dryingTimeResults, fabricType) {
        const chartContainer = document.createElement("div");
        chartContainer.className = "drying-time-chart";
        chartContainer.style.cssText = `
      width: 100%;
      max-width: ${this.CHART_WIDTH}px;
      margin: 10px auto;
      background: #f8f9fa;
      border-radius: 8px;
      padding: 10px;
      box-sizing: border-box;
    `;
        // Create title
        const title = document.createElement("div");
        title.className = "chart-title";
        title.textContent = `Hourly Drying Times (${this.getFabricDisplayName(fabricType)})`;
        title.style.cssText = `
      font-size: 12px;
      font-weight: 600;
      text-align: center;
      margin-bottom: 8px;
      color: #495057;
    `;
        chartContainer.appendChild(title);
        // Convert drying times to chart data
        const chartData = dryingTimeResults.map((result, index) => ({
            hour: index,
            value: result.totalMinutes,
            category: result.category,
        }));
        // Create SVG chart
        const svg = this.createSVGChart(chartData);
        chartContainer.appendChild(svg);
        // Add legend
        const legend = this.createLegend();
        chartContainer.appendChild(legend);
        return chartContainer;
    }
    static createSVGChart(data) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("width", this.CHART_WIDTH.toString());
        svg.setAttribute("height", this.CHART_HEIGHT.toString());
        svg.style.cssText = "display: block; margin: 0 auto;";
        const chartWidth = this.CHART_WIDTH - this.MARGIN.left - this.MARGIN.right;
        const chartHeight = this.CHART_HEIGHT - this.MARGIN.top - this.MARGIN.bottom;
        // Calculate scales
        const maxValue = Math.max(...data.map((d) => d.value));
        const minValue = Math.min(...data.map((d) => d.value));
        const valueRange = maxValue - minValue;
        // Add some padding to the scale
        const paddedMax = maxValue + valueRange * 0.1;
        const paddedMin = Math.max(0, minValue - valueRange * 0.1);
        // Create background
        const background = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        background.setAttribute("width", this.CHART_WIDTH.toString());
        background.setAttribute("height", this.CHART_HEIGHT.toString());
        background.setAttribute("fill", "#ffffff");
        background.setAttribute("stroke", "#e9ecef");
        background.setAttribute("stroke-width", "1");
        background.setAttribute("rx", "4");
        svg.appendChild(background);
        // Create chart group
        const chartGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
        chartGroup.setAttribute("transform", `translate(${this.MARGIN.left}, ${this.MARGIN.top})`);
        svg.appendChild(chartGroup);
        // Add grid lines (horizontal)
        for (let i = 0; i <= 4; i++) {
            const y = (chartHeight / 4) * i;
            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", "0");
            line.setAttribute("y1", y.toString());
            line.setAttribute("x2", chartWidth.toString());
            line.setAttribute("y2", y.toString());
            line.setAttribute("stroke", "#e9ecef");
            line.setAttribute("stroke-width", "1");
            chartGroup.appendChild(line);
        }
        // Create line path
        const pathData = data
            .map((point, index) => {
            const x = (chartWidth / (data.length - 1)) * index;
            const y = chartHeight -
                ((point.value - paddedMin) / (paddedMax - paddedMin)) * chartHeight;
            return `${index === 0 ? "M" : "L"} ${x} ${y}`;
        })
            .join(" ");
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", pathData);
        path.setAttribute("stroke", "#007bff");
        path.setAttribute("stroke-width", "2");
        path.setAttribute("fill", "none");
        chartGroup.appendChild(path);
        // Add data points
        data.forEach((point, index) => {
            const x = (chartWidth / (data.length - 1)) * index;
            const y = chartHeight -
                ((point.value - paddedMin) / (paddedMax - paddedMin)) * chartHeight;
            const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            circle.setAttribute("cx", x.toString());
            circle.setAttribute("cy", y.toString());
            circle.setAttribute("r", "3");
            circle.setAttribute("fill", this.getCategoryColor(point.category));
            circle.setAttribute("stroke", "#ffffff");
            circle.setAttribute("stroke-width", "1");
            // Add tooltip
            const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
            const hours = Math.floor(point.value / 60);
            const minutes = point.value % 60;
            const timeString = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
            title.textContent = `${point.hour}:00 - ${timeString}`;
            circle.appendChild(title);
            chartGroup.appendChild(circle);
        });
        // Add axes labels
        // X-axis labels (every 4 hours)
        for (let hour = 0; hour < 24; hour += 4) {
            const x = (chartWidth / 23) * hour;
            const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute("x", x.toString());
            text.setAttribute("y", (chartHeight + 15).toString());
            text.setAttribute("text-anchor", "middle");
            text.setAttribute("font-size", "10");
            text.setAttribute("fill", "#6c757d");
            text.textContent = `${hour}:00`;
            chartGroup.appendChild(text);
        }
        // Y-axis labels
        for (let i = 0; i <= 4; i++) {
            const value = paddedMin + ((paddedMax - paddedMin) / 4) * (4 - i);
            const y = (chartHeight / 4) * i + 3;
            const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
            text.setAttribute("x", "-5");
            text.setAttribute("y", y.toString());
            text.setAttribute("text-anchor", "end");
            text.setAttribute("font-size", "10");
            text.setAttribute("fill", "#6c757d");
            const hours = Math.floor(value / 60);
            const minutes = Math.round(value % 60);
            if (hours > 0) {
                text.textContent = minutes > 0 ? `${hours}h${minutes}m` : `${hours}h`;
            }
            else {
                text.textContent = `${Math.round(value)}m`;
            }
            chartGroup.appendChild(text);
        }
        return svg;
    }
    static createLegend() {
        const legend = document.createElement("div");
        legend.className = "chart-legend";
        legend.style.cssText = `
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 8px;
      font-size: 10px;
    `;
        const categories = [
            { key: "very-fast", label: "Very Fast", color: "#28a745" },
            { key: "fast", label: "Fast", color: "#17a2b8" },
            { key: "normal", label: "Normal", color: "#007bff" },
            { key: "slow", label: "Slow", color: "#ffc107" },
            { key: "very-slow", label: "Very Slow", color: "#dc3545" },
        ];
        categories.forEach((category) => {
            const item = document.createElement("div");
            item.style.cssText = `
        display: flex;
        align-items: center;
        gap: 4px;
      `;
            const dot = document.createElement("div");
            dot.style.cssText = `
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background-color: ${category.color};
      `;
            const label = document.createElement("span");
            label.textContent = category.label;
            label.style.color = "#6c757d";
            item.appendChild(dot);
            item.appendChild(label);
            legend.appendChild(item);
        });
        return legend;
    }
    static getCategoryColor(category) {
        const colors = {
            "very-fast": "#28a745",
            fast: "#17a2b8",
            normal: "#007bff",
            slow: "#ffc107",
            "very-slow": "#dc3545",
        };
        return colors[category] || "#007bff";
    }
    static getFabricDisplayName(fabricType) {
        const names = {
            thin: "Thin Fabrics",
            medium: "Medium Fabrics",
            thick: "Thick Fabrics",
        };
        return names[fabricType] || fabricType;
    }
}
DryingTimeChart.CHART_HEIGHT = 120;
DryingTimeChart.CHART_WIDTH = 300;
DryingTimeChart.MARGIN = { top: 10, right: 10, bottom: 25, left: 40 };
//# sourceMappingURL=chart.js.map