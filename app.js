// State Management
let expenses = [];
let budget = 1000;
let currency = '$';

// Chart instances
let trendChart = null;
let breakdownChart = null;

// DOM Elements
const totalSpentVal = document.getElementById('totalSpentVal');
const averageSpentVal = document.getElementById('averageSpentVal');
const budgetLimitVal = document.getElementById('budgetLimitVal');
const budgetProgressFill = document.getElementById('budgetProgressFill');
const budgetPercentVal = document.getElementById('budgetPercentVal');
const budgetRemainingText = document.getElementById('budgetRemainingText');
const remainingBalanceVal = document.getElementById('remainingBalanceVal');
const balanceStatusText = document.getElementById('balanceStatusText');
const topCategoryVal = document.getElementById('topCategoryVal');
const topCategorySpentVal = document.getElementById('topCategorySpentVal');

const addExpenseForm = document.getElementById('addExpenseForm');
const expenseTitle = document.getElementById('expenseTitle');
const expenseAmount = document.getElementById('expenseAmount');
const expenseCategory = document.getElementById('expenseCategory');
const expenseDate = document.getElementById('expenseDate');
const expenseDesc = document.getElementById('expenseDesc');

const searchFilter = document.getElementById('searchFilter');
const categoryFilter = document.getElementById('categoryFilter');
const sortSelector = document.getElementById('sortSelector');
const dateFilterFrom = document.getElementById('dateFilterFrom');
const dateFilterTo = document.getElementById('dateFilterTo');
const resetFiltersBtn = document.getElementById('resetFiltersBtn');
const expenseListContainer = document.getElementById('expenseListContainer');
const emptyState = document.getElementById('emptyState');

// Modals
const budgetModal = document.getElementById('budgetModal');
const editBudgetBtn = document.getElementById('editBudgetBtn');
const closeBudgetModalBtn = document.getElementById('closeBudgetModalBtn');
const cancelBudgetBtn = document.getElementById('cancelBudgetBtn');
const saveBudgetBtn = document.getElementById('saveBudgetBtn');
const budgetInput = document.getElementById('budgetInput');

const editExpenseModal = document.getElementById('editExpenseModal');
const closeEditModalBtn = document.getElementById('closeEditModalBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const editExpenseForm = document.getElementById('editExpenseForm');
const editExpenseId = document.getElementById('editExpenseId');
const editExpenseTitle = document.getElementById('editExpenseTitle');
const editExpenseAmount = document.getElementById('editExpenseAmount');
const editExpenseCategory = document.getElementById('editExpenseCategory');
const editExpenseDate = document.getElementById('editExpenseDate');
const editExpenseDesc = document.getElementById('editExpenseDesc');

// Header buttons
const importDataTrigger = document.getElementById('importDataTrigger');
const csvFileInput = document.getElementById('csvFileInput');
const exportDataBtn = document.getElementById('exportDataBtn');
const clearDataBtn = document.getElementById('clearDataBtn');
const trendTimeframe = document.getElementById('trendTimeframe');

// Category details map (icon, label)
const CATEGORY_META = {
    Food: { icon: '🍔', color: '#F43F5E' },
    Shopping: { icon: '🛒', color: '#A855F7' },
    Transport: { icon: '🚗', color: '#0EA5E9' },
    Utilities: { icon: '💡', color: '#EAB308' },
    Entertainment: { icon: '🎬', color: '#FF7849' },
    Health: { icon: '🏥', color: '#10B981' },
    Travel: { icon: '✈️', color: '#06B6D4' },
    Others: { icon: '📦', color: '#64748B' }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    // Set default date in Form to Today
    const today = new Date().toISOString().split('T')[0];
    expenseDate.value = today;

    // Load initial data
    loadState();
    
    // Inject Mock Data if completely empty
    if (expenses.length === 0) {
        injectMockData();
    }

    // Set up Chart.js defaults for Dark Theme
    Chart.defaults.color = '#94A3B8';
    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.font.size = 11;

    // Init Charts
    initCharts();

    // Render App
    renderAll();

    // Event Listeners
    setupEventListeners();

    // Card hover glow effect mapping
    setupCardGlowEffect();
});

// Setup Mouse Hover Glow effect on Cards (Glassmorphism highlight)
function setupCardGlowEffect() {
    const cards = document.querySelectorAll('.stat-card, .dashboard-panel');
    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--x', `${x}px`);
            card.style.setProperty('--y', `${y}px`);
        });
    });
}

// Save/Load to LocalStorage
function saveState() {
    localStorage.setItem('apex_expenses', JSON.stringify(expenses));
    localStorage.setItem('apex_budget', budget.toString());
}

function loadState() {
    const savedExpenses = localStorage.getItem('apex_expenses');
    if (savedExpenses) {
        expenses = JSON.parse(savedExpenses);
    }
    
    const savedBudget = localStorage.getItem('apex_budget');
    if (savedBudget) {
        budget = parseFloat(savedBudget);
    } else {
        budget = 1200; // default initial budget
    }
}

// Inject high fidelity mock data
function injectMockData() {
    const today = new Date();
    const mockList = [];
    
    // Create random-ish expenses over the last 12 days
    const categories = ['Food', 'Shopping', 'Transport', 'Utilities', 'Entertainment', 'Health', 'Travel', 'Others'];
    const titles = {
        Food: ['Whole Foods Grocery', 'Coffee with Client', 'Premium Steakhouse Dinner', 'UberEats Delivery', 'Local Bakery'],
        Shopping: ['Nike Running Shoes', 'Mechanical Keyboard', 'Winter Jacket', 'Amazon Tech Accessories'],
        Transport: ['Shell Gasoline Refill', 'Monthly Train Pass', 'Uber Ride', 'Parking Fee'],
        Utilities: ['Electric & Gas Bill', 'High-Speed Internet subscription', 'Mobile Carrier Payment'],
        Entertainment: ['Netflix Annual Premium', 'Cinema Tickets', 'Steam Game Purchase', 'Concert Ticket'],
        Health: ['Dental Checkup Co-pay', 'Multivitamin Supplies', 'Gym Membership Monthly'],
        Travel: ['Hotel Weekend Booking', 'Flight Ticket Deposit', 'Travel Insurance Pack'],
        Others: ['Co-working Day Pass', 'Notebooks and Pens', 'Charity Donation']
    };

    const priceRanges = {
        Food: [5.50, 85.00],
        Shopping: [25.00, 150.00],
        Transport: [8.50, 45.00],
        Utilities: [30.00, 120.00],
        Entertainment: [12.00, 75.00],
        Health: [15.00, 80.00],
        Travel: [45.00, 220.00],
        Others: [10.00, 40.00]
    };

    // Helper to generate date string offset by days
    function getDateOffset(daysAgo) {
        const d = new Date();
        d.setDate(today.getDate() - daysAgo);
        return d.toISOString().split('T')[0];
    }

    // Fixed utility bills (e.g. 10 days ago)
    mockList.push({
        id: 'mock-util-1',
        title: 'Electricity & Gas Bill',
        amount: 112.50,
        category: 'Utilities',
        date: getDateOffset(10),
        desc: 'Monthly household utility settlement.'
    });
    mockList.push({
        id: 'mock-util-2',
        title: 'High-Speed Fiber Internet',
        amount: 54.99,
        category: 'Utilities',
        date: getDateOffset(8),
        desc: 'Fiber broadband internet subscription.'
    });

    // Add general daily expenses
    const numExpenses = 18;
    for (let i = 0; i < numExpenses; i++) {
        const daysAgo = Math.floor(Math.random() * 14); // 0 to 13 days ago
        const cat = categories[Math.floor(Math.random() * categories.length)];
        
        // Skip utility additions if we already added fixed ones above
        if (cat === 'Utilities' && Math.random() > 0.3) continue;

        const titleList = titles[cat];
        const title = titleList[Math.floor(Math.random() * titleList.length)];
        
        const range = priceRanges[cat];
        const amount = parseFloat((Math.random() * (range[1] - range[0]) + range[0]).toFixed(2));
        
        mockList.push({
            id: `mock-exp-${i}`,
            title: title,
            amount: amount,
            category: cat,
            date: getDateOffset(daysAgo),
            desc: `Mock transaction added for demo purposes.`
        });
    }

    // Sort mock list by date descending
    expenses = mockList.sort((a, b) => new Date(b.date) - new Date(a.date));
    saveState();
}

// Setup Event Listeners
function setupEventListeners() {
    // Add Expense
    addExpenseForm.addEventListener('submit', handleAddExpense);

    // Preset Buttons
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', handlePresetClick);
    });

    // Filters
    searchFilter.addEventListener('input', renderAll);
    categoryFilter.addEventListener('change', renderAll);
    sortSelector.addEventListener('change', renderAll);
    dateFilterFrom.addEventListener('change', renderAll);
    dateFilterTo.addEventListener('change', renderAll);
    
    resetFiltersBtn.addEventListener('click', () => {
        searchFilter.value = '';
        categoryFilter.value = 'all';
        sortSelector.value = 'date-desc';
        dateFilterFrom.value = '';
        dateFilterTo.value = '';
        renderAll();
        showToast('Filters reset successfully', 'info');
    });

    // Budget Modal
    editBudgetBtn.addEventListener('click', () => {
        budgetInput.value = budget;
        budgetModal.classList.add('active');
    });
    
    const closeBudgetModal = () => budgetModal.classList.remove('active');
    closeBudgetModalBtn.addEventListener('click', closeBudgetModal);
    cancelBudgetBtn.addEventListener('click', closeBudgetModal);
    
    saveBudgetBtn.addEventListener('click', () => {
        const newBudget = parseFloat(budgetInput.value);
        if (!isNaN(newBudget) && newBudget > 0) {
            budget = newBudget;
            saveState();
            closeBudgetModal();
            renderAll();
            showToast(`Budget updated to $${newBudget.toFixed(2)}`, 'success');
        } else {
            showToast('Please enter a valid positive number', 'error');
        }
    });

    // Edit Expense Modal Close
    const closeEditModal = () => editExpenseModal.classList.remove('active');
    closeEditModalBtn.addEventListener('click', closeEditModal);
    cancelEditBtn.addEventListener('click', closeEditModal);
    editExpenseForm.addEventListener('submit', handleUpdateExpense);

    // Header Actions
    exportDataBtn.addEventListener('click', exportToCSV);
    importDataTrigger.addEventListener('click', () => csvFileInput.click());
    csvFileInput.addEventListener('change', importFromCSV);

    clearDataBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete ALL transaction data? This action is irreversible.')) {
            expenses = [];
            budget = 1000;
            saveState();
            // Re-inject a clean slate or leave blank
            renderAll();
            showToast('All transaction records cleared.', 'success');
        }
    });

    trendTimeframe.addEventListener('change', updateCharts);
}

// Handle Add Expense
function handleAddExpense(e) {
    e.preventDefault();

    const title = expenseTitle.value.trim();
    const amount = parseFloat(expenseAmount.value);
    const category = expenseCategory.value;
    const date = expenseDate.value;
    const desc = expenseDesc.value.trim();

    if (!title || isNaN(amount) || amount <= 0 || !category || !date) {
        showToast('Please fill all required fields correctly', 'error');
        return;
    }

    const newExpense = {
        id: 'exp-' + Date.now() + Math.random().toString(36).substr(2, 4),
        title,
        amount: parseFloat(amount.toFixed(2)),
        category,
        date,
        desc
    };

    expenses.push(newExpense);
    saveState();
    
    // Reset Form
    addExpenseForm.reset();
    const today = new Date().toISOString().split('T')[0];
    expenseDate.value = today;

    renderAll();
    showToast('Expense added successfully!', 'success');
}

// Handle Preset Quick Add Click
function handlePresetClick(e) {
    const btn = e.currentTarget;
    const title = btn.dataset.title;
    const amount = parseFloat(btn.dataset.amount);
    const category = btn.dataset.category;
    const today = new Date().toISOString().split('T')[0];

    const newExpense = {
        id: 'exp-' + Date.now() + Math.random().toString(36).substr(2, 4),
        title,
        amount: parseFloat(amount.toFixed(2)),
        category,
        date: today,
        desc: 'Quick preset addition.'
    };

    expenses.push(newExpense);
    saveState();
    
    renderAll();
    showToast(`Added: ${title} ($${amount.toFixed(2)})`, 'success');
}

// Handle Update Expense
function handleUpdateExpense(e) {
    e.preventDefault();

    const id = editExpenseId.value;
    const title = editExpenseTitle.value.trim();
    const amount = parseFloat(editExpenseAmount.value);
    const category = editExpenseCategory.value;
    const date = editExpenseDate.value;
    const desc = editExpenseDesc.value.trim();

    if (!id || !title || isNaN(amount) || amount <= 0 || !category || !date) {
        showToast('Please check all input values', 'error');
        return;
    }

    const index = expenses.findIndex(item => item.id === id);
    if (index !== -1) {
        expenses[index] = {
            id,
            title,
            amount: parseFloat(amount.toFixed(2)),
            category,
            date,
            desc
        };
        
        saveState();
        editExpenseModal.classList.remove('active');
        renderAll();
        showToast('Transaction updated successfully', 'success');
    }
}

// Populate Edit Modal
function openEditModal(id) {
    const item = expenses.find(exp => exp.id === id);
    if (!item) return;

    editExpenseId.value = item.id;
    editExpenseTitle.value = item.title;
    editExpenseAmount.value = item.amount;
    editExpenseCategory.value = item.category;
    editExpenseDate.value = item.date;
    editExpenseDesc.value = item.desc || '';

    editExpenseModal.classList.add('active');
}

// Delete Expense
function deleteExpense(id) {
    const item = expenses.find(exp => exp.id === id);
    if (!item) return;
    
    if (confirm(`Remove transaction "${item.title}"?`)) {
        expenses = expenses.filter(exp => exp.id !== id);
        saveState();
        renderAll();
        showToast('Transaction deleted', 'success');
    }
}

// Toast System
function showToast(message, type = 'info') {
    const toast = document.getElementById('toastNotification');
    const toastMsg = document.getElementById('toastMsg');
    const toastIcon = document.getElementById('toastIcon');

    toastMsg.innerText = message;
    
    // Clear previous classes
    toast.className = 'toast';
    toast.classList.add('show');
    
    let iconName = 'info';
    if (type === 'success') {
        toast.classList.add('toast-success');
        iconName = 'check-circle';
    } else if (type === 'error') {
        toast.classList.add('toast-error');
        iconName = 'alert-triangle';
    } else {
        toast.classList.add('toast-info');
        iconName = 'info';
    }

    toastIcon.setAttribute('data-lucide', iconName);
    lucide.createIcons();

    // Hide after 3.2 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3200);
}

// Calculations & Layout Rendering
function renderAll() {
    renderStats();
    renderExpensesList();
    updateCharts();
    lucide.createIcons(); // Initialize Lucide Icons for dynamic content
}

function renderStats() {
    // Current Month Filter Helper
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth(); // 0-indexed

    // We calculate totals based on active (all-time vs filtered/current-month)
    // To make statistics clean, Stat Cards show overall metrics, except Budget which is Monthly.
    
    // 1. Total spent (Overall)
    const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);
    totalSpentVal.innerText = `${currency}${totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    // 2. Monthly budget statistics
    // Filter this month's expenses for accurate budget mapping
    const thisMonthExpenses = expenses.filter(exp => {
        const expDate = new Date(exp.date);
        return expDate.getFullYear() === currentYear && expDate.getMonth() === currentMonth;
    });
    
    const thisMonthSpent = thisMonthExpenses.reduce((acc, curr) => acc + curr.amount, 0);
    budgetLimitVal.innerText = `${currency}${budget.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    // Calculate budget percentage
    const budgetPercent = budget > 0 ? (thisMonthSpent / budget) * 100 : 0;
    budgetPercentVal.innerText = `${budgetPercent.toFixed(0)}% Used`;
    
    // Update progress bar
    budgetProgressFill.style.width = `${Math.min(budgetPercent, 100)}%`;
    budgetProgressFill.className = 'progress-bar-fill'; // reset classes
    
    if (budgetPercent >= 100) {
        budgetProgressFill.classList.add('danger');
        budgetPercentVal.style.color = 'var(--color-danger)';
    } else if (budgetPercent >= 85) {
        budgetProgressFill.classList.add('warning');
        budgetPercentVal.style.color = 'var(--color-warning)';
    } else {
        budgetPercentVal.style.color = 'var(--text-secondary)';
    }

    // Budget Remaining Text
    const remainingBudget = budget - thisMonthSpent;
    if (remainingBudget >= 0) {
        budgetRemainingText.innerText = `Remaining: ${currency}${remainingBudget.toFixed(2)}`;
    } else {
        budgetRemainingText.innerText = `Over budget by: ${currency}${Math.abs(remainingBudget).toFixed(2)}`;
        budgetRemainingText.style.color = 'var(--color-danger)';
    }

    // 3. Remaining Net Balance (Overall Budget vs Overall Spent, or current month balance)
    // Let's show remaining balance based on the current month's budget vs spent.
    const monthlyRemaining = budget - thisMonthSpent;
    remainingBalanceVal.innerText = `${currency}${monthlyRemaining.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    
    if (monthlyRemaining < 0) {
        remainingBalanceVal.style.color = 'var(--color-danger)';
        balanceStatusText.innerText = 'Overdrawn!';
        balanceStatusText.className = 'trend-indicator text-danger';
    } else if (monthlyRemaining < budget * 0.15) {
        remainingBalanceVal.style.color = 'var(--color-warning)';
        balanceStatusText.innerText = 'Budget running low!';
        balanceStatusText.className = 'trend-indicator text-warning';
    } else {
        remainingBalanceVal.style.color = '#34D399';
        balanceStatusText.innerText = 'All looks stable!';
        balanceStatusText.className = 'trend-indicator text-success';
    }

    // 4. Daily average spent (calculated over active days)
    let dailyAvg = 0;
    if (expenses.length > 0) {
        const uniqueDates = [...new Set(expenses.map(e => e.date))];
        dailyAvg = totalSpent / uniqueDates.length;
    }
    averageSpentVal.innerText = `Daily Avg: ${currency}${dailyAvg.toFixed(2)}`;

    // 5. Top Category
    const categoryTotals = {};
    expenses.forEach(exp => {
        categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    });

    let topCat = 'None';
    let topCatSpent = 0;

    Object.keys(categoryTotals).forEach(cat => {
        if (categoryTotals[cat] > topCatSpent) {
            topCat = cat;
            topCatSpent = categoryTotals[cat];
        }
    });

    const meta = CATEGORY_META[topCat];
    if (meta) {
        topCategoryVal.innerText = `${meta.icon} ${topCat}`;
        topCategorySpentVal.innerText = `${currency}${topCatSpent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} spent`;
        topCategoryVal.style.color = meta.color;
    } else {
        topCategoryVal.innerText = 'None';
        topCategorySpentVal.innerText = '$0.00 spent';
        topCategoryVal.style.color = 'var(--text-primary)';
    }
}

// Render Transaction Ledger
function renderExpensesList() {
    // Get filters
    const searchText = searchFilter.value.toLowerCase().trim();
    const cat = categoryFilter.value;
    const dateFrom = dateFilterFrom.value;
    const dateTo = dateFilterTo.value;
    const sortBy = sortSelector.value;

    // Filter array
    let filtered = expenses.filter(exp => {
        // 1. Text Search matches title or desc
        const matchSearch = exp.title.toLowerCase().includes(searchText) || 
                            (exp.desc && exp.desc.toLowerCase().includes(searchText));
        
        // 2. Category match
        const matchCategory = (cat === 'all') || (exp.category === cat);

        // 3. Date range match
        let matchDate = true;
        if (dateFrom) {
            matchDate = matchDate && (exp.date >= dateFrom);
        }
        if (dateTo) {
            matchDate = matchDate && (exp.date <= dateTo);
        }

        return matchSearch && matchCategory && matchDate;
    });

    // Sort array
    filtered.sort((a, b) => {
        if (sortBy === 'date-desc') {
            return new Date(b.date) - new Date(a.date);
        } else if (sortBy === 'date-asc') {
            return new Date(a.date) - new Date(b.date);
        } else if (sortBy === 'amount-desc') {
            return b.amount - a.amount;
        } else if (sortBy === 'amount-asc') {
            return a.amount - b.amount;
        }
        return 0;
    });

    // Populate DOM
    expenseListContainer.innerHTML = '';

    if (filtered.length === 0) {
        emptyState.style.display = 'flex';
        return;
    }

    emptyState.style.display = 'none';

    filtered.forEach(exp => {
        const card = document.createElement('div');
        card.className = 'expense-card';
        card.dataset.id = exp.id;
        
        const meta = CATEGORY_META[exp.category] || { icon: '📦', color: '#64748B' };
        
        // Format Date beautifully
        const dateObj = new Date(exp.date + 'T00:00:00'); // avoid timezone offset issues
        const formattedDate = dateObj.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });

        card.innerHTML = `
            <div class="expense-card-left">
                <div class="category-badge-icon cat-${exp.category}">
                    <span>${meta.icon}</span>
                </div>
                <div class="expense-details-group">
                    <div class="expense-title-row">
                        <span class="expense-card-title">${escapeHTML(exp.title)}</span>
                        <span class="expense-card-tag badge-${exp.category}">${exp.category}</span>
                    </div>
                    ${exp.desc ? `<p class="expense-card-desc">${escapeHTML(exp.desc)}</p>` : ''}
                    <span class="expense-card-date">${formattedDate}</span>
                </div>
            </div>
            <div class="expense-card-right">
                <span class="expense-card-price">${currency}${exp.amount.toFixed(2)}</span>
                <div class="expense-actions">
                    <button class="btn-action action-edit" onclick="openEditModal('${exp.id}')" title="Edit Transaction">
                        <i data-lucide="edit-2"></i>
                    </button>
                    <button class="btn-action action-delete" onclick="deleteExpense('${exp.id}')" title="Delete Transaction">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </div>
        `;
        
        expenseListContainer.appendChild(card);
    });
}

// HTML Escaping Helper to prevent XSS
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// Chart.js Integrations
function initCharts() {
    const trendCtx = document.getElementById('spendingTrendChart').getContext('2d');
    const breakdownCtx = document.getElementById('categoryBreakdownChart').getContext('2d');

    // Gradient background for Line/Bar trend chart
    const trendGradient = trendCtx.createLinearGradient(0, 0, 0, 240);
    trendGradient.addColorStop(0, 'rgba(14, 165, 233, 0.4)');
    trendGradient.addColorStop(1, 'rgba(14, 165, 233, 0.0)');

    // 1. Spending Trend Chart (Line chart for smooth curves)
    trendChart = new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Daily Spending',
                data: [],
                borderColor: '#38BDF8',
                borderWidth: 3,
                backgroundColor: trendGradient,
                fill: true,
                tension: 0.35, // Curved lines
                pointBackgroundColor: '#0EA5E9',
                pointBorderColor: '#FFF',
                pointHoverRadius: 7,
                pointRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    titleColor: '#F8FAFC',
                    bodyColor: '#38BDF8',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return `Spent: $${context.raw.toFixed(2)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: '#94A3B8' }
                },
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: {
                        color: '#94A3B8',
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                }
            }
        }
    });

    // 2. Category Breakdown Chart (Doughnut)
    breakdownChart = new Chart(breakdownCtx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [],
                borderWidth: 1.5,
                borderColor: '#0F172A',
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '76%',
            plugins: {
                legend: {
                    display: false // We will rely on built-in legend in labels/hover, or simple table
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    titleColor: '#F8FAFC',
                    bodyColor: '#fff',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const val = context.raw || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percent = ((val / total) * 100).toFixed(0);
                            return ` ${label}: $${val.toFixed(2)} (${percent}%)`;
                        }
                    }
                }
            },
            onClick: (event, elements) => {
                if (elements.length > 0) {
                    const index = elements[0].index;
                    const clickedCategory = breakdownChart.data.labels[index];
                    // Toggle filter to clicked category
                    categoryFilter.value = clickedCategory;
                    renderExpensesList();
                    showToast(`Filtering ledger: ${clickedCategory}`, 'info');
                }
            }
        }
    });
}

// Refresh Charts with updated data
function updateCharts() {
    if (!trendChart || !breakdownChart) return;

    // Timeframe filter logic
    const timeframe = trendTimeframe.value;
    let chartExpenses = [...expenses];

    if (timeframe === 'current-month') {
        const today = new Date();
        const curYear = today.getFullYear();
        const curMonth = today.getMonth();
        
        chartExpenses = expenses.filter(exp => {
            const d = new Date(exp.date);
            return d.getFullYear() === curYear && d.getMonth() === curMonth;
        });
    }

    // 1. UPDATE TREND CHART (Group by Date)
    // Sort chronological
    const sortedExpenses = [...chartExpenses].sort((a, b) => new Date(a.date) - new Date(b.date));
    const dailyTotals = {};
    
    // Fill in dates
    sortedExpenses.forEach(exp => {
        dailyTotals[exp.date] = (dailyTotals[exp.date] || 0) + exp.amount;
    });

    const dates = Object.keys(dailyTotals);
    const amounts = Object.values(dailyTotals);

    // Format dates for display (e.g. "Jun 02")
    const formattedLabels = dates.map(dateStr => {
        const d = new Date(dateStr + 'T00:00:00');
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    trendChart.data.labels = formattedLabels;
    trendChart.data.datasets[0].data = amounts;
    trendChart.update();

    // 2. UPDATE BREAKDOWN CHART (Group by Category)
    const categoryTotals = {};
    // Seed all active categories with 0 to ensure colors match correctly
    Object.keys(CATEGORY_META).forEach(cat => {
        categoryTotals[cat] = 0;
    });

    chartExpenses.forEach(exp => {
        if (categoryTotals.hasOwnProperty(exp.category)) {
            categoryTotals[exp.category] += exp.amount;
        } else {
            categoryTotals[exp.category] = exp.amount;
        }
    });

    // Filter out categories with zero spending for cleaner breakdown chart
    const activeCats = Object.keys(categoryTotals).filter(cat => categoryTotals[cat] > 0);
    const activeAmounts = activeCats.map(cat => categoryTotals[cat]);
    const activeColors = activeCats.map(cat => CATEGORY_META[cat]?.color || '#64748B');

    breakdownChart.data.labels = activeCats;
    breakdownChart.data.datasets[0].data = activeAmounts;
    breakdownChart.data.datasets[0].backgroundColor = activeColors;
    breakdownChart.update();

    // Update center totals label inside Doughnut
    const totalDoughnutSpent = activeAmounts.reduce((a, b) => a + b, 0);
    document.getElementById('chartCenterSpent').innerText = `${currency}${totalDoughnutSpent.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

// CSV Export Utility
function exportToCSV() {
    if (expenses.length === 0) {
        showToast('No expenses to export', 'error');
        return;
    }

    let csvContent = 'ID,Date,Title,Category,Amount,Description\n';
    
    expenses.forEach(exp => {
        // Escape quotes
        const title = `"${exp.title.replace(/"/g, '""')}"`;
        const desc = exp.desc ? `"${exp.desc.replace(/"/g, '""')}"` : '""';
        const date = exp.date;
        const cat = exp.category;
        const amount = exp.amount.toFixed(2);
        
        csvContent += `${exp.id},${date},${title},${cat},${amount},${desc}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    link.setAttribute('href', url);
    link.setAttribute('download', `ApexSpend_Backup_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV Export completed!', 'success');
}

// CSV Import Utility
function importFromCSV(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(evt) {
        const text = evt.target.result;
        const lines = text.split('\n');
        
        let importCount = 0;
        let skipCount = 0;
        const importedExpenses = [];

        // Simple CSV Parser
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            // Split line by comma, taking care of quoted text
            const matches = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || line.split(',');
            if (matches.length < 5) {
                skipCount++;
                continue;
            }

            const cleanField = field => field.replace(/^"|"$/g, '').replace(/""/g, '"').trim();
            
            const id = cleanField(matches[0]) || ('exp-' + Date.now() + Math.random().toString(36).substr(2, 4));
            const date = cleanField(matches[1]);
            const title = cleanField(matches[2]);
            const category = cleanField(matches[3]);
            const amount = parseFloat(cleanField(matches[4]));
            const desc = matches[5] ? cleanField(matches[5]) : '';

            // Validation checks
            const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date);
            const validCategory = CATEGORY_META.hasOwnProperty(category);
            const validAmount = !isNaN(amount) && amount > 0;

            if (validDate && title && validCategory && validAmount) {
                importedExpenses.push({
                    id: id.startsWith('exp-') ? id : ('exp-' + id),
                    date,
                    title,
                    category,
                    amount: parseFloat(amount.toFixed(2)),
                    desc
                });
                importCount++;
            } else {
                skipCount++;
            }
        }

        if (importCount > 0) {
            // Merge with existing state (avoiding exact ID duplicates)
            const currentIds = new Set(expenses.map(e => e.id));
            importedExpenses.forEach(newExp => {
                if (currentIds.has(newExp.id)) {
                    // Generate new unique ID to avoid collision
                    newExp.id = 'exp-' + Date.now() + Math.random().toString(36).substr(2, 4);
                }
                expenses.push(newExp);
            });

            // Re-sort descending
            expenses.sort((a, b) => new Date(b.date) - new Date(a.date));
            saveState();
            renderAll();
            
            showToast(`Imported ${importCount} items successfully!${skipCount > 0 ? ` (Skipped ${skipCount} invalid rows)` : ''}`, 'success');
        } else {
            showToast('CSV import failed. Check file format.', 'error');
        }
    };
    
    reader.readAsText(file);
    // Reset file input value to allow re-uploading same file
    csvFileInput.value = '';
}
