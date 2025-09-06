// Risk Predictor - Charts and Visualization JavaScript

/**
 * Chart utilities and visualization components
 */
class RiskPredictorCharts {
    constructor() {
        this.colors = {
            primary: '#667eea',
            secondary: '#764ba2',
            success: '#4CAF50',
            warning: '#FF9800',
            danger: '#F44336',
            info: '#2196F3'
        };
        
        this.gradients = {
            primary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            success: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)',
            warning: 'linear-gradient(135deg, #FF9800 0%, #f57c00 100%)',
            danger: 'linear-gradient(135deg, #F44336 0%, #d32f2f 100%)'
        };
    }

    /**
     * Create animated radial progress chart
     */
    createRadialProgress(container, value, maxValue = 10, options = {}) {
        const defaultOptions = {
            size: 150,
            strokeWidth: 8,
            backgroundColor: '#e2e8f0',
            foregroundColor: this.colors.primary,
            duration: 2000,
            showValue: true,
            showLabel: true,
            label: 'Risk Score'
        };

        const opts = { ...defaultOptions, ...options };
        const radius = (opts.size - opts.strokeWidth) / 2;
        const circumference = 2 * Math.PI * radius;
        const percentage = (value / maxValue) * 100;
        const offset = circumference - (percentage / 100) * circumference;

        // Clear container
        container.innerHTML = '';

        // Create SVG
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', opts.size);
        svg.setAttribute('height', opts.size);
        svg.style.transform = 'rotate(-90deg)';

        // Background circle
        const backgroundCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        backgroundCircle.setAttribute('cx', opts.size / 2);
        backgroundCircle.setAttribute('cy', opts.size / 2);
        backgroundCircle.setAttribute('r', radius);
        backgroundCircle.setAttribute('fill', 'none');
        backgroundCircle.setAttribute('stroke', opts.backgroundColor);
        backgroundCircle.setAttribute('stroke-width', opts.strokeWidth);

        // Progress circle
        const progressCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        progressCircle.setAttribute('cx', opts.size / 2);
        progressCircle.setAttribute('cy', opts.size / 2);
        progressCircle.setAttribute('r', radius);
        progressCircle.setAttribute('fill', 'none');
        progressCircle.setAttribute('stroke', opts.foregroundColor);
        progressCircle.setAttribute('stroke-width', opts.strokeWidth);
        progressCircle.setAttribute('stroke-linecap', 'round');
        progressCircle.setAttribute('stroke-dasharray', circumference);
        progressCircle.setAttribute('stroke-dashoffset', circumference);

        // Add glow effect
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
        filter.setAttribute('id', `glow-${Date.now()}`);
        
        const feGaussianBlur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
        feGaussianBlur.setAttribute('stdDeviation', '3');
        feGaussianBlur.setAttribute('result', 'coloredBlur');
        
        const feMerge = document.createElementNS('http://www.w3.org/2000/svg', 'feMerge');
        const feMergeNode1 = document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode');
        feMergeNode1.setAttribute('in', 'coloredBlur');
        const feMergeNode2 = document.createElementNS('http://www.w3.org/2000/svg', 'feMergeNode');
        feMergeNode2.setAttribute('in', 'SourceGraphic');
        
        feMerge.appendChild(feMergeNode1);
        feMerge.appendChild(feMergeNode2);
        filter.appendChild(feGaussianBlur);
        filter.appendChild(feMerge);
        defs.appendChild(filter);

        progressCircle.setAttribute('filter', `url(#${filter.id})`);

        svg.appendChild(defs);
        svg.appendChild(backgroundCircle);
        svg.appendChild(progressCircle);

        // Create content overlay
        const content = document.createElement('div');
        content.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            text-align: center;
            pointer-events: none;
        `;

        if (opts.showValue) {
            const valueElement = document.createElement('div');
            valueElement.className = 'chart-value';
            valueElement.style.cssText = `
                font-size: ${opts.size * 0.15}px;
                font-weight: 800;
                color: var(--text-primary);
                line-height: 1;
            `;
            valueElement.textContent = '0';
            content.appendChild(valueElement);

            if (opts.showLabel) {
                const labelElement = document.createElement('div');
                labelElement.className = 'chart-label';
                labelElement.style.cssText = `
                    font-size: ${opts.size * 0.08}px;
                    color: var(--text-light);
                    margin-top: 4px;
                `;
                labelElement.textContent = opts.label;
                content.appendChild(labelElement);
            }
        }

        // Create container wrapper
        const wrapper = document.createElement('div');
        wrapper.style.cssText = `
            position: relative;
            display: inline-block;
            width: ${opts.size}px;
            height: ${opts.size}px;
        `;

        wrapper.appendChild(svg);
        wrapper.appendChild(content);
        container.appendChild(wrapper);

        // Animate progress
        setTimeout(() => {
            progressCircle.style.transition = `stroke-dashoffset ${opts.duration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
            progressCircle.setAttribute('stroke-dashoffset', offset);

            // Animate value
            if (opts.showValue) {
                this.animateValue(valueElement, 0, value, opts.duration, 1);
            }
        }, 100);

        return wrapper;
    }

    /**
     * Create horizontal bar chart
     */
    createHorizontalBar(container, data, options = {}) {
        const defaultOptions = {
            height: 40,
            maxValue: Math.max(...data.map(d => d.value)),
            colors: [this.colors.success, this.colors.warning, this.colors.danger],
            showLabels: true,
            showValues: true,
            animate: true
        };

        const opts = { ...defaultOptions, ...options };

        // Clear container
        container.innerHTML = '';

        data.forEach((item, index) => {
            const barContainer = document.createElement('div');
            barContainer.className = 'bar-item';
            barContainer.style.cssText = `
                margin-bottom: var(--spacing-md);
                padding: var(--spacing-sm);
                background: var(--bg-secondary);
                border-radius: var(--radius-md);
            `;

            // Label
            if (opts.showLabels) {
                const label = document.createElement('div');
                label.className = 'bar-label';
                label.style.cssText = `
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: var(--spacing-sm);
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: var(--text-primary);
                `;
                label.innerHTML = `
                    <span>${item.label}</span>
                    ${opts.showValues ? `<span class="bar-value">${item.value}</span>` : ''}
                `;
                barContainer.appendChild(label);
            }

            // Bar track
            const barTrack = document.createElement('div');
            barTrack.className = 'bar-track';
            barTrack.style.cssText = `
                height: ${opts.height}px;
                background: #e2e8f0;
                border-radius: ${opts.height / 2}px;
                overflow: hidden;
                position: relative;
            `;

            // Bar fill
            const barFill = document.createElement('div');
            barFill.className = 'bar-fill';
            const percentage = (item.value / opts.maxValue) * 100;
            const color = opts.colors[index % opts.colors.length];
            
            barFill.style.cssText = `
                height: 100%;
                background: ${color};
                border-radius: ${opts.height / 2}px;
                width: 0%;
                transition: width 1s cubic-bezier(0.4, 0, 0.2, 1);
                position: relative;
                overflow: hidden;
            `;

            // Add shine effect
            const shine = document.createElement('div');
            shine.style.cssText = `
                position: absolute;
                top: 0;
                left: -100%;
                width: 50%;
                height: 100%;
                background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
                transition: left 0.8s ease;
            `;
            barFill.appendChild(shine);

            barTrack.appendChild(barFill);
            barContainer.appendChild(barTrack);
            container.appendChild(barContainer);

            // Animate
            if (opts.animate) {
                setTimeout(() => {
                    barFill.style.width = percentage + '%';
                    // Trigger shine effect
                    setTimeout(() => {
                        shine.style.left = '100%';
                    }, 500);
                }, index * 200);
            } else {
                barFill.style.width = percentage + '%';
            }
        });
    }

    /**
     * Create donut chart
     */
    createDonutChart(container, data, options = {}) {
        const defaultOptions = {
            size: 200,
            strokeWidth: 20,
            colors: [this.colors.success, this.colors.warning, this.colors.danger, this.colors.info],
            showLegend: true,
            centerText: null
        };

        const opts = { ...defaultOptions, ...options };
        const radius = (opts.size - opts.strokeWidth) / 2;
        const circumference = 2 * Math.PI * radius;
        
        const total = data.reduce((sum, item) => sum + item.value, 0);
        
        // Clear container
        container.innerHTML = '';

        // Create SVG
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', opts.size);
        svg.setAttribute('height', opts.size);
        svg.style.transform = 'rotate(-90deg)';

        let currentOffset = 0;

        data.forEach((item, index) => {
            const percentage = (item.value / total) * 100;
            const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
            const strokeDashoffset = -currentOffset;

            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', opts.size / 2);
            circle.setAttribute('cy', opts.size / 2);
            circle.setAttribute('r', radius);
            circle.setAttribute('fill', 'none');
            circle.setAttribute('stroke', opts.colors[index % opts.colors.length]);
            circle.setAttribute('stroke-width', opts.strokeWidth);
            circle.setAttribute('stroke-dasharray', strokeDasharray);
            circle.setAttribute('stroke-dashoffset', strokeDashoffset);
            circle.style.transition = 'stroke-dasharray 1s ease, stroke-dashoffset 1s ease';

            svg.appendChild(circle);
            currentOffset += (percentage / 100) * circumference;
        });

        // Create wrapper
        const wrapper = document.createElement('div');
        wrapper.className = 'donut-chart-wrapper';
        wrapper.style.cssText = `
            display: flex;
            align-items: center;
            gap: var(--spacing-lg);
        `;

        const chartContainer = document.createElement('div');
        chartContainer.style.cssText = `
            position: relative;
            width: ${opts.size}px;
            height: ${opts.size}px;
        `;

        chartContainer.appendChild(svg);

        // Center text
        if (opts.centerText) {
            const centerTextElement = document.createElement('div');
            centerTextElement.style.cssText = `
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                text-align: center;
                font-weight: 700;
                color: var(--text-primary);
            `;
            centerTextElement.innerHTML = opts.centerText;
            chartContainer.appendChild(centerTextElement);
        }

        wrapper.appendChild(chartContainer);

        // Legend
        if (opts.showLegend) {
            const legend = document.createElement('div');
            legend.className = 'chart-legend';
            legend.style.cssText = `
                display: flex;
                flex-direction: column;
                gap: var(--spacing-sm);
            `;

            data.forEach((item, index) => {
                const legendItem = document.createElement('div');
                legendItem.className = 'legend-item';
                legendItem.style.cssText = `
                    display: flex;
                    align-items: center;
                    gap: var(--spacing-sm);
                    font-size: 0.875rem;
                `;

                const colorBox = document.createElement('div');
                colorBox.style.cssText = `
                    width: 16px;
                    height: 16px;
                    border-radius: 4px;
                    background: ${opts.colors[index % opts.colors.length]};
                `;

                const label = document.createElement('span');
                label.textContent = `${item.label} (${item.value})`;
                label.style.color = 'var(--text-secondary)';

                legendItem.appendChild(colorBox);
                legendItem.appendChild(label);
                legend.appendChild(legendItem);
            });

            wrapper.appendChild(legend);
        }

        container.appendChild(wrapper);
        return wrapper;
    }

    /**
     * Create trend line chart
     */
    createTrendChart(container, data, options = {}) {
        const defaultOptions = {
            width: 400,
            height: 200,
            color: this.colors.primary,
            strokeWidth: 3,
            showDots: true,
            showGrid: true,
            animate: true
        };

        const opts = { ...defaultOptions, ...options };
        
        // Clear container
        container.innerHTML = '';

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', opts.width);
        svg.setAttribute('height', opts.height);
        svg.style.background = 'var(--bg-secondary)';
        svg.style.borderRadius = 'var(--radius-md)';

        const maxValue = Math.max(...data.map(d => d.value));
        const minValue = Math.min(...data.map(d => d.value));
        const valueRange = maxValue - minValue || 1;

        const padding = 40;
        const chartWidth = opts.width - padding * 2;
        const chartHeight = opts.height - padding * 2;

        // Grid lines
        if (opts.showGrid) {
            for (let i = 0; i <= 5; i++) {
                const y = padding + (chartHeight / 5) * i;
                const gridLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                gridLine.setAttribute('x1', padding);
                gridLine.setAttribute('y1', y);
                gridLine.setAttribute('x2', opts.width - padding);
                gridLine.setAttribute('y2', y);
                gridLine.setAttribute('stroke', '#e2e8f0');
                gridLine.setAttribute('stroke-width', '1');
                svg.appendChild(gridLine);
            }
        }

        // Create path
        let pathData = '';
        data.forEach((point, index) => {
            const x = padding + (chartWidth / (data.length - 1)) * index;
            const y = opts.height - padding - ((point.value - minValue) / valueRange) * chartHeight;
            
            if (index === 0) {
                pathData += `M ${x} ${y}`;
            } else {
                pathData += ` L ${x} ${y}`;
            }
        });

        // Line path
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', pathData);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', opts.color);
        path.setAttribute('stroke-width', opts.strokeWidth);
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');

        if (opts.animate) {
            const pathLength = path.getTotalLength();
            path.style.strokeDasharray = pathLength;
            path.style.strokeDashoffset = pathLength;
            path.style.transition = 'stroke-dashoffset 2s ease';
        }

        svg.appendChild(path);

        // Data points
        if (opts.showDots) {
            data.forEach((point, index) => {
                const x = padding + (chartWidth / (data.length - 1)) * index;
                const y = opts.height - padding - ((point.value - minValue) / valueRange) * chartHeight;
                
                const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                circle.setAttribute('cx', x);
                circle.setAttribute('cy', y);
                circle.setAttribute('r', '4');
                circle.setAttribute('fill', opts.color);
                circle.setAttribute('stroke', 'white');
                circle.setAttribute('stroke-width', '2');
                
                if (opts.animate) {
                    circle.style.opacity = '0';
                    circle.style.transition = `opacity 0.5s ease ${index * 0.1}s`;
                }

                svg.appendChild(circle);
            });
        }

        container.appendChild(svg);

        // Trigger animations
        if (opts.animate) {
            setTimeout(() => {
                path.style.strokeDashoffset = '0';
                
                if (opts.showDots) {
                    svg.querySelectorAll('circle').forEach(circle => {
                        circle.style.opacity = '1';
                    });
                }
            }, 100);
        }

        return svg;
    }

    /**
     * Animate numeric value
     */
    animateValue(element, start, end, duration, decimals = 0) {
        const range = end - start;
        const increment = range / (duration / 16);
        let current = start;
        
        const timer = setInterval(() => {
            current += increment;
            if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
                current = end;
                clearInterval(timer);
            }
            element.textContent = current.toFixed(decimals);
        }, 16);
    }

    /**
     * Get color based on risk level
     */
    getRiskColor(value, maxValue = 10) {
        const percentage = (value / maxValue) * 100;
        
        if (percentage < 30) return this.colors.success;
        if (percentage < 60) return this.colors.warning;
        return this.colors.danger;
    }

    /**
     * Create gauge chart
     */
    createGaugeChart(container, value, maxValue = 10, options = {}) {
        const defaultOptions = {
            size: 200,
            strokeWidth: 15,
            startAngle: -90,
            endAngle: 90,
            showValue: true,
            showScale: true
        };

        const opts = { ...defaultOptions, ...options };
        const radius = (opts.size - opts.strokeWidth) / 2;
        const center = opts.size / 2;
        
        // Calculate angles
        const startAngle = (opts.startAngle * Math.PI) / 180;
        const endAngle = (opts.endAngle * Math.PI) / 180;
        const totalAngle = endAngle - startAngle;
        const valueAngle = startAngle + (value / maxValue) * totalAngle;

        // Clear container
        container.innerHTML = '';

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', opts.size);
        svg.setAttribute('height', opts.size);

        // Background arc
        const bgPath = this.describeArc(center, center, radius, opts.startAngle, opts.endAngle);
        const backgroundArc = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        backgroundArc.setAttribute('d', bgPath);
        backgroundArc.setAttribute('fill', 'none');
        backgroundArc.setAttribute('stroke', '#e2e8f0');
        backgroundArc.setAttribute('stroke-width', opts.strokeWidth);
        backgroundArc.setAttribute('stroke-linecap', 'round');
        svg.appendChild(backgroundArc);

        // Value arc
        const valuePath = this.describeArc(center, center, radius, opts.startAngle, (valueAngle * 180) / Math.PI);
        const valueArc = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        valueArc.setAttribute('d', valuePath);
        valueArc.setAttribute('fill', 'none');
        valueArc.setAttribute('stroke', this.getRiskColor(value, maxValue));
        valueArc.setAttribute('stroke-width', opts.strokeWidth);
        valueArc.setAttribute('stroke-linecap', 'round');
        svg.appendChild(valueArc);

        // Scale marks
        if (opts.showScale) {
            for (let i = 0; i <= maxValue; i++) {
                const angle = startAngle + (i / maxValue) * totalAngle;
                const x1 = center + (radius - opts.strokeWidth / 2) * Math.cos(angle);
                const y1 = center + (radius - opts.strokeWidth / 2) * Math.sin(angle);
                const x2 = center + (radius - opts.strokeWidth) * Math.cos(angle);
                const y2 = center + (radius - opts.strokeWidth) * Math.sin(angle);

                const tick = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                tick.setAttribute('x1', x1);
                tick.setAttribute('y1', y1);
                tick.setAttribute('x2', x2);
                tick.setAttribute('y2', y2);
                tick.setAttribute('stroke', '#999');
                tick.setAttribute('stroke-width', '2');
                svg.appendChild(tick);
            }
        }

        container.appendChild(svg);

        // Value display
        if (opts.showValue) {
            const valueDisplay = document.createElement('div');
            valueDisplay.style.cssText = `
                position: absolute;
                top: 70%;
                left: 50%;
                transform: translate(-50%, -50%);
                text-align: center;
                font-size: ${opts.size * 0.12}px;
                font-weight: 800;
                color: var(--text-primary);
            `;
            valueDisplay.textContent = value.toFixed(1);
            
            const wrapper = document.createElement('div');
            wrapper.style.position = 'relative';
            wrapper.appendChild(svg);
            wrapper.appendChild(valueDisplay);
            
            container.appendChild(wrapper);
        }
    }

    /**
     * Helper function to describe an arc path
     */
    describeArc(x, y, radius, startAngle, endAngle) {
        const start = this.polarToCartesian(x, y, radius, endAngle);
        const end = this.polarToCartesian(x, y, radius, startAngle);
        const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
        
        return [
            "M", start.x, start.y,
            "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y
        ].join(" ");
    }

    /**
     * Helper function to convert polar to cartesian coordinates
     */
    polarToCartesian(centerX, centerY, radius, angleInDegrees) {
        const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
        return {
            x: centerX + (radius * Math.cos(angleInRadians)),
            y: centerY + (radius * Math.sin(angleInRadians))
        };
    }
}

// Initialize charts globally
window.RiskPredictorCharts = new RiskPredictorCharts();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RiskPredictorCharts;
}
