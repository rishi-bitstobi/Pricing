// Dummy Data Generation
const generateDummyData = () => {
    const customers = [];
    const companies = [
        "Lumiere Corp", "Gastronomique SA", "Bistro De Paris", "Chateau Industries", 
        "Alps Manufacturing", "Riviera Logistics", "Lyon Metals", "Marseille Energy", 
        "Bordeaux Estates", "Nantes Heavy Works"
    ];

    // Seed data to ensure we hit various discount tiers (0-8, 8-15, 15-25, >25)
    // Volumes: 5, 12, 22, 35, 7, 14, 18, 40, 2, 28
    const manualVolumes = [5, 12, 22, 35, 7, 14, 18, 40, 2, 28];

    for (let i = 0; i < 10; i++) {
        // Distribute the target volume across 12 months roughly
        let totalTarget = manualVolumes[i];
        let history = [];
        let runningTotal = 0;
        
        for (let m = 0; m < 11; m++) {
            let val = parseFloat((Math.random() * (totalTarget / 12)).toFixed(2));
            history.push(val);
            runningTotal += val;
        }
        // Force the last month to strictly meet the total target volume
        history.push(parseFloat(Math.max(0, totalTarget - runningTotal).toFixed(2)));


        customers.push({
            id: `CUST-${1000 + i}`,
            name: companies[i],
            listPrice: parseFloat((Math.random() * 10 + 15).toFixed(2)), // Prices between $15 and $25
            historicMonthlyConsumption: history
        });
    }

    return customers;
};

// Application State
const state = {
    customers: [],
    globalRevenue: 0
};

// Utilities Formatting
const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
const formatNumber = (val) => new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val);

// Core Logic
const getDiscountTier = (volume) => {
    if (volume > 25) return 0.15; // 15%
    if (volume >= 15) return 0.10; // 10%
    if (volume >= 8) return 0.05;  // 5%
    return 0.00; // 0%
};

const processCustomerData = () => {
    state.globalRevenue = 0;

    state.customers.forEach(customer => {
        // Future volume = Historic volume
        const totalVolume = customer.historicMonthlyConsumption.reduce((sum, val) => sum + val, 0);
        
        const discountRate = getDiscountTier(totalVolume);
        const effectivePrice = customer.listPrice * (1 - discountRate);
        const projectedRevenue = totalVolume * effectivePrice;

        // Attach computed properties to customer
        customer.totalVolume = totalVolume;
        customer.discountRate = discountRate;
        customer.effectivePrice = effectivePrice;
        customer.projectedRevenue = projectedRevenue;

        state.globalRevenue += projectedRevenue;
    });
};

// DOM Manipulation
const initUI = () => {
    const selectEl = document.getElementById('customer-select');
    const tableBody = document.getElementById('customer-table-body');
    const globalRevEl = document.getElementById('global-revenue');
    const directoryBody = document.getElementById('directory-table-body');

    // Clear Options
    selectEl.innerHTML = '<option value="" disabled selected>Select a customer to view</option>';
    if (directoryBody) directoryBody.innerHTML = '';

    // Populate Dropdown
    state.customers.forEach(cust => {
        const option = document.createElement('option');
        option.value = cust.id;
        option.textContent = cust.name;
        selectEl.appendChild(option);
    });

    refreshTables();

    // Animate Global Revenue Counter
    animateValue(globalRevEl, 0, state.globalRevenue, 1000);

    // Event Listeners
    selectEl.addEventListener('change', handleCustomerSelect);
    document.getElementById('btn-save-price').addEventListener('click', handlePriceSave);
    setupTabs();
};

const refreshTables = () => {
    const tableBody = document.getElementById('customer-table-body');
    const directoryBody = document.getElementById('directory-table-body');
    
    if (tableBody) tableBody.innerHTML = '';
    if (directoryBody) directoryBody.innerHTML = '';

    state.customers.forEach(cust => {
        if (tableBody) {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${cust.name}</td>
                <td>${formatNumber(cust.totalVolume)} units</td>
                <td>${(cust.discountRate * 100).toFixed(0)}%</td>
                <td class="td-revenue">${formatCurrency(cust.projectedRevenue)}</td>
            `;
            tableBody.appendChild(tr);
        }

        if (directoryBody) {
            const dirTr = document.createElement('tr');
            dirTr.innerHTML = `
                <td>${cust.id}</td>
                <td>${cust.name}</td>
                <td>${formatCurrency(cust.listPrice)}</td>
            `;
            directoryBody.appendChild(dirTr);
        }
    });
};

const handlePriceSave = async (e) => {
    const inputEl = document.getElementById('input-list-price');
    const custId = inputEl.dataset.customerId;
    const newPrice = parseFloat(inputEl.value);
    
    if (custId && !isNaN(newPrice) && newPrice >= 0) {
        try {
            const response = await fetch(`/api/customers/${custId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ listPrice: newPrice })
            });
            
            if (!response.ok) throw new Error('Failed to save');
            
            const customer = state.customers.find(c => c.id === custId);
            if (customer) {
                customer.listPrice = newPrice;
                processCustomerData();
                refreshTables();
                document.getElementById('global-revenue').innerHTML = formatCurrency(state.globalRevenue);
                
                // Update individual metrics
                let discountDisplay = `${(customer.discountRate * 100).toFixed(0)}%`;
                if(customer.discountRate === 0) discountDisplay = "None";
                document.getElementById('val-discount').textContent = discountDisplay;
                document.getElementById('val-effective-price').textContent = formatCurrency(customer.effectivePrice);
                document.getElementById('val-revenue').textContent = formatCurrency(customer.projectedRevenue);
                
                // Provide visual feedback for save
                const btn = document.getElementById('btn-save-price');
                const originalText = btn.textContent;
                btn.textContent = "Saved!";
                btn.style.backgroundColor = "var(--success)";
                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.style.backgroundColor = ""; // Reset to CSS default
                }, 1000);
            }
        } catch (err) {
            console.error('Save error:', err);
            const btn = document.getElementById('btn-save-price');
            btn.textContent = "Error!";
            btn.style.backgroundColor = "#d32f2f";
            setTimeout(() => {
                btn.textContent = "Save";
                btn.style.backgroundColor = "";
            }, 2000);
        }
    }
};

const setupTabs = () => {
    const navItems = document.querySelectorAll('.nav-item');
    const viewSections = document.querySelectorAll('.view-section');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            navItems.forEach(nav => nav.classList.remove('active'));
            viewSections.forEach(section => {
                section.classList.add('hidden');
                section.classList.remove('active');
            });

            item.classList.add('active');
            const targetId = item.getAttribute('data-target');
            if (targetId) {
                const targetEl = document.getElementById(targetId);
                if (targetEl) {
                    targetEl.classList.remove('hidden');
                    targetEl.classList.add('active');
                }
            }
        });
    });
};

const handleCustomerSelect = (e) => {
    const custId = e.target.value;
    const customer = state.customers.find(c => c.id === custId);
    
    if (customer) {
        document.getElementById('customer-details').classList.remove('hidden');
        document.getElementById('customer-details').classList.add('fade-in');

        // Force reflow to restart animation on consecutive selections
        setTimeout(() => document.getElementById('customer-details').classList.remove('fade-in'), 400);

        const listPriceInput = document.getElementById('input-list-price');
        listPriceInput.value = customer.listPrice.toFixed(2);
        listPriceInput.dataset.customerId = customer.id;

        document.getElementById('val-historic-vol').textContent = `${formatNumber(customer.totalVolume)} units`;
        document.getElementById('val-projected-vol').textContent = `${formatNumber(customer.totalVolume)} units`;
        
        let discountDisplay = `${(customer.discountRate * 100).toFixed(0)}%`;
        if(customer.discountRate === 0) discountDisplay = "None";

        document.getElementById('val-discount').textContent = discountDisplay;
        document.getElementById('val-effective-price').textContent = formatCurrency(customer.effectivePrice);
        document.getElementById('val-revenue').textContent = formatCurrency(customer.projectedRevenue);
    }
};

const animateValue = (obj, start, end, duration) => {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        
        // Easing out cubic
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentVal = start + easeOut * (end - start);
        
        obj.innerHTML = formatCurrency(currentVal);
        
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
};

// Bootstrap App
window.addEventListener('DOMContentLoaded', async () => {
    try {
        // Try to load from API
        const response = await fetch('/api/customers');
        if (response.ok) {
            state.customers = await response.json();
        } else {
            throw new Error('API not available');
        }
        
        // If no customers from API, initialize seed data
        if (state.customers.length === 0) {
            const initResponse = await fetch('/api/init-seed-data', { method: 'POST' });
            if (initResponse.ok) {
                const custResponse = await fetch('/api/customers');
                state.customers = await custResponse.json();
            }
        }
    } catch (err) {
        // Fallback to generated data if API fails
        console.warn('API unavailable, using generated data:', err);
        state.customers = generateDummyData();
    }
    
    processCustomerData();
    initUI();
});
