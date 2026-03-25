// Sample data for charts - following Dashboard data structure
const analyticsData = {
    regulations: ["Legal Metrology", "FSSAI", "BIS"],
    regulationData: [45, 32, 23],
    severity: ["Critical", "Moderate", "Minor"],
    severityData: [12, 58, 30],
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    totalViolations: [1200, 1350, 1100, 1450, 1600, 1400, 1550, 1700, 1650, 1800, 1750, 1900],
    criticalViolations: [180, 200, 160, 220, 240, 210, 230, 260, 250, 280, 270, 300]
};

// Chart colors matching Dashboard theme
const colors = {
    blue: '#094293',
    orange: '#ee781d',
    lightBlue: '#42a5f5',
    darkBlue: '#1565c0',
    lightGray: '#f2f6fa'
};

// Initialize analytics when page loads - same pattern as Dashboard
document.addEventListener('DOMContentLoaded', function() {
    createRegulationChart();
    createSeverityChart();
    createTrendsChart();
    setupEventListeners();
});

// Setup event listeners - following Dashboard pattern
function setupEventListeners() {
    const filtersForm = document.getElementById('analytics-filters-form');
    const resetBtn = document.getElementById('reset-filters');
    const confidenceSlider = document.getElementById('confidence-slider');
    const confidenceValue = document.getElementById('confidence-value');

    // Update confidence value display
    confidenceSlider.addEventListener('input', function() {
        confidenceValue.textContent = this.value + '%';
    });

    // Form submission
    filtersForm.addEventListener('submit', function(e) {
        e.preventDefault();
        applyFilters();
    });

    // Reset filters
    resetBtn.addEventListener('click', function() {
        resetFilters();
    });
}

// Regulation Type Pie Chart
function createRegulationChart() {
    const ctx = document.getElementById('regulationChart').getContext('2d');
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: analyticsData.regulations,
            datasets: [{
                data: analyticsData.regulationData,
                backgroundColor: [colors.blue, colors.orange, colors.lightBlue]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { 
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: {
                            size: 11
                        }
                    }
                }
            }
        }
    });
}

// Severity Bar Chart
function createSeverityChart() {
    const ctx = document.getElementById('severityChart').getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: analyticsData.severity,
            datasets: [{
                label: 'Percentage',
                data: analyticsData.severityData,
                backgroundColor: [colors.orange, colors.blue, colors.lightBlue]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: { 
                        display: true, 
                        text: 'Percentage (%)',
                        font: {
                            size: 11
                        }
                    },
                    ticks: {
                        font: {
                            size: 10
                        }
                    }
                },
                x: {
                    ticks: {
                        font: {
                            size: 10
                        }
                    }
                }
            }
        }
    });
}

// Enhanced Monthly Trends Line Chart
function createTrendsChart() {
    const ctx = document.getElementById('trendsChart').getContext('2d');
    new Chart(ctx, {
        type: "line",
        data: {
            labels: analyticsData.months,
            datasets: [
                {
                    label: "Total Violations",
                    data: analyticsData.totalViolations,
                    borderColor: colors.blue,              // Your theme blue
                    backgroundColor: "rgba(9, 66, 147, 0.1)", // Light blue fill
                    fill: true,                          // Fill under line
                    tension: 0.4,                        // Smooth curves
                    pointBackgroundColor: colors.blue,     // Point fill
                    pointBorderColor: "#ffffff",         // White border on points
                    pointBorderWidth: 2,
                    pointRadius: 4,
                },
                {
                    label: "Critical Violations",
                    data: analyticsData.criticalViolations,
                    borderColor: colors.orange,              // Your theme orange
                    backgroundColor: "rgba(238, 120, 29, 0.1)", // Light orange fill
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: colors.orange,
                    pointBorderColor: "#ffffff",
                    pointBorderWidth: 2,
                    pointRadius: 4,
                },
            ],
        },
        options: {
            responsive: true,         // Fits inside chart-container
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "top",       // Legend above chart
                    labels: {
                        usePointStyle: true, // Round markers
                        padding: 15,
                        font: {
                            size: 11
                        }
                    },
                },
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: "#f3f4f6",    // Light gray grid
                    },
                    ticks: {
                        font: {
                            size: 10
                        }
                    }
                },
                x: {
                    grid: {
                        display: false,      // Hide vertical grid lines
                    },
                    ticks: {
                        font: {
                            size: 10
                        }
                    }
                },
            },
            interaction: {
                intersect: false,        // Tooltip shows closest dataset, not exact hover
                mode: "index",           // Show all dataset values on same X hover
            },
        },
    });
}

// Apply filters function - following Dashboard pattern
function applyFilters() {
    const formData = new FormData(document.getElementById('analytics-filters-form'));
    const filters = {
        dateFrom: document.getElementById('date-from').value,
        dateTo: document.getElementById('date-to').value,
        platforms: formData.getAll('platforms'),
        regions: formData.getAll('regions'),
        categories: formData.getAll('categories'),
        confidence: document.getElementById('confidence-slider').value
    };
    
    console.log('Applied filters:', filters);
    showToast('Filters applied successfully! Charts updated with filtered data.', 'success');
    
    // Here you would update charts and tables with filtered data
    updateChartsWithNewData(filters);
}

// Reset filters function
function resetFilters() {
    document.getElementById('analytics-filters-form').reset();
    document.getElementById('date-from').value = '2025-09-01';
    document.getElementById('date-to').value = '2025-09-30';
    document.getElementById('confidence-slider').value = 70;
    document.getElementById('confidence-value').textContent = '70%';
    
    showToast('Filters have been reset to default values.', 'info');
}

// Show toast notifications
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 2rem;
        right: 2rem;
        background: ${type === 'success' ? '#16a34a' : type === 'error' ? '#dc2626' : '#094293'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 0.75rem;
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        font-weight: 500;
        max-width: 300px;
    `;

    document.body.appendChild(toast);
    
    // Animate in
    setTimeout(() => {
        toast.style.transform = 'translateX(0)';
    }, 100);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (toast.parentNode) {
                document.body.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

// Update charts function - placeholder for backend integration
function updateChartsWithNewData(filters) {
    // This function would be called when filters are applied
    // It would fetch new data based on filters and update the charts
    console.log('Updating charts with filters:', filters);
}

// Handle logout - same as Dashboard
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        showToast('Logging out...', 'info');
        // Add logout logic here
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }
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