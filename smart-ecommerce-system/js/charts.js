/* ==========================================================================
   NexStock Charts Module — Chart.js Analytics & Dynamic Theme Sync
   ========================================================================== */

(function (global) {
  'use strict';

  const REVENUE_SERIES = {
    '7d': {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      gross: [31400, 34200, 29850, 41600, 45100, 38900, 47200],
      net: [10680, 11630, 10150, 14220, 15640, 13180, 16250],
      aov: 152.4,
      margin: '34.4%'
    },
    '30d': {
      labels: ['Day 1', 'Day 4', 'Day 7', 'Day 10', 'Day 13', 'Day 16', 'Day 19', 'Day 22', 'Day 25', 'Day 30'],
      gross: [18400, 22100, 20800, 26400, 25100, 29800, 31200, 34900, 36800, 39420],
      net: [6210, 7490, 7010, 9020, 8580, 10290, 10760, 12120, 12780, 13690],
      aov: 148.5,
      margin: '34.2%'
    },
    '90d': {
      labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12'],
      gross: [54200, 58100, 55900, 62400, 65800, 63200, 69500, 73400, 71800, 78200, 82600, 86400],
      net: [18200, 19650, 18900, 21300, 22580, 21700, 23980, 25410, 24900, 27220, 28900, 30450],
      aov: 144.8,
      margin: '34.8%'
    },
    '1y': {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      gross: [184200, 196400, 218900, 209500, 234100, 248600, 241200, 262800, 274500, 284920, 312400, 298100],
      net: [61200, 65800, 73900, 70200, 79600, 85200, 82100, 90100, 94500, 98400, 109300, 104100],
      aov: 146.2,
      margin: '34.6%'
    }
  };

  const MONTHLY_SALES = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    revenue: [184200, 196400, 218900, 209500, 234100, 248600, 241200, 262800, 274500, 284920, 312400, 298100],
    units: [2410, 2580, 2890, 2740, 3090, 3280, 3190, 3460, 3620, 3842, 4120, 3950]
  };

  let ctxHooks = {
    formatCurrency: (val) => `$${Number(val).toLocaleString('en-US')}`,
    convertCurrency: (val) => val,
    getProducts: () => [],
    getOrders: () => [],
    getAddedRevenueDelta: () => 0,
    getAddedOrdersDelta: () => 0
  };

  let currentRange = '30d';
  let currentSalesMetric = 'revenue';
  let currentForecastSku = 'all';
  let currentForecastHorizon = '30d';

  const instances = {
    revenue: null,
    monthlySales: null,
    analyticsRevenue: null,
    analyticsMonthly: null,
    channel: null,
    category: null,
    fulfillment: null,
    forecastDemand: null,
    forecastTrend: null
  };

  function getThemeColors() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      isDark,
      text: isDark ? '#94a3b8' : '#64748b',
      title: isDark ? '#f8fafc' : '#0f172a',
      grid: isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.06)',
      tooltipBg: isDark ? '#1e293b' : '#0f172a',
      tooltipBorder: isDark ? 'rgba(148, 163, 184, 0.25)' : '#1e293b',
      surface: isDark ? '#111827' : '#ffffff',
      accent: isDark ? '#6366f1' : '#4f46e5',
      accentSoftTop: isDark ? 'rgba(99, 102, 241, 0.34)' : 'rgba(79, 70, 229, 0.24)',
      accentSoftBottom: isDark ? 'rgba(99, 102, 241, 0.01)' : 'rgba(79, 70, 229, 0.01)',
      sky: isDark ? '#38bdf8' : '#0284c7',
      emerald: isDark ? '#34d399' : '#059669',
      amber: isDark ? '#fbbf24' : '#d97706',
      rose: isDark ? '#f87171' : '#dc2626',
      barMuted: isDark ? 'rgba(99, 102, 241, 0.28)' : 'rgba(79, 70, 229, 0.22)'
    };
  }

  function createAreaGradient(canvasCtx, colors) {
    const gradient = canvasCtx.createLinearGradient(0, 0, 0, 260);
    gradient.addColorStop(0, colors.accentSoftTop);
    gradient.addColorStop(1, colors.accentSoftBottom);
    return gradient;
  }

  function formatCompactMoney(val) {
    const converted = ctxHooks.convertCurrency(val);
    const symbol = ctxHooks.formatCurrency(0).replace(/[0-9.,\s-]/g, '');
    if (converted >= 1000000) return `${symbol}${(converted / 1000000).toFixed(1)}M`;
    if (converted >= 1000) return `${symbol}${Math.round(converted / 1000)}K`;
    return `${symbol}${Math.round(converted)}`;
  }

  function getCommonTooltip(colors) {
    return {
      backgroundColor: colors.tooltipBg,
      titleColor: '#f8fafc',
      bodyColor: '#e2e8f0',
      borderColor: colors.tooltipBorder,
      borderWidth: 1,
      padding: 12,
      cornerRadius: 10,
      displayColors: true,
      boxPadding: 5,
      titleFont: { family: "'Plus Jakarta Sans', sans-serif", size: 12, weight: '700' },
      bodyFont: { family: "'JetBrains Mono', monospace", size: 12 }
    };
  }

  function buildRevenueSeries(range) {
    const base = REVENUE_SERIES[range] || REVENUE_SERIES['30d'];
    const delta = ctxHooks.getAddedRevenueDelta();
    const gross = base.gross.slice();
    const net = base.net.slice();
    if (delta > 0) {
      gross[gross.length - 1] += delta;
      net[net.length - 1] += Math.round(delta * 0.34);
    }
    return { ...base, gross, net };
  }

  function renderRevenueLineOnCanvas(canvasId, instanceKey, rangeOverride) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;
    const c2d = canvas.getContext('2d');
    const colors = getThemeColors();
    const series = buildRevenueSeries(rangeOverride || currentRange);

    if (instances[instanceKey]) {
      instances[instanceKey].destroy();
    }

    instances[instanceKey] = new Chart(c2d, {
      type: 'line',
      data: {
        labels: series.labels,
        datasets: [
          {
            label: 'Gross Revenue',
            data: series.gross,
            borderColor: colors.accent,
            backgroundColor: createAreaGradient(c2d, colors),
            fill: true,
            tension: 0.38,
            borderWidth: 2.6,
            pointRadius: 3,
            pointHoverRadius: 6,
            pointBackgroundColor: colors.accent,
            pointBorderColor: colors.surface,
            pointBorderWidth: 2
          },
          {
            label: 'Net Profit',
            data: series.net,
            borderColor: colors.sky,
            backgroundColor: 'transparent',
            borderDash: [5, 5],
            tension: 0.38,
            borderWidth: 2,
            pointRadius: 2,
            pointHoverRadius: 5,
            pointBackgroundColor: colors.sky,
            pointBorderColor: colors.surface,
            pointBorderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              color: colors.text,
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 8,
              boxHeight: 8,
              padding: 16,
              font: { family: "'Plus Jakarta Sans', sans-serif", size: 12, weight: '600' }
            }
          },
          tooltip: {
            ...getCommonTooltip(colors),
            callbacks: {
              label: (context) => ` ${context.dataset.label}: ${ctxHooks.formatCurrency(context.parsed.y)}`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: colors.text,
              font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 }
            }
          },
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: colors.grid },
            ticks: {
              color: colors.text,
              font: { family: "'JetBrains Mono', monospace", size: 11 },
              callback: (val) => formatCompactMoney(val)
            }
          }
        }
      }
    });
  }

  function initRevenueChart() {
    renderRevenueLineOnCanvas('revenueChart', 'revenue', currentRange);
  }

  function renderMonthlyBarOnCanvas(canvasId, instanceKey, metricOverride) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;
    const c2d = canvas.getContext('2d');
    const colors = getThemeColors();
    const isRevenue = (metricOverride || currentSalesMetric) === 'revenue';

    const dataArr = (isRevenue ? MONTHLY_SALES.revenue : MONTHLY_SALES.units).slice();
    if (isRevenue) {
      dataArr[11] += ctxHooks.getAddedRevenueDelta();
    } else {
      dataArr[11] += ctxHooks.getAddedOrdersDelta();
    }

    const maxVal = Math.max(...dataArr);
    const barColors = dataArr.map((val, idx) =>
      val === maxVal || idx === dataArr.length - 1 ? colors.accent : colors.barMuted
    );

    if (instances[instanceKey]) {
      instances[instanceKey].destroy();
    }

    instances[instanceKey] = new Chart(c2d, {
      type: 'bar',
      data: {
        labels: MONTHLY_SALES.labels,
        datasets: [
          {
            label: isRevenue ? 'Monthly Revenue' : 'Monthly Orders',
            data: dataArr,
            backgroundColor: barColors,
            hoverBackgroundColor: colors.accent,
            borderRadius: 6,
            borderSkipped: false,
            maxBarThickness: 26
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            ...getCommonTooltip(colors),
            callbacks: {
              label: (context) => {
                const v = context.parsed.y;
                return isRevenue
                  ? ` Revenue: ${ctxHooks.formatCurrency(v)}`
                  : ` Orders: ${v.toLocaleString('en-US')}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: colors.text,
              font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 }
            }
          },
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: colors.grid },
            ticks: {
              color: colors.text,
              font: { family: "'JetBrains Mono', monospace", size: 11 },
              callback: (val) => (isRevenue ? formatCompactMoney(val) : val.toLocaleString('en-US'))
            }
          }
        }
      }
    });
  }

  function initMonthlySalesChart() {
    renderMonthlyBarOnCanvas('monthlySalesChart', 'monthlySales', currentSalesMetric);
  }

  function renderAnalyticsViewCharts() {
    if (typeof Chart === 'undefined') return;
    const colors = getThemeColors();
    const products = ctxHooks.getProducts();
    const orders = ctxHooks.getOrders();

    // Revenue & Monthly Sales charts inside Analytics & Reports page
    renderRevenueLineOnCanvas('analyticsRevenueChart', 'analyticsRevenue', '1y');
    renderMonthlyBarOnCanvas('analyticsMonthlyChart', 'analyticsMonthly', 'revenue');

    // 1. Channel Chart (Doughnut)
    const channelCanvas = document.getElementById('channelChart');
    if (channelCanvas) {
      if (instances.channel) instances.channel.destroy();
      instances.channel = new Chart(channelCanvas.getContext('2d'), {
        type: 'doughnut',
        data: {
          labels: ['Direct Storefront', 'B2B Enterprise', 'Marketplaces', 'Mobile App'],
          datasets: [
            {
              data: [52, 26, 14, 8],
              backgroundColor: [colors.accent, colors.sky, colors.emerald, colors.amber],
              borderColor: colors.surface,
              borderWidth: 3,
              hoverOffset: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '66%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: colors.text,
                usePointStyle: true,
                padding: 14,
                font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: '600' }
              }
            },
            tooltip: {
              ...getCommonTooltip(colors),
              callbacks: {
                label: (ctx) => ` ${ctx.label}: ${ctx.parsed}% of revenue`
              }
            }
          }
        }
      });
    }

    // 2. Category Revenue Chart (Horizontal Bar computed from live products)
    const categoryCanvas = document.getElementById('categoryChart');
    if (categoryCanvas) {
      const categoryTotals = {};
      products.forEach((p) => {
        categoryTotals[p.category] = (categoryTotals[p.category] || 0) + p.sold * p.price;
      });
      const catLabels = Object.keys(categoryTotals);
      const catValues = catLabels.map((k) => categoryTotals[k]);

      if (instances.category) instances.category.destroy();
      instances.category = new Chart(categoryCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: catLabels,
          datasets: [
            {
              label: 'Category Revenue',
              data: catValues,
              backgroundColor: colors.sky,
              borderRadius: 6,
              maxBarThickness: 20
            }
          ]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              ...getCommonTooltip(colors),
              callbacks: {
                label: (ctx) => ` Revenue: ${ctxHooks.formatCurrency(ctx.parsed.x)}`
              }
            }
          },
          scales: {
            x: {
              border: { display: false },
              grid: { color: colors.grid },
              ticks: {
                color: colors.text,
                font: { family: "'JetBrains Mono', monospace", size: 10 },
                callback: (val) => formatCompactMoney(val)
              }
            },
            y: {
              border: { display: false },
              grid: { display: false },
              ticks: {
                color: colors.text,
                font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: '600' }
              }
            }
          }
        }
      });
    }

    // 3. Fulfillment / Order Status Distribution (computed from live orders)
    const fulfillmentCanvas = document.getElementById('fulfillmentChart');
    if (fulfillmentCanvas) {
      const statuses = ['Completed', 'Shipped', 'Processing', 'Pending', 'Cancelled'];
      const statusCounts = statuses.map((s) => orders.filter((o) => o.status === s).length);

      if (instances.fulfillment) instances.fulfillment.destroy();
      instances.fulfillment = new Chart(fulfillmentCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: statuses,
          datasets: [
            {
              label: 'Orders',
              data: statusCounts,
              backgroundColor: [colors.emerald, colors.sky, colors.accent, colors.amber, colors.rose],
              borderRadius: 6,
              maxBarThickness: 28
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              ...getCommonTooltip(colors),
              callbacks: {
                label: (ctx) => ` Orders: ${ctx.parsed.y}`
              }
            }
          },
          scales: {
            x: {
              border: { display: false },
              grid: { display: false },
              ticks: { color: colors.text, font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 } }
            },
            y: {
              beginAtZero: true,
              border: { display: false },
              grid: { color: colors.grid },
              ticks: {
                stepSize: 1,
                color: colors.text,
                font: { family: "'JetBrains Mono', monospace", size: 11 }
              }
            }
          }
        }
      });
    }
  }

  function updateRevenueRange(range) {
    if (REVENUE_SERIES[range]) {
      currentRange = range;
    }
    const series = buildRevenueSeries(currentRange);
    initRevenueChart();
    return {
      aov: series.aov,
      margin: series.margin,
      peak: Math.max(...series.gross)
    };
  }

  function updateSalesMetric(metric) {
    currentSalesMetric = metric === 'units' ? 'units' : 'revenue';
    initMonthlySalesChart();
    return {
      peakMonth: currentSalesMetric === 'revenue'
        ? `Nov • ${formatCompactMoney(312400)}`
        : 'Nov • 4,120 orders',
      yoy: currentSalesMetric === 'revenue' ? '+19.4%' : '+16.8%'
    };
  }

  function renderForecastingCharts(skuId, horizon) {
    if (typeof Chart === 'undefined') return;
    if (skuId) currentForecastSku = skuId;
    if (horizon) currentForecastHorizon = horizon;

    const colors = getThemeColors();
    const products = ctxHooks.getProducts();
    const selectedProduct = currentForecastSku === 'all'
      ? null
      : products.find((p) => p.id === currentForecastSku);

    const baseMonthlyUnits = selectedProduct
      ? Math.max(40, Math.round(selectedProduct.sold / 6))
      : products.reduce((sum, p) => sum + Math.round(p.sold / 6), 0);

    const steps = currentForecastHorizon === '90d' ? 6 : currentForecastHorizon === '60d' ? 4 : 4;
    const stepLabels = currentForecastHorizon === '90d'
      ? ['W-4', 'W-2', 'Now', 'Wk +2', 'Wk +4', 'Wk +6', 'Wk +8', 'Wk +10', 'Wk +12']
      : currentForecastHorizon === '60d'
        ? ['W-3', 'W-2', 'W-1', 'Now', 'Wk +2', 'Wk +4', 'Wk +6', 'Wk +8']
        : ['W-3', 'W-2', 'W-1', 'Now', 'Wk +1', 'Wk +2', 'Wk +3', 'Wk +4'];

    const histCount = currentForecastHorizon === '90d' ? 3 : 4;
    const actualSeries = [];
    const predictedSeries = [];
    const upperBand = [];
    const weeklyBase = Math.max(12, Math.round(baseMonthlyUnits / 4));

    stepLabels.forEach((_, idx) => {
      const wave = Math.sin(idx * 0.75) * 0.08;
      if (idx < histCount) {
        const val = Math.round(weeklyBase * (0.88 + idx * 0.04 + wave));
        actualSeries.push(val);
        predictedSeries.push(idx === histCount - 1 ? val : null);
        upperBand.push(idx === histCount - 1 ? val : null);
      } else {
        actualSeries.push(null);
        const growthFactor = 1 + (idx - histCount + 1) * 0.055 + wave;
        const pred = Math.round(weeklyBase * growthFactor);
        predictedSeries.push(pred);
        upperBand.push(Math.round(pred * 1.12));
      }
    });

    const demandCanvas = document.getElementById('forecastDemandChart');
    if (demandCanvas) {
      const c2d = demandCanvas.getContext('2d');
      if (instances.forecastDemand) instances.forecastDemand.destroy();

      instances.forecastDemand = new Chart(c2d, {
        type: 'line',
        data: {
          labels: stepLabels,
          datasets: [
            {
              label: 'Historical Units',
              data: actualSeries,
              borderColor: colors.text,
              backgroundColor: 'transparent',
              tension: 0.35,
              borderWidth: 2.3,
              pointRadius: 3.5,
              spanGaps: false
            },
            {
              label: 'Predicted Demand (Demo)',
              data: predictedSeries,
              borderColor: colors.accent,
              backgroundColor: createAreaGradient(c2d, colors),
              fill: true,
              borderDash: [6, 4],
              tension: 0.38,
              borderWidth: 2.8,
              pointRadius: 4,
              pointBackgroundColor: colors.accent,
              spanGaps: false
            },
            {
              label: 'Upper Confidence (Demo)',
              data: upperBand,
              borderColor: colors.sky,
              backgroundColor: 'transparent',
              borderDash: [2, 4],
              tension: 0.38,
              borderWidth: 1.5,
              pointRadius: 0,
              spanGaps: false
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: {
              position: 'top',
              align: 'end',
              labels: {
                color: colors.text,
                usePointStyle: true,
                padding: 12,
                font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: '600' }
              }
            },
            tooltip: {
              ...getCommonTooltip(colors),
              callbacks: {
                label: (ctx) => ctx.parsed.y !== null ? ` ${ctx.dataset.label}: ${ctx.parsed.y.toLocaleString('en-US')} units` : null
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              border: { display: false },
              ticks: { color: colors.text, font: { size: 11 } }
            },
            y: {
              beginAtZero: true,
              border: { display: false },
              grid: { color: colors.grid },
              ticks: {
                color: colors.text,
                font: { family: "'JetBrains Mono', monospace", size: 11 },
                callback: (v) => `${v} u`
              }
            }
          }
        }
      });
    }

    const trendCanvas = document.getElementById('forecastTrendChart');
    if (trendCanvas) {
      const catTotals = {};
      products.forEach((p) => {
        catTotals[p.category] = (catTotals[p.category] || 0) + Math.round(p.sold / 12);
      });
      const labels = Object.keys(catTotals);
      const currentRunRate = labels.map((c) => catTotals[c]);
      const projectedRunRate = currentRunRate.map((v, idx) => Math.round(v * (1.14 + (idx % 3) * 0.05)));

      if (instances.forecastTrend) instances.forecastTrend.destroy();
      instances.forecastTrend = new Chart(trendCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Current Monthly Units',
              data: currentRunRate,
              backgroundColor: colors.barMuted,
              borderRadius: 6,
              maxBarThickness: 20
            },
            {
              label: 'Sample Projected Units',
              data: projectedRunRate,
              backgroundColor: colors.emerald,
              borderRadius: 6,
              maxBarThickness: 20
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              align: 'end',
              labels: {
                color: colors.text,
                usePointStyle: true,
                padding: 12,
                font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: '600' }
              }
            },
            tooltip: {
              ...getCommonTooltip(colors),
              callbacks: {
                label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y.toLocaleString('en-US')} units`
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              border: { display: false },
              ticks: { color: colors.text, font: { size: 11 } }
            },
            y: {
              beginAtZero: true,
              border: { display: false },
              grid: { color: colors.grid },
              ticks: { color: colors.text, font: { family: "'JetBrains Mono', monospace", size: 11 } }
            }
          }
        }
      });
    }
    void steps;
  }

  function updateTheme() {
    initRevenueChart();
    initMonthlySalesChart();
    const analyticsView = document.getElementById('view-analytics');
    if (analyticsView && !analyticsView.hidden) {
      renderAnalyticsViewCharts();
    }
    const forecastView = document.getElementById('view-forecasting');
    if (forecastView && !forecastView.hidden) {
      renderForecastingCharts();
    }
  }

  function resizeAll() {
    Object.values(instances).forEach((chart) => {
      if (chart && typeof chart.resize === 'function') {
        chart.resize();
      }
    });
  }

  function init(hooks) {
    if (hooks) {
      ctxHooks = { ...ctxHooks, ...hooks };
    }
    initRevenueChart();
    initMonthlySalesChart();
  }

  global.NexCharts = {
    init,
    updateRevenueRange,
    updateSalesMetric,
    renderAnalyticsViewCharts,
    renderForecastingCharts,
    updateTheme,
    resizeAll
  };
})(window);
