// Sample historical jobs data
const historicalJobs = [
    {
        id: 'JOB-2024-001',
        platforms: 'Amazon, Flipkart',
        type: 'Initial Scan',
        priority: 'Normal',
        productsScanned: 1247,
        violationsFound: 23,
        status: 'Completed',
        completed: '2024-01-15 14:30'
    },
    {
        id: 'JOB-2024-002',
        platforms: 'Myntra',
        type: 'Targeted Check',
        priority: 'High',
        productsScanned: 856,
        violationsFound: 12,
        status: 'Completed',
        completed: '2024-01-14 16:45'
    },
    {
        id: 'JOB-2024-003',
        platforms: 'Snapdeal',
        type: 'Re-scan',
        priority: 'Normal',
        productsScanned: 0,
        violationsFound: 0,
        status: 'Failed',
        completed: '2024-01-14 12:20'
    }
];

let activeJobs = [];
let currentHistoryPage = 1;
const historyItemsPerPage = 10;
let nextJobId = 4;

// Pipeline metrics
let pipelineMetrics = {
    productsFound: 0,
    ocrProcessed: 0,
    avgConfidence: 0,
    failures: 0
};

// DOM Elements
const jobForm = document.getElementById('job-form');
const activeJobsBody = document.getElementById('active-jobs-body');
const historyTableBody = document.getElementById('history-table-body');
const historyPageInfo = document.getElementById('history-page-info');
const historyPrevBtn = document.getElementById('history-prev-btn');
const historyNextBtn = document.getElementById('history-next-btn');

// Initialize scanner
document.addEventListener('DOMContentLoaded', function() {
    renderHistoryTable();
    setupEventListeners();
    updatePipelineMetrics();
});

// Setup event listeners
function setupEventListeners() {
    // Job form submission
    jobForm.addEventListener('submit', handleJobSubmission);
    
    // Schedule job button
    document.getElementById('schedule-job-btn').addEventListener('click', scheduleJob);
    
    // History pagination
    historyPrevBtn.addEventListener('click', () => changeHistoryPage(-1));
    historyNextBtn.addEventListener('click', () => changeHistoryPage(1));
}

// Handle job form submission
function handleJobSubmission(e) {
    e.preventDefault();
    
    const formData = new FormData(jobForm);
    const platforms = Array.from(formData.getAll('platforms'));
    const categories = Array.from(document.getElementById('categories').selectedOptions)
                            .map(option => option.value);
    
    if (platforms.length === 0) {
        alert('Please select at least one platform');
        return;
    }
    
    if (categories.length === 0) {
        alert('Please select at least one category');
        return;
    }
    
    const newJob = {
        id: `JOB-2024-${String(nextJobId).padStart(3, '0')}`,
        platforms: platforms,
        type: formData.get('jobType'),
        priority: formData.get('priority'),
        categories: categories,
        progress: 0,
        processed: 0,
        total: Math.floor(Math.random() * 500) + 200, // Random total for demo
        currentProduct: 'Initializing...',
        status: 'running',
        startTime: new Date()
    };
    
    nextJobId++;
    activeJobs.push(newJob);
    renderActiveJobs();
    simulateJobProgress(newJob);
    
    // Reset form
    jobForm.reset();
    document.getElementById('categories').selectedIndex = -1;
    
    alert('Scan job started successfully!');
}

// Schedule job
function scheduleJob() {
    alert('Job scheduling feature will be available soon');
}

// Render active jobs
function renderActiveJobs() {
    if (activeJobs.length === 0) {
        activeJobsBody.innerHTML = '<div class="no-jobs-message">No active jobs currently running</div>';
        return;
    }
    
    activeJobsBody.innerHTML = '';
    
    activeJobs.forEach(job => {
        const jobRow = document.createElement('div');
        jobRow.className = 'job-row';
        
        jobRow.innerHTML = `
            <div class="job-cell">${job.id}</div>
            <div class="job-cell">${job.platforms.join(', ')}</div>
            <div class="job-cell">${formatJobType(job.type)}</div>
            <div class="job-cell">
                <div class="progress-container">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${job.progress}%"></div>
                    </div>
                    <div class="progress-text">${job.progress}% complete</div>
                </div>
            </div>
            <div class="job-cell">${job.processed} / ${job.total}</div>
            <div class="job-cell">${job.currentProduct}</div>
            <div class="job-cell">
                <div class="job-controls">
                    <button class="control-btn" onclick="pauseJob('${job.id}')">Pause</button>
                    <button class="control-btn danger" onclick="stopJob('${job.id}')">Stop</button>
                    <button class="control-btn" onclick="viewJobDetails('${job.id}')">Details</button>
                </div>
            </div>
        `;
        
        activeJobsBody.appendChild(jobRow);
    });
}

// Format job type for display
function formatJobType(type) {
    const types = {
        'initial': 'Initial Scan',
        'rescan': 'Re-scan',
        'targeted': 'Targeted Check'
    };
    return types[type] || type;
}

// Simulate job progress
function simulateJobProgress(job) {
    const interval = setInterval(() => {
        if (job.status !== 'running') {
            clearInterval(interval);
            return;
        }
        
        // Update progress
        job.progress = Math.min(100, job.progress + Math.random() * 5);
        job.processed = Math.floor((job.progress / 100) * job.total);
        
        // Update current product
        const sampleProducts = [
            'Samsung Galaxy S24', 'iPhone 15 Pro', 'OnePlus 12', 'Xiaomi 14',
            'Organic Honey 500g', 'Basmati Rice 1kg', 'Olive Oil 250ml',
            'Wireless Headphones', 'Bluetooth Speaker', 'Smart Watch'
        ];
        job.currentProduct = sampleProducts[Math.floor(Math.random() * sampleProducts.length)];
        
        // Update pipeline metrics
        pipelineMetrics.productsFound += Math.floor(Math.random() * 3);
        pipelineMetrics.ocrProcessed += Math.floor(Math.random() * 2);
        pipelineMetrics.avgConfidence = Math.floor(Math.random() * 20) + 75;
        pipelineMetrics.failures += Math.random() < 0.1 ? 1 : 0;
        
        updatePipelineStages(job);
        updatePipelineMetrics();
        renderActiveJobs();
        
        // Complete job at 100%
        if (job.progress >= 100) {
            completeJob(job);
            clearInterval(interval);
        }
    }, 2000);
}

// Update pipeline stages based on job progress
function updatePipelineStages(job) {
    const stages = ['crawling', 'ocr', 'rules', 'report'];
    const stageProgress = job.progress / 25; // Each stage represents 25% of total progress
    
    stages.forEach((stage, index) => {
        const stageElement = document.getElementById(`stage-${stage}`);
        const stageContainer = document.querySelector(`[data-stage="${stage}"]`);
        
        if (stageProgress > index + 1) {
            stageElement.textContent = 'Completed';
            stageElement.className = 'stage-status completed';
            stageContainer.classList.remove('active');
        } else if (stageProgress > index) {
            stageElement.textContent = 'Running';
            stageElement.className = 'stage-status running';
            stageContainer.classList.add('active');
        } else {
            stageElement.textContent = 'Idle';
            stageElement.className = 'stage-status idle';
            stageContainer.classList.remove('active');
        }
    });
}

// Update pipeline metrics display
function updatePipelineMetrics() {
    document.getElementById('metric-products').textContent = pipelineMetrics.productsFound;
    document.getElementById('metric-ocr').textContent = pipelineMetrics.ocrProcessed;
    document.getElementById('metric-confidence').textContent = pipelineMetrics.avgConfidence + '%';
    document.getElementById('metric-failures').textContent = pipelineMetrics.failures;
}

// Complete job
function completeJob(job) {
    job.status = 'completed';
    job.endTime = new Date();
    
    // Move to history
    const historyJob = {
        id: job.id,
        platforms: job.platforms.join(', '),
        type: formatJobType(job.type),
        priority: job.priority,
        productsScanned: job.total,
        violationsFound: Math.floor(Math.random() * 50),
        status: 'Completed',
        completed: new Date().toLocaleString()
    };
    
    historicalJobs.unshift(historyJob);
    
    // Remove from active jobs
    activeJobs = activeJobs.filter(activeJob => activeJob.id !== job.id);
    
    renderActiveJobs();
    renderHistoryTable();
    
    alert(`Job ${job.id} completed successfully!`);
}

// Job control functions
function pauseJob(jobId) {
    const job = activeJobs.find(j => j.id === jobId);
    if (job) {
        job.status = job.status === 'running' ? 'paused' : 'running';
        alert(`Job ${jobId} ${job.status === 'paused' ? 'paused' : 'resumed'}`);
    }
}

function stopJob(jobId) {
    if (confirm(`Are you sure you want to stop job ${jobId}?`)) {
        const jobIndex = activeJobs.findIndex(j => j.id === jobId);
        if (jobIndex !== -1) {
            const job = activeJobs[jobIndex];
            job.status = 'stopped';
            
            // Move to history with failed status
            const historyJob = {
                id: job.id,
                platforms: job.platforms.join(', '),
                type: formatJobType(job.type),
                priority: job.priority,
                productsScanned: job.processed,
                violationsFound: 0,
                status: 'Failed',
                completed: new Date().toLocaleString()
            };
            
            historicalJobs.unshift(historyJob);
            activeJobs.splice(jobIndex, 1);
            
            renderActiveJobs();
            renderHistoryTable();
            
            alert(`Job ${jobId} stopped`);
        }
    }
}

function viewJobDetails(jobId) {
    const job = activeJobs.find(j => j.id === jobId);
    if (job) {
        alert(`Job Details:\n\nID: ${job.id}\nType: ${formatJobType(job.type)}\nPlatforms: ${job.platforms.join(', ')}\nCategories: ${job.categories.join(', ')}\nProgress: ${job.progress}%\nProcessed: ${job.processed}/${job.total}\nCurrent: ${job.currentProduct}`);
    }
}

// Render history table
function renderHistoryTable() {
    const startIndex = (currentHistoryPage - 1) * historyItemsPerPage;
    const endIndex = startIndex + historyItemsPerPage;
    const pageJobs = historicalJobs.slice(startIndex, endIndex);
    
    historyTableBody.innerHTML = '';
    
    if (pageJobs.length === 0) {
        historyTableBody.innerHTML = '<tr><td colspan="8" style="text-align: center; color: #64748b;">No historical jobs found</td></tr>';
        return;
    }
    
    pageJobs.forEach(job => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${job.id}</td>
            <td>${job.platforms}</td>
            <td>${job.type}</td>
            <td>${job.priority}</td>
            <td>${job.productsScanned.toLocaleString()}</td>
            <td>${job.violationsFound}</td>
            <td><span class="status-badge status-${job.status.toLowerCase()}">${job.status}</span></td>
            <td>${job.completed}</td>
        `;
        historyTableBody.appendChild(row);
    });
    
    updateHistoryPagination();
}

// Change history page
function changeHistoryPage(direction) {
    const totalPages = Math.ceil(historicalJobs.length / historyItemsPerPage);
    currentHistoryPage += direction;
    
    if (currentHistoryPage < 1) currentHistoryPage = 1;
    if (currentHistoryPage > totalPages) currentHistoryPage = totalPages;
    
    renderHistoryTable();
}

// Update history pagination
function updateHistoryPagination() {
    const totalPages = Math.ceil(historicalJobs.length / historyItemsPerPage) || 1;
    
    historyPrevBtn.disabled = currentHistoryPage === 1;
    historyNextBtn.disabled = currentHistoryPage === totalPages;
    historyPageInfo.textContent = `Page ${currentHistoryPage} of ${totalPages}`;
}

// Logout handler
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        alert('Logging out...');
        // Add logout logic here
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