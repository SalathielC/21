// Game state
const game = {
    mode: null,
    players: [],
    dealer: { hand: [], value: 0, stand: false },
    deck: [],
    currentPlayer: 0,
    roundActive: false
};

// Initialize game
function init() {
    renderMenuScreen();
}

// Render functions
function renderMenuScreen() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="game-container">
            <div class="menu-screen">
                <h1>🎰 BLACKJACK 21</h1>
                <div class="menu-options">
                    <button class="btn btn-primary" onclick="startGameMode('ai')">Play vs Dealer AI<br><small>You control the player, dealer is AI</small></button>
                    <button class="btn btn-primary" onclick="startGameMode('multiplayer')">Multiplayer (2-3 Players)<br><small>All players are human</small></button>
                </div>
            </div>
        </div>
    `;
}

function renderSettingsScreen() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="game-container">
            <div class="settings-screen">
                <h2>Game Setup</h2>
                <div class="input-group">
                    <label>Number of Players:</label>
                    <select id="playerCount" onchange="updatePlayerLabels()">
                        <option value="2">2 Players</option>
                        <option value="3" selected>3 Players</option>
                    </select>
                </div>
                <div id="playerInputs"></div>
                <button class="btn btn-success" onclick="startGameMode('multiplayer', true)">Start Game</button>
                <button class="btn btn-secondary" onclick="renderMenuScreen()">Back</button>
            </div>
        </div>
    `;
    updatePlayerLabels();
}

function updatePlayerLabels() {
    const count = parseInt(document.getElementById('playerCount').value);
    const inputs = document.getElementById('playerInputs');
    inputs.innerHTML = '';
    
    for (let i = 1; i <= count; i++) {
        inputs.innerHTML += `
            <div class="input-group">
                <label>Player ${i} Name:</label>
                <input type="text" id="player${i}" placeholder="Player ${i}" value="Player ${i}">
            </div>
        `;
    }
}

function renderGameScreen() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="game-container">
            <div class="game-header">
                <h2 id="gameTitle">Blackjack 21</h2>
                <button class="btn btn-secondary" onclick="goToMenu()">Menu</button>
            </div>
            
            <div class="dealer-section">
                <h3>Dealer</h3>
                <div class="cards-display" id="dealerCards"></div>
                <p id="dealerValue">Value: --</p>
            </div>
            
            <div class="players-section" id="playersSection"></div>
            
            <div class="game-messages">
                <p id="gameMessage">Welcome to Blackjack!</p>
            </div>
            
            <div class="game-controls" id="controls"></div>
            
            <div class="stats-panel">
                <h3>Game Stats</h3>
                <div class="stats-grid" id="stats"></div>
            </div>
        </div>
    `;
}

// Game functions
function startGameMode(mode, fromSettings = false) {
    game.mode = mode;
    
    if (mode === 'ai') {
        game.players = [
            { name: 'You', hand: [], value: 0, bust: false, stand: false, balance: 1000, bet: 0, isHuman: true }
        ];
        game.deck = createDeck();
        renderGameScreen();
        document.getElementById('gameTitle').textContent = 'Blackjack 21 - vs Dealer AI';
        startNewRound();
    } else if (fromSettings) {
        const count = parseInt(document.getElementById('playerCount').value);
        game.players = [];
        
        for (let i = 1; i <= count; i++) {
            const name = document.getElementById(`player${i}`).value || `Player ${i}`;
            game.players.push({
                name: name,
                hand: [],
                value: 0,
                bust: false,
                stand: false,
                balance: 1000,
                bet: 0,
                isHuman: true
            });
        }
        
        game.deck = createDeck();
        renderGameScreen();
        document.getElementById('gameTitle').textContent = `Blackjack 21 - ${count} Players`;
        startNewRound();
    } else {
        renderSettingsScreen();
    }
}

function createDeck() {
    const suits = ['♠', '♥', '♦', '♣'];
    const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const deck = [];
    
    for (let suit of suits) {
        for (let value of values) {
            deck.push({ value, suit });
        }
    }
    
    return deck.sort(() => 0.5 - Math.random());
}

function drawCard() {
    if (game.deck.length < 10) {
        game.deck = createDeck();
    }
    return game.deck.pop();
}

function cardValue(card) {
    if (card.value === 'A') return 11;
    if (['J', 'Q', 'K'].includes(card.value)) return 10;
    return parseInt(card.value);
}

function handValue(hand) {
    let value = 0;
    let aces = 0;
    
    for (let card of hand) {
        value += cardValue(card);
        if (card.value === 'A') aces++;
    }
    
    while (value > 21 && aces > 0) {
        value -= 10;
        aces--;
    }
    
    return value;
}

function cardHTML(card, hidden = false) {
    if (!card) return '<div class="card-empty"></div>';
    
    const color = (card.suit === '♥' || card.suit === '♦') ? 'red' : 'black';
    return `
        <div class="card">
            <div class="card-inner ${hidden ? 'flipped' : ''}">
                <div class="card-front ${color}">
                    <span>${card.value}</span>
                    <span class="suit">${card.suit}</span>
                </div>
                <div class="card-back">🂠</div>
            </div>
        </div>
    `;
}

function startNewRound() {
    game.dealer.hand = [];
    game.dealer.stand = false;
    game.currentPlayer = 0;
    game.roundActive = false;
    
    // Check if all players have bets
    if (game.players.every(p => p.bet > 0)) {
        dealCards();
    } else {
        showBettingPhase();
    }
}

function showBettingPhase() {
    const controls = document.getElementById('controls');
    controls.innerHTML = '';
    document.getElementById('gameMessage').textContent = 'Place your bets! (Min: $1, Max: Your balance)';
    
    for (let i = 0; i < game.players.length; i++) {
        const p = game.players[i];
        const div = document.createElement('div');
        div.style.margin = '10px';
        div.style.color = '#d4a574';
        div.innerHTML = `${p.name}: <input type="number" id="bet${i}" min="1" max="${p.balance}" value="10" style="width: 80px; padding: 5px; border-radius: 5px; border: 1px solid #666; background: #222; color: #fff;">`;
        controls.appendChild(div);
    }
    
    const btn = document.createElement('button');
    btn.className = 'btn btn-success';
    btn.textContent = 'Ready!';
    btn.onclick = placeBets;
    controls.appendChild(btn);
    
    updateDisplay();
}

function placeBets() {
    let valid = true;
    
    for (let i = 0; i < game.players.length; i++) {
        const bet = parseInt(document.getElementById(`bet${i}`).value);
        if (isNaN(bet) || bet <= 0 || bet > game.players[i].balance) {
            valid = false;
            break;
        }
        game.players[i].bet = bet;
    }
    
    if (valid) {
        dealCards();
    } else {
        alert('Invalid bets! Check your entries.');
    }
}

function dealCards() {
    // Reset
    for (let p of game.players) {
        p.hand = [];
        p.bust = false;
        p.stand = false;
        p.value = 0;
    }
    game.dealer.hand = [];
    
    // Deal 2 cards each
    for (let round = 0; round < 2; round++) {
        for (let p of game.players) {
            p.hand.push(drawCard());
            p.value = handValue(p.hand);
        }
        game.dealer.hand.push(drawCard());
    }
    
    game.roundActive = true;
    updateDisplay();
    
    // Check blackjacks - but don't auto-stand, let player decide
    for (let p of game.players) {
        if (p.value === 21) {
            // Show blackjack message but let player choose to stand or continue
            document.getElementById('gameMessage').textContent = `${p.name} has BLACKJACK! You can still Hit or Stand.`;
        }
    }
    
    // Start with first player
    game.currentPlayer = 0;
    updateDisplay();
    document.getElementById('gameMessage').textContent = `${game.players[0].name}'s turn - Choose Hit, Stand, or Double`;
}

function nextPlayer() {
    // Move to next player
    game.currentPlayer++;
    
    // If we've gone through all players, it's dealer's turn
    if (game.currentPlayer >= game.players.length) {
        dealerTurn();
        return;
    }
    
    // Check if current player can still play
    const p = game.players[game.currentPlayer];
    if (p.stand || p.bust) {
        // This player is done, move to next
        nextPlayer();
        return;
    }
    
    // This player can play
    updateDisplay();
}

function updateDisplay() {
    // Dealer
    const dealerCards = document.getElementById('dealerCards');
    dealerCards.innerHTML = '';
    for (let i = 0; i < game.dealer.hand.length; i++) {
        dealerCards.innerHTML += cardHTML(game.dealer.hand[i], i === 0 && !game.dealer.stand);
    }
    
    const dealerValue = document.getElementById('dealerValue');
    if (game.dealer.stand) {
        dealerValue.textContent = `Value: ${game.dealer.value}`;
    } else {
        dealerValue.textContent = 'Value: --';
    }
    
    // Players
    const playersSection = document.getElementById('playersSection');
    playersSection.innerHTML = '';
    
    for (let i = 0; i < game.players.length; i++) {
        const p = game.players[i];
        const div = document.createElement('div');
        div.className = `player-box ${i === game.currentPlayer && game.roundActive && !p.stand && !p.bust ? 'current' : ''}`;
        
        let html = `<h3>${p.name}</h3>`;
        html += `<div class="player-info">💰 Balance: $${p.balance} | 🎲 Bet: $${p.bet}</div>`;
        
        if (p.hand.length > 0) {
            html += '<div class="player-cards">';
            for (let card of p.hand) {
                html += cardHTML(card);
            }
            html += '</div>';
            
            html += `<div class="player-value">Value: ${p.value}</div>`;
            
            if (p.bust) {
                html += '<div class="player-status bust">❌ BUST!</div>';
            } else if (p.stand) {
                html += '<div class="player-status stand">✓ STAND</div>';
            }
        }
        
        div.innerHTML = html;
        playersSection.appendChild(div);
    }
    
    // Stats
    const stats = document.getElementById('stats');
    stats.innerHTML = '';
    for (let p of game.players) {
        stats.innerHTML += `
            <div class="stat-item">
                <div class="stat-label">${p.name}</div>
                <div class="stat-value">$${p.balance}</div>
            </div>
        `;
    }
    
    // Controls
    updateControls();
}

function updateControls() {
    const controls = document.getElementById('controls');
    controls.innerHTML = '';
    
    if (!game.roundActive || game.currentPlayer >= game.players.length) {
        controls.innerHTML = '<button class="btn btn-success" onclick="startNewRound()">New Round</button>';
        return;
    }
    
    const p = game.players[game.currentPlayer];
    
    if (p.bust || p.stand) {
        controls.innerHTML = '<button class="btn btn-action" onclick="nextPlayer()">Next Player</button>';
        return;
    }
    
    // Show controls for human player
    controls.innerHTML = `
        <button class="btn btn-action" onclick="playerHit()">Hit</button>
        <button class="btn btn-action" onclick="playerStand()">Stand</button>
        <button class="btn btn-action" onclick="playerDouble()" ${p.hand.length !== 2 || p.balance < p.bet ? 'disabled' : ''}>Double</button>
    `;
    
    document.getElementById('gameMessage').textContent = `${p.name}'s turn - Choose Hit, Stand, or Double`;
}

function playerHit() {
    const p = game.players[game.currentPlayer];
    p.hand.push(drawCard());
    p.value = handValue(p.hand);
    
    updateDisplay();
    
    if (p.value > 21) {
        p.bust = true;
        document.getElementById('gameMessage').textContent = `${p.name} BUSTED!`;
        setTimeout(() => nextPlayer(), 1500);
    } else {
        // Player can continue playing
        document.getElementById('gameMessage').textContent = `${p.name} drew a card. Value: ${p.value}. Choose again.`;
    }
}

function playerStand() {
    const p = game.players[game.currentPlayer];
    p.stand = true;
    document.getElementById('gameMessage').textContent = `${p.name} stands with ${p.value}`;
    updateDisplay();
    setTimeout(() => nextPlayer(), 1000);
}

function playerDouble() {
    const p = game.players[game.currentPlayer];
    if (p.hand.length !== 2 || p.balance < p.bet) {
        alert('Cannot double down!');
        return;
    }
    
    p.balance -= p.bet;
    p.bet *= 2;
    p.hand.push(drawCard());
    p.value = handValue(p.hand);
    
    updateDisplay();
    
    if (p.value > 21) {
        p.bust = true;
        document.getElementById('gameMessage').textContent = `${p.name} doubled and BUSTED!`;
        setTimeout(() => nextPlayer(), 1500);
    } else {
        p.stand = true;
        document.getElementById('gameMessage').textContent = `${p.name} doubled and stands with ${p.value}`;
        setTimeout(() => nextPlayer(), 1000);
    }
}

function dealerTurn() {
    game.dealer.stand = true;
    game.dealer.value = handValue(game.dealer.hand);
    
    document.getElementById('gameMessage').textContent = "Dealer's turn...";
    updateDisplay();
    
    setTimeout(() => {
        while (game.dealer.value < 17) {
            game.dealer.hand.push(drawCard());
            game.dealer.value = handValue(game.dealer.hand);
        }
        
        updateDisplay();
        determineWinners();
    }, 1000);
}

function determineWinners() {
    const dealerValue = game.dealer.value;
    const dealerBust = dealerValue > 21;
    
    let message = 'Round Over!\n\n';
    
    for (let p of game.players) {
        if (p.bust) {
            message += `${p.name}: Lost $${p.bet}\n`;
        } else if (dealerBust) {
            p.balance += p.bet;
            message += `${p.name}: Won $${p.bet}! 🎉\n`;
        } else if (p.value > dealerValue) {
            p.balance += p.bet;
            message += `${p.name}: Won $${p.bet}! 🎉\n`;
        } else if (p.value === dealerValue) {
            message += `${p.name}: Push (Draw)\n`;
        } else {
            p.balance -= p.bet;
            message += `${p.name}: Lost $${p.bet}\n`;
        }
        p.bet = 0;
    }
    
    document.getElementById('gameMessage').textContent = message;
    updateControls();
    updateDisplay();
}

function goToMenu() {
    if (confirm('Are you sure? This will end the game.')) {
        renderMenuScreen();
    }
}

// Start the game
document.addEventListener('DOMContentLoaded', init);
