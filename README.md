# 🎰 Blackjack 21 - Card Game

A fun, interactive Blackjack card game with both AI and multiplayer modes! Play in your browser and test your luck and strategy.

## Features

- **Solo Mode vs AI**: Play against an intelligent dealer
- **Multiplayer Mode**: Play with 2-3 friends locally
- **Realistic Card Game**: Full Blackjack rules implementation
- **Player Actions**: Hit, Stand, Double Down
- **Balance Tracking**: Keep track of your winnings and losses
- **Beautiful UI**: Modern, responsive gaming interface

## How to Play

### Getting Started
1. Open `index.html` in your web browser
2. Choose your game mode:
   - **Play vs AI**: Face off against the computer dealer
   - **Multiplayer**: Play with friends on the same computer

### Game Rules

**Objective**: Get a hand value as close to 21 as possible without going over.

**Card Values**:
- Number cards (2-10): Face value
- Face cards (J, Q, K): Worth 10 points
- Ace (A): Worth 11 or 1 (automatically adjusted)

**Your Actions**:
- **Hit**: Draw another card (try to get closer to 21)
- **Stand**: Stop drawing and keep your current hand
- **Double Down**: Double your bet and draw exactly one more card

**Winning**:
- Beat the dealer's hand value without going over 21
- If dealer busts (goes over 21), you win!
- If your hand ties the dealer's, it's a push (draw)

### Game Flow

#### Initial Setup
1. Players place their bets
2. Dealer and players each receive 2 cards
3. Players take turns deciding to Hit, Stand, or Double Down
4. After all players finish, the dealer plays by rules (must hit on 16 or less)
5. Winner is determined based on hand values

#### Betting
- You start with $1000
- Minimum bet: $1
- Maximum bet: Your current balance
- Place bets carefully to manage your bankroll!

## Features in Detail

### AI Dealer (Solo Mode)
- The AI dealer follows standard Blackjack rules
- Dealer must hit on 16 or less
- Dealer must stand on 17 or more

### Multiplayer Mode
- Play with 2 or 3 players
- Customize player names
- Compete against each other
- Takes turns, so you have time to think!

## Strategy Tips

1. **Basic Strategy**: Always stand on 17 or higher
2. **Dealer Showing Low**: If dealer shows 4-6, be cautious with high hands
3. **Soft Hands**: With an Ace, you can be more aggressive
4. **Bankroll Management**: Don't bet everything in one round!

## Technical Details

- Built with HTML, CSS, and Vanilla JavaScript
- No external dependencies required
- Fully responsive design works on desktop and mobile
- Uses local game state (no save feature, games reset on refresh)

## File Structure

```
21/
├── index.html      # Game interface and structure
├── styles.css      # Styling and layout
├── game.js         # Game logic and mechanics
└── README.md       # This file
```

## Browser Compatibility

Works on all modern browsers:
- Chrome/Chromium
- Firefox
- Safari
- Edge

Enjoy the game! 🃏
