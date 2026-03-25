// archive.js — Archive Tab logic

document.addEventListener('DOMContentLoaded', function() {
    initializeArchivePage();
});

function initializeArchivePage() {
    setupSearchFunctionality();
    setupBulkActions();
    setupPagination();
    setupTableActions();
    console.log('Archive page initialized');
}

// Search and Filter
function setupSearchFunctionality() {
    const searchBtn = document.getElementById('search-btn');
    const resetBtn = document.getElementById('reset-btn');
    const searchInput = document.getElementById('search-input');

    searchBtn.addEventListener('click', performSearch);
    resetBtn.addEventListener('click', resetFilters);

    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') performSearch();
    });
}

function performSearch() {
    const filters = getFilterValues();
    showToast('Searching with filters applied — table and charts will refresh', 'info');
    console.log('Performing search with filters:', filters);

    // DEMO: simulate new percentages to show live chart refresh
    const tvBase = [23, 18, 15, 12, 8];
    const tvAdj = tvBase.map(v => Math.max(1, Math.min(40, Math.round(v + (Math.random() * 6 - 3)))));
    const tvSum = tvAdj.reduce((a,b)=>a+b,0);
    const tvPct = tvAdj.map(v => Math.round((v/tvSum)*100));

    const pdBase = [45, 32, 15, 8];
    const pdAdj = pdBase.map(v => Math.max(5, Math.min(70, Math.round(v + (Math.random() * 6 - 3)))));
    const pdSum = pdAdj.reduce((a,b)=>a+b,0);
    const pdPct = pdAdj.map(v => Math.round((v/pdSum)*100));

    setTopViolationsData(
        ['Missing FSSAI License','Incomplete MRP Format','Missing BIS Mark','Country of Origin','Manufacturing Address'],
        tvPct
    );
    setPlatformDistributionData(
        ['Amazon','Flipkart','Snapdeal','Others'],
        pdPct
    );
}

function resetFilters() {
    document.getElementById('search-input').value = '';
    document.getElementById('from-date').value = '2025-01-01';
    document.getElementById('to-date').value = '2025-09-30';

    document.querySelectorAll('select[multiple]').forEach(select => {
        for (let o of select.options) o.selected = false;
    });
    document.getElementById('confidence-filter').value = 'All';
    document.getElementById('review-filter').value = 'All';
    
    showToast('Filters have been reset to default values', 'success');
    console.log('Filters reset');
}

function getFilterValues() {
    return {
        searchTerm: document.getElementById('search-input').value,
        fromDate: document.getElementById('from-date').value,
        toDate: document.getElementById('to-date').value,
        platforms: getSelectedOptions('platform-filter'),
        violations: getSelectedOptions('violation-filter'),
        confidence: document.getElementById('confidence-filter').value,
        reviewStatus: document.getElementById('review-filter').value
    };
}

function getSelectedOptions(selectId) {
    const select = document.getElementById(selectId);
    const selected = [];
    for (let option of select.options) if (option.selected) selected.push(option.value);
    return selected;
}

// Bulk Actions
function setupBulkActions() {
    const selectAllCheckbox = document.getElementById('select-all');
    const rowCheckboxes = document.querySelectorAll('.row-select');

    selectAllCheckbox.addEventListener('change', function() {
        rowCheckboxes.forEach(cb => cb.checked = this.checked);
        updateSelectedCount();
    });
    
    rowCheckboxes.forEach(cb => cb.addEventListener('change', function() {
        updateSelectedCount(); 
        updateSelectAllState();
    }));

    document.getElementById('bulk-report').addEventListener('click', () => performBulkAction('report'));
    document.getElementById('bulk-export').addEventListener('click', () => performBulkAction('export'));
    document.getElementById('bulk-review').addEventListener('click', () => performBulkAction('review'));
    document.getElementById('bulk-delete').addEventListener('click', () => performBulkAction('delete'));
}

function updateSelectedCount() {
    const checked = document.querySelectorAll('.row-select:checked').length;
    document.getElementById('selected-count').textContent = checked;
}

function updateSelectAllState() {
    const selectAllCheckbox = document.getElementById('select-all');
    const total = document.querySelectorAll('.row-select').length;
    const checked = document.querySelectorAll('.row-select:checked').length;
    
    if (checked === 0) { 
        selectAllCheckbox.indeterminate = false; 
        selectAllCheckbox.checked = false; 
    } else if (checked === total) { 
        selectAllCheckbox.indeterminate = false; 
        selectAllCheckbox.checked = true; 
    } else { 
        selectAllCheckbox.indeterminate = true; 
    }
}

function performBulkAction(action) {
    const selectedRows = document.querySelectorAll('.row-select:checked');
    if (selectedRows.length === 0) {
        showToast('Please select at least one record to perform this action.', 'error');
        return;
    }
    
    switch (action) {
        case 'report': 
            showToast(`Generating reports for ${selectedRows.length} records...`, 'info');
            break;
        case 'export': 
            showToast(`Exporting ${selectedRows.length} records to CSV...`, 'success');
            break;
        case 'review': 
            showToast(`Marking ${selectedRows.length} records as reviewed...`, 'success');
            break;
        case 'delete':
            if (confirm(`Delete ${selectedRows.length} records? This cannot be undone.`)) {
                showToast(`Deleting ${selectedRows.length} records...`, 'info');
            }
            break;
    }
}

// Pagination
function setupPagination() {
    document.getElementById('prev-page').addEventListener('click', () => changePage('prev'));
    document.getElementById('next-page').addEventListener('click', () => changePage('next'));
    document.getElementById('page-size').addEventListener('change', () => changePageSize());

    document.querySelectorAll('.page-btn:not(#prev-page):not(#next-page)').forEach(btn => {
        btn.addEventListener('click', function() {
            if (!isNaN(this.textContent)) goToPage(parseInt(this.textContent));
        });
    });
}

function changePage(direction) {
    const current = document.querySelector('.page-btn.active');
    let num = parseInt(current.textContent);
    if (direction === 'prev' && num > 1) num--; 
    else if (direction === 'next') num++;
    goToPage(num);
}

function goToPage(pageNumber) {
    document.querySelectorAll('.page-btn').forEach(b => b.classList.remove('active'));
    const target = Array.from(document.querySelectorAll('.page-btn')).find(b => b.textContent == pageNumber);
    if (target) target.classList.add('active');
    console.log(`Going to page ${pageNumber}`);
}

function changePageSize() {
    const size = document.getElementById('page-size').value;
    console.log(`Changed page size to ${size}`);
}

function setupTableActions() {
    // Add event listeners for table action buttons
    document.querySelectorAll('.action-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const action = this.textContent;
            const row = this.closest('tr');
            const productName = row.cells[1].textContent;
            
            switch(action) {
                case 'View':
                    showToast(`Viewing details for: ${productName}`, 'info');
                    break;
                case 'Edit':
                    showToast(`Editing record for: ${productName}`, 'info');
                    break;
                case 'Report':
                    showToast(`Generating report for: ${productName}`, 'success');
                    break;
            }
        });
    });
}

// Toast notifications function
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

// Handle logout - same as Dashboard
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        showToast('Logging out...', 'info');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }
}
