// Game State
const gameState = {
    balance: 0,
    perTap: 0.01,
    totalTaps: 0,
    sessionStartTime: Date.now(),
    achievements: {},
    upgrades: {}
};

// Upgrades Definition
const upgrades = [
    {
        id: 'better-fingers',
        name: 'Better Fingers',
        description: '+$0.005 per tap',
        cost: 0.50,
        effect: () => {
            gameState.perTap += 0.005;
        }
    },
    {
        id: 'golden-touch',
        name: 'Golden Touch',
        description: '+$0.01 per tap',
        cost: 2.00,
        effect: () => {
            gameState.perTap += 0.01;
        }
    },
    {
        id: 'divine-blessing',
        name: 'Divine Blessing',
        description: '+$0.05 per tap',
        cost: 10.00,
        effect: () => {
            gameState.perTap += 0.05;
        }
    },
    {
        id: 'legendary-power',
        name: 'Legendary Power',
        description: '+$0.20 per tap',
        cost: 50.00,
        effect: () => {
            gameState.perTap += 0.20;
        }
    },
    {
        id: 'god-mode',
        name: 'God Mode',
        description: '+$1.00 per tap',
        cost: 250.00,
        effect: () => {
            gameState.perTap += 1.00;
        }
    }
];

// Achievements Definition
const achievements = [
    {
        id: 'first-tap',
        name: 'First Tap',
        icon: '👆',
        description: 'Make your first tap',
        condition: () => gameState.totalTaps >= 1
    },
    {
        id: 'tap-master',
        name: 'Tap Master',
        icon: '⚡',
        description: 'Reach 100 taps',
        condition: () => gameState.totalTaps >= 100
    },
    {
        id: 'millionaire',
        name: 'Millionaire',
        icon: '💰',
        description: 'Earn $1.00',
        condition: () => gameState.balance >= 1.00
    },
    {
        id: 'tycoon',
        name: 'Tycoon',
        icon: '💎',
        description: 'Earn $10.00',
        condition: () => gameState.balance >= 10.00
    },
    {
        id: 'collector',
        name: 'Collector',
        icon: '🏆',
        description: 'Buy 3 upgrades',
        condition: () => Object.keys(gameState.upgrades).length >= 3
    },
    {
        id: 'speed-tapper',
        name: 'Speed Tapper',
        icon: '🚀',
        description: 'Make 1000 taps',
        condition: () => gameState.totalTaps >= 1000
    }
];

// DOM Elements
const tapButton = document.getElementById('tapButton');
const balanceDisplay = document.getElementById('balance');
const perTapDisplay = document.getElementById('perTap');
const totalTapsDisplay = document.getElementById('totalTaps');
const floatingNumbersContainer = document.getElementById('floatingNumbers');
const upgradesList = document.getElementById('upgradesList');
const achievementsList = document.getElementById('achievementsList');
const resetBtn = document.getElementById('resetBtn');
const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

// Load Game State
function loadGameState() {
    const saved = localStorage.getItem('tapAndEarnState');
    if (saved) {
        const loaded = JSON.parse(saved);
        Object.assign(gameState, loaded);
    }
}

// Save Game State
function saveGameState() {
    localStorage.setItem('tapAndEarnState', JSON.stringify(gameState));
}

// Update Display
function updateDisplay() {
    balanceDisplay.textContent = '$' + gameState.balance.toFixed(2);
    perTapDisplay.textContent = '$' + gameState.perTap.toFixed(2);
    totalTapsDisplay.textContent = gameState.totalTaps;
    
    document.getElementById('totalEarnings').textContent = '$' + gameState.balance.toFixed(2);
    document.getElementById('statTotalTaps').textContent = gameState.totalTaps;
    
    if (gameState.totalTaps > 0) {
        const average = gameState.balance / gameState.totalTaps;
        document.getElementById('averagePerTap').textContent = '$' + average.toFixed(4);
    }
    
    const sessionTime = Math.floor((Date.now() - gameState.sessionStartTime) / 1000);
    document.getElementById('sessionTime').textContent = sessionTime + 's';
    
    if (sessionTime > 0) {
        const tps = (gameState.totalTaps / sessionTime).toFixed(2);
        document.getElementById('tapsPerSecond').textContent = tps;
    }
}

// Create Floating Number
function createFloatingNumber(event) {
    const floatingNumber = document.createElement('div');
    floatingNumber.className = 'floating-number';
    floatingNumber.textContent = '+$' + gameState.perTap.toFixed(2);
    floatingNumber.style.left = event.clientX + 'px';
    floatingNumber.style.top = event.clientY + 'px';
    
    floatingNumbersContainer.appendChild(floatingNumber);
    
    setTimeout(() => {
        floatingNumber.remove();
    }, 2000);
}

// Tap Handler
tapButton.addEventListener('click', (event) => {
    gameState.balance += gameState.perTap;
    gameState.totalTaps += 1;
    
    createFloatingNumber(event);
    updateDisplay();
    saveGameState();
    checkAchievements();
    
    // Visual feedback
    tapButton.style.transform = 'scale(0.95)';
    setTimeout(() => {
        tapButton.style.transform = 'scale(1)';
    }, 50);
});

// Render Upgrades
function renderUpgrades() {
    upgradesList.innerHTML = '';
    
    upgrades.forEach(upgrade => {
        const isPurchased = gameState.upgrades[upgrade.id];
        const card = document.createElement('div');
        card.className = 'upgrade-card' + (isPurchased ? ' purchased' : '');
        
        const info = document.createElement('div');
        info.className = 'upgrade-info';
        info.innerHTML = `
            <h3>${upgrade.name}</h3>
            <p>${upgrade.description}</p>
        `;
        
        const button = document.createElement('button');
        button.className = 'upgrade-cost';
        button.textContent = '$' + upgrade.cost.toFixed(2);
        button.disabled = gameState.balance < upgrade.cost || isPurchased;
        
        button.addEventListener('click', () => {
            if (gameState.balance >= upgrade.cost && !isPurchased) {
                gameState.balance -= upgrade.cost;
                gameState.upgrades[upgrade.id] = true;
                upgrade.effect();
                saveGameState();
                updateDisplay();
                renderUpgrades();
                checkAchievements();
            }
        });
        
        card.appendChild(info);
        card.appendChild(button);
        upgradesList.appendChild(card);
    });
}

// Render Achievements
function renderAchievements() {
    achievementsList.innerHTML = '';
    
    achievements.forEach(achievement => {
        const isUnlocked = gameState.achievements[achievement.id];
        const card = document.createElement('div');
        card.className = 'achievement-card' + (isUnlocked ? ' unlocked' : '');
        card.innerHTML = `
            <div class="icon">${achievement.icon}</div>
            <h4>${achievement.name}</h4>
            <p>${achievement.description}</p>
        `;
        
        achievementsList.appendChild(card);
    });
}

// Check Achievements
function checkAchievements() {
    achievements.forEach(achievement => {
        if (!gameState.achievements[achievement.id] && achievement.condition()) {
            gameState.achievements[achievement.id] = true;
            showAchievementNotification(achievement);
            saveGameState();
        }
    });
    
    renderAchievements();
}

// Show Achievement Notification
function showAchievementNotification(achievement) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #ffd89b 0%, #19547b 100%);
        color: white;
        padding: 20px 30px;
        border-radius: 10px;
        font-weight: bold;
        z-index: 1000;
        animation: slideUp 0.5s ease-out;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    `;
    notification.innerHTML = `
        <div style="font-size: 1.5em; margin-bottom: 5px;">${achievement.icon}</div>
        <div>Achievement Unlocked!</div>
        <div style="font-size: 0.9em; opacity: 0.9;">${achievement.name}</div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Tab Navigation
tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const tabName = btn.dataset.tab;
        
        // Remove active class from all buttons and contents
        tabButtons.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        
        // Add active class to clicked button and corresponding content
        btn.classList.add('active');
        document.getElementById(tabName).classList.add('active');
    });
});

// Reset Game
resetBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to reset the game? This cannot be undone!')) {
        gameState.balance = 0;
        gameState.perTap = 0.01;
        gameState.totalTaps = 0;
        gameState.sessionStartTime = Date.now();
        gameState.achievements = {};
        gameState.upgrades = {};
        
        saveGameState();
        updateDisplay();
        renderUpgrades();
        renderAchievements();
    }
});

// Update session time every second
setInterval(updateDisplay, 1000);

// Initialize Game
loadGameState();
updateDisplay();
renderUpgrades();
renderAchievements();
