// archive_charts.js
// Charts for Archive tab — Top Violations (horizontal bar, fixed container height) and Platform Distribution (doughnut, matched height)

const GOV_COLORS = {
  blue: '#094293',
  orange: '#ee781d',
  lightBlue: '#42a5f5',
  darkBlue: '#1565c0',
  lightGray: '#f2f6fa'
};

let topViolationsChart;
let platformDistributionChart;

// Sample chart data (replace with API later)
const initialArchiveChartData = {
  topViolations: {
    labels: [
      'Missing FSSAI License',
      'Incomplete MRP Format',
      'Missing BIS Mark',
      'Country of Origin',
      'Manufacturing Address'
    ],
    values: [23, 18, 15, 12, 8] // percentages
  },
  platformDistribution: {
    labels: ['Amazon', 'Flipkart', 'Snapdeal', 'Others'],
    values: [45, 32, 15, 8]
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initTopViolationsChart(initialArchiveChartData.topViolations);
  initPlatformDistributionChart(initialArchiveChartData.platformDistribution);
  syncPlatformChartHeight();            // match sizes on load
  window.addEventListener('resize', () => syncPlatformChartHeight()); // keep sizes matched
});

// Compute a unified height from Top Violations and apply to Platform Distribution
function computeTopViolationsHeight() {
  const labels = topViolationsChart?.data?.labels || initialArchiveChartData.topViolations.labels;
  const perLabel = 34;                    // px per row to prevent overlap
  const minH = 260;                       // baseline height
  return Math.max(minH, labels.length * perLabel);
}

function syncPlatformChartHeight() {
  const tvCanvas = document.getElementById('topViolationsChart');
  const pdCanvas = document.getElementById('platformDistributionChart');
  if (!tvCanvas || !pdCanvas) return;

  // Set both containers to the same pixel height
  const h = computeTopViolationsHeight();
  tvCanvas.parentElement.style.height = h + 'px';
  pdCanvas.parentElement.style.height = h + 'px';

  // If charts exist, trigger a resize/update
  if (topViolationsChart) topViolationsChart.resize();
  if (platformDistributionChart) platformDistributionChart.resize();
}

// Horizontal bar with truncation and dynamic height
function initTopViolationsChart({ labels, values }) {
  const canvas = document.getElementById('topViolationsChart');
  // Height from labels (prevents y-axis label overlap)
  const h = computeTopViolationsHeight();
  canvas.parentElement.style.height = h + 'px';

  const ctx = canvas.getContext('2d');
  topViolationsChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Share (%)',
        data: values,
        backgroundColor: [
          GOV_COLORS.orange,
          GOV_COLORS.blue,
          GOV_COLORS.lightBlue,
          GOV_COLORS.darkBlue,
          '#7aa5d2'
        ],
        borderWidth: 0
      }]
    },
    options: {
      indexAxis: 'y',                     // horizontal bars
      responsive: true,
      maintainAspectRatio: false,         // use container height
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.parsed.x}%`
          }
        }
      },
      scales: {
        y: {
          ticks: {
            autoSkip: false,
            callback: function(value) {
              const full = this.getLabelForValue(value);
              const maxChars = 22;
              return full.length > maxChars ? full.slice(0, maxChars) + '…' : full;
            }
          },
          grid: { display: false }
        },
        x: {
          beginAtZero: true,
          max: 100,
          title: { display: true, text: 'Percentage (%)' },
          grid: { color: '#e9eef7' }
        }
      }
    }
  });
}

// Doughnut with same container height as Top Violations
function initPlatformDistributionChart({ labels, values }) {
  const canvas = document.getElementById('platformDistributionChart');
  // Match height to top violations container
  const h = computeTopViolationsHeight();
  canvas.parentElement.style.height = h + 'px';

  const ctx = canvas.getContext('2d');
  platformDistributionChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: [
          GOV_COLORS.blue,
          GOV_COLORS.orange,
          GOV_COLORS.lightBlue,
          '#8fb8e8'
        ],
        hoverOffset: 4,
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,         // obey container height
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            boxWidth: 14,
            font: { size: 11 }            // compact legend so chart radius fits nicely
          }
        }
      },
      cutout: '55%'                        // balanced ring thickness
    }
  });
}

// Public update helpers for live refresh
function setTopViolationsData(labels, values) {
  if (!topViolationsChart) return;
  topViolationsChart.data.labels = labels;
  topViolationsChart.data.datasets[0].data = values;
  // Recompute and sync both heights whenever labels change
  const h = computeTopViolationsHeight();
  document.getElementById('topViolationsChart').parentElement.style.height = h + 'px';
  syncPlatformChartHeight();
  topViolationsChart.update();
}

function setPlatformDistributionData(labels, values) {
  if (!platformDistributionChart) return;
  platformDistributionChart.data.labels = labels;
  platformDistributionChart.data.datasets[0].data = values;
  // Keep height in sync with top violations
  syncPlatformChartHeight();
  platformDistributionChart.update();
}

// Setup chatbot functionality
function setupChatbotFunctionality() {
  const chatbotBtn = document.getElementById('chatbotBtn');
  
  chatbotBtn.addEventListener('click', function() {
    // Add click animation
    this.style.transform = 'translateY(-1px) scale(1.05)';
    
    setTimeout(() => {
      this.style.transform = '';
    }, 150);
    
    // Add loading state
    addLoadingState(this, 1500);
    
    // Simulate chatbot opening
    setTimeout(() => {
      alert('Chatbot feature coming soon! We\'re here to help with your compliance questions.');
    }, 800);
  });
  
  // Add floating animation
  setInterval(() => {
    chatbotBtn.style.transform = 'translateY(-2px)';
    setTimeout(() => {
      chatbotBtn.style.transform = 'translateY(0)';
    }, 1000);
  }, 3000);
}

// Helper function for loading states
function addLoadingState(button, duration = 2000) {
  const originalText = button.innerHTML;
  button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
  button.disabled = true;
  
  setTimeout(() => {
    button.innerHTML = originalText;
    button.disabled = false;
  }, duration);
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  setupChatbotFunctionality();
});