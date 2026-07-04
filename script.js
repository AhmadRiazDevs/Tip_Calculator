const billInput = document.getElementById('bill');
const waitersInput = document.getElementById('waiters');
const btn1 = document.getElementById('btn1');
const btn2 = document.getElementById('btn2');
const btn3 = document.getElementById('btn3');
const btn4 = document.getElementById('btn4');
const btn5 = document.getElementById('btn5');
const customBtn = document.getElementById('custom');
const customInput = document.getElementById('customInput');
const resetBtn = document.getElementById('reset');
const result = document.getElementById('result');
const historyBtn = document.getElementById('historyBtn');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const historyContainer = document.getElementById('history');
const billHint = document.getElementById('billHint');
const waitersHint = document.getElementById('waitersHint');


let isCustomMode = false;
let calculationHistory = [];


billInput.addEventListener('click', () => {
    const lastBill = localStorage.getItem('lastBill');
    if(lastBill) {
        billHint.textContent = `Last: $${parseFloat(lastBill).toFixed(2)}`;
        billHint.style.display = 'inline';
    }
});

waitersInput.addEventListener('click', () => {
    const lastWaiters = localStorage.getItem('lastWaiters');
    if(lastWaiters) {
        waitersHint.textContent = `Last: ${lastWaiters} waiter(s)`;
        waitersHint.style.display = 'inline';
    }
});

// Hide hints when inputs lose focus
billInput.addEventListener('blur', () => {
    billHint.style.display = 'none';
});

waitersInput.addEventListener('blur', () => {
    waitersHint.style.display = 'none';
});

// Load data from localStorage on page load
window.addEventListener('load', () => {
    loadFromLocalStorage();
});

// Save inputs to localStorage on input change
billInput.addEventListener('change', () => {
    saveToLocalStorage();
});

waitersInput.addEventListener('change', () => {
    saveToLocalStorage();
});

customBtn.addEventListener('click', () => {
    isCustomMode = true;
    customInput.style.display = 'block';
    customInput.focus();
    customInput.value = '';
});

customInput.addEventListener('keypress', (e) => {
    if(e.key === 'Enter') {
        const customTip = parseFloat(customInput.value);
        if(isNaN(customTip) || customTip < 0) {
            alert('Please enter a valid tip amount');
            return;
        }
        calculateTipDirect(customTip);
        customInput.style.display = 'none';
        isCustomMode = false;
    }
});

resetBtn.addEventListener('click', () => {
    billInput.value = '';
    waitersInput.value = '';
    customInput.value = '';
    customInput.style.display = 'none';
    result.innerHTML = '<p>Enter bill amount and number of waiters</p>';
    isCustomMode = false;
    saveToLocalStorage();
});

historyBtn.addEventListener('click', () => {
    if(historyContainer.style.display === 'none' || historyContainer.style.display === '') {
        historyBtn.textContent = 'Hide History';
        displayHistory();
    } else {
        historyBtn.textContent = 'Show History';
        historyContainer.style.display = 'none';
    }
});

btn1.addEventListener('click', () => calculateTip(0.05))
btn2.addEventListener('click', () => calculateTip(0.07))
btn3.addEventListener('click', () => calculateTip(0.1))
btn4.addEventListener('click', () => calculateTip(0.15))
btn5.addEventListener('click', () => calculateTip(0.2))

const validateInputs = () => {
    if(billInput.value === '' || waitersInput.value === '') {
        alert('Please enter both bill amount and number of waiters.');
        return false;
    }
    if(billInput.value <= 0 || waitersInput.value <= 0) {
        alert('Please enter valid positive numbers for bill amount and number of waiters.');
        return false;
    }
    return true;
}

const calculateTip = (tipPercentage) => {
    if(!validateInputs()) return;
    const billAmount = parseFloat(billInput.value);
    const numberOfWaiters = parseInt(waitersInput.value);
    const tipAmount = billAmount * tipPercentage;
    const totalAmount = billAmount + tipAmount;
    const amountPerWaiter = tipAmount / numberOfWaiters;
    
    displayResult(amountPerWaiter, tipAmount, totalAmount);
}

const calculateTipDirect = (customTipAmount) => {
    if(!validateInputs()) return;
    const billAmount = parseFloat(billInput.value);
    const numberOfWaiters = parseInt(waitersInput.value);
    const tipAmount = customTipAmount;
    const totalAmount = billAmount + tipAmount;
    const amountPerWaiter = tipAmount / numberOfWaiters;
    
    displayResult(amountPerWaiter, tipAmount, totalAmount);
}

const displayResult = (amountPerWaiter, tipAmount, totalAmount) => {
    if(amountPerWaiter === 0 || !amountPerWaiter) {
        result.innerHTML = '<p>Enter bill amount and number of waiters</p>';
        return;
    }
    
    result.innerHTML = `
        <div class="result-text"><strong>Total Bill:</strong> $${totalAmount.toFixed(2)}</div>
        <div class="result-text"><strong>Tip Amount:</strong> $${tipAmount.toFixed(2)}</div>
        <div class="result-text"><strong>Per Waiter:</strong> $${amountPerWaiter.toFixed(2)}</div>
    `;
    
    // Save calculation to history
    saveCalculationToHistory(amountPerWaiter, tipAmount, totalAmount);
}

const saveToLocalStorage = () => {
    const data = {
        bill: billInput.value,
        waiters: waitersInput.value
    };
    localStorage.setItem('tipCalculatorData', JSON.stringify(data));
    
    // Save individual last values
    if(billInput.value) {
        localStorage.setItem('lastBill', billInput.value);
    }
    if(waitersInput.value) {
        localStorage.setItem('lastWaiters', waitersInput.value);
    }
}

const loadFromLocalStorage = () => {
    const data = localStorage.getItem('tipCalculatorData');
    if(data) {
        const parsedData = JSON.parse(data);
        billInput.value = parsedData.bill || '';
        waitersInput.value = parsedData.waiters || '';
    }
    
    // Load calculation history
    const history = localStorage.getItem('calculationHistory');
    if(history) {
        calculationHistory = JSON.parse(history);
    }
}

const saveCalculationToHistory = (amountPerWaiter, tipAmount, totalAmount) => {
    const calculation = {
        bill: parseFloat(billInput.value),
        waiters: parseInt(waitersInput.value),
        tipAmount: tipAmount,
        totalAmount: totalAmount,
        amountPerWaiter: amountPerWaiter,
        timestamp: new Date().toLocaleString()
    };
    
    calculationHistory.unshift(calculation); // Add to beginning
    
    // Keep only last 3 calculations
    if(calculationHistory.length > 3) {
        calculationHistory.pop();
    }
    
    localStorage.setItem('calculationHistory', JSON.stringify(calculationHistory));
}

const attachClearHistoryListener = () => {
    const clearBtn = document.getElementById('clearHistoryBtn');
    if(clearBtn) {
        clearBtn.addEventListener('click', () => {
            if(confirm('Are you sure you want to clear history?')) {
                calculationHistory = [];
                localStorage.removeItem('calculationHistory');
                historyContainer.innerHTML = '<p>No history yet</p><button id="clearHistoryBtn">Clear History</button>';
                attachClearHistoryListener();
            }
        });
    }
}


const displayHistory = () => {
    if(calculationHistory.length === 0) {
        historyContainer.innerHTML = '<p>No history yet</p><button id="clearHistoryBtn">Clear History</button>';
        historyContainer.style.display = 'block';
        attachClearHistoryListener();
        return;
    }
    
    let historyHTML = '<h3>Calculation History (Last 3)</h3>';
    calculationHistory.forEach((calc, index) => {
        historyHTML += `
            <div class="history-item">
                <strong>#${index + 1}</strong> - ${calc.timestamp}<br>
                Bill: $${calc.bill.toFixed(2)} | Waiters: ${calc.waiters} | 
                Tip: $${calc.tipAmount.toFixed(2)} | Per Waiter: $${calc.amountPerWaiter.toFixed(2)}
            </div>
        `;
    });
    
    historyHTML += '<button id="clearHistoryBtn">Clear History</button>';
    historyContainer.innerHTML = historyHTML;
    attachClearHistoryListener();
    historyContainer.style.display = 'block';
}
