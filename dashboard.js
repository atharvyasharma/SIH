// Sample violation data
const violationsData = [
    {
        id: 1,
        productName: "Samsung Galaxy S24 Ultra",
        platform: "Amazon",
        violationType: "Legal Metrology",
        confidenceScore: 95,
        severity: "Critical"
    },
    {
        id: 2,
        productName: "Organic Honey 500g",
        platform: "Flipkart", 
        violationType: "FSSAI",
        confidenceScore: 87,
        severity: "High"
    },
    {
        id: 3,
        productName: "LED Bulb 9W",
        platform: "Snapdeal",
        violationType: "BIS",
        confidenceScore: 72,
        severity: "Medium"
    },
    {
        id: 4,
        productName: "Protein Powder 1kg",
        platform: "Amazon",
        violationType: "FSSAI",
        confidenceScore: 91,
        severity: "High"
    },
    {
        id: 5,
        productName: "Wireless Mouse",
        platform: "Flipkart",
        violationType: "Legal Metrology",
        confidenceScore: 68,
        severity: "Medium"
    }
];

let filteredData = [...violationsData];
let currentPage = 1;
const itemsPerPage = 5;

// DOM Elements
const violationsTbody = document.getElementById('violations-tbody');
const searchInput = document.getElementById('search-input');
const platformFilter = document.getElementById('platform-filter');
const timeFilter = document.getElementById('time-filter');
const violationFilter = document.getElementById('violation-filter');
const confidenceFilter = document.getElementById('confidence-filter');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const pageInfo = document.getElementById('page-info');

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    renderViolationsTable();
    setupEventListeners();
    startProgressSimulation();
    updateLastUpdate();
});

// Setup event listeners
function setupEventListeners() {
    // Filters
    searchInput.addEventListener('input', applyFilters);
    platformFilter.addEventListener('change', applyFilters);
    timeFilter.addEventListener('change', applyFilters);
    violationFilter.addEventListener('change', applyFilters);
    confidenceFilter.addEventListener('change', applyFilters);
    
    // Pagination
    prevBtn.addEventListener('click', () => changePage(-1));
    nextBtn.addEventListener('click', () => changePage(1));
    
    // Action buttons
    document.getElementById('start-scan-btn').addEventListener('click', startNewScan);
    document.getElementById('view-all-btn').addEventListener('click', () => window.location.href = 'archive.html');
    document.getElementById('generate-report-btn').addEventListener('click', generateReport);
    document.getElementById('export-data-btn').addEventListener('click', exportData);
    document.getElementById('export-btn').addEventListener('click', exportData);
    
    // Filters form
    document.getElementById('filters-form').addEventListener('submit', function(e) {
        e.preventDefault();
        applyFilters();
    });
}

// Apply filters
function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase();
    const platform = platformFilter.value;
    const violation = violationFilter.value;
    const confidence = confidenceFilter.value;
    
    filteredData = violationsData.filter(item => {
        const matchesSearch = item.productName.toLowerCase().includes(searchTerm) ||
                            item.platform.toLowerCase().includes(searchTerm) ||
                            item.violationType.toLowerCase().includes(searchTerm);
        
        const matchesPlatform = platform === 'all' || item.platform.toLowerCase() === platform;
        const matchesViolation = violation === 'all' || item.violationType.toLowerCase().includes(violation);
        const matchesConfidence = confidence === 'all' || getConfidenceLevel(item.confidenceScore) === confidence;
        
        return matchesSearch && matchesPlatform && matchesViolation && matchesConfidence;
    });
    
    currentPage = 1;
    renderViolationsTable();
}

// Get confidence level
function getConfidenceLevel(score) {
    if (score >= 90) return 'high';
    if (score >= 70) return 'medium';
    return 'low';
}

// Render violations table
function renderViolationsTable() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageData = filteredData.slice(startIndex, endIndex);
    
    violationsTbody.innerHTML = '';
    
    pageData.forEach(violation => {
        const row = document.createElement('tr');
        const confidenceClass = getConfidenceClass(violation.confidenceScore);
        
        row.innerHTML = `
            <td>${violation.productName}</td>
            <td>${violation.platform}</td>
            <td>${violation.violationType}</td>
            <td class="${confidenceClass}">${violation.confidenceScore}%</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn-small" onclick="viewViolation(${violation.id})">View</button>
                    <button class="action-btn-small" onclick="flagViolation(${violation.id})">Flag</button>
                    <button class="action-btn-small" onclick="generateViolationReport(${violation.id})">Report</button>
                </div>
            </td>
        `;
        
        violationsTbody.appendChild(row);
    });
    
    updatePagination();
}

// Get confidence class
function getConfidenceClass(score) {
    if (score >= 90) return 'confidence-high';
    if (score >= 70) return 'confidence-medium';
    return 'confidence-low';
}

// Change page
function changePage(direction) {
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    currentPage += direction;
    
    if (currentPage < 1) currentPage = 1;
    if (currentPage > totalPages) currentPage = totalPages;
    
    renderViolationsTable();
}

// Update pagination
function updatePagination() {
    const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
    
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
}

// Action functions
function viewViolation(id) {
    alert(`Viewing violation details for ID: ${id}`);
}

function flagViolation(id) {
    alert(`Flagging violation ID: ${id} for manual review`);
}

function generateViolationReport(id) {
    alert(`Generating report for violation ID: ${id}`);
}

function startNewScan() {
    alert('Starting new compliance scan...');
}

function generateReport() {
    alert('Generating comprehensive compliance report...');
}

function exportData() {
    // Create CSV content
    const headers = ['Product Name', 'Platform', 'Violation Type', 'Confidence Score'];
    const csvContent = [
        headers.join(','),
        ...filteredData.map(row => 
            [row.productName, row.platform, row.violationType, row.confidenceScore].join(',')
        )
    ].join('\n');
    
    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'violations_data.csv';
    a.click();
    window.URL.revokeObjectURL(url);
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        alert('Logging out...');
        // Add logout logic here
    }
}

// Simulate progress bar
function startProgressSimulation() {
    const progressFill = document.getElementById('progress-fill');
    const progressPercent = document.getElementById('progress-percent');
    
    let progress = 74;
    
    setInterval(() => {
        if (progress < 100) {
            progress += Math.random() * 2;
            if (progress > 100) progress = 100;
            
            progressFill.style.width = progress + '%';
            progressPercent.textContent = Math.floor(progress) + '%';
            
            // Update ETA
            const remainingMinutes = Math.max(0, Math.floor((100 - progress) * 0.2));
            document.getElementById('eta').textContent = remainingMinutes + ' minutes';
        }
    }, 3000);
}

// Update last update time
function updateLastUpdate() {
    setInterval(() => {
        const now = new Date();
        const minutes = Math.floor(Math.random() * 10) + 1;
        document.getElementById('last-update').textContent = minutes + ' minutes ago';
    }, 30000);
}

// Initialize on page load
renderViolationsTable();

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