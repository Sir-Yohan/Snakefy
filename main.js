document.addEventListener('DOMContentLoaded', () => {
            // Game elements
            const canvas = document.getElementById('gameCanvas');
            const ctx = canvas.getContext('2d');
            const scoreElement = document.getElementById('score');
            const highScoreElement = document.getElementById('highScore');
            const gameOverElement = document.getElementById('gameOver');
            const finalScoreElement = document.getElementById('finalScore');
            
            // Buttons
            const startButton = document.getElementById('startButton');
            const pauseButton = document.getElementById('pauseButton');
            const resetButton = document.getElementById('resetButton');
            const restartButton = document.getElementById('restartButton');
            const soundToggle = document.getElementById('soundToggle');
            const upButton = document.getElementById('upButton');
            const leftButton = document.getElementById('leftButton');
            const rightButton = document.getElementById('rightButton');
            const downButton = document.getElementById('downButton');
            
            // Game variables
            const gridSize = 20;
            let snake = [];
            let food = {};
            let direction = 'right';
            let nextDirection = 'right';
            let gameSpeed = 150;
            let score = 0;
            let highScore = localStorage.getItem('snakeHighScore') || 0;
            let gameInterval;
            let isPaused = true;
            let isGameOver = false;
            let soundEnabled = true;
            
            // Set canvas size
            canvas.width = 500;
            canvas.height = 500;
            
            // Initialize high score display
            highScoreElement.textContent = `High Score: ${highScore}`;
            
            // Initialize game
            function initGame() {
                // Create initial snake
                snake = [
                    {x: 5, y: 10},
                    {x: 4, y: 10},
                    {x: 3, y: 10}
                ];
                
                // Create first food
                createFood();
                
                // Reset game state
                direction = 'right';
                nextDirection = 'right';
                score = 0;
                gameSpeed = 150;
                isGameOver = false;
                isPaused = true;
                
                // Update UI
                scoreElement.textContent = score;
                gameOverElement.classList.remove('active');
                startButton.disabled = false;
                pauseButton.disabled = true;
                pauseButton.textContent = 'Pause';
                
                // Draw initial state
                draw();
            }
            
            // Create food at random position
            function createFood() {
                food = {
                    x: Math.floor(Math.random() * (canvas.width / gridSize)),
                    y: Math.floor(Math.random() * (canvas.height / gridSize))
                };
                
                // Make sure food doesn't appear on snake
                for (let segment of snake) {
                    if (segment.x === food.x && segment.y === food.y) {
                        return createFood();
                    }
                }
            }
            
            // Draw game elements
            function draw() {
                // Clear canvas
                ctx.fillStyle = '#16213e';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                
                // Draw snake
                snake.forEach((segment, index) => {
                    // Snake head is slightly different color
                    if (index === 0) {
                        ctx.fillStyle = '#4ecdc4';
                    } else {
                        // Create gradient effect for snake body
                        const gradient = ctx.createLinearGradient(
                            segment.x * gridSize, 
                            segment.y * gridSize, 
                            segment.x * gridSize + gridSize, 
                            segment.y * gridSize + gridSize
                        );
                        gradient.addColorStop(0, '#4ecdc4');
                        gradient.addColorStop(1, '#3aa89d');
                        ctx.fillStyle = gradient;
                    }
                    
                    // Draw rounded segments for smoother look
                    ctx.beginPath();
                    ctx.roundRect(
                        segment.x * gridSize + 1, 
                        segment.y * gridSize + 1, 
                        gridSize - 2, 
                        gridSize - 2, 
                        5
                    );
                    ctx.fill();
                    
                    // Add subtle shadow
                    ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
                    ctx.shadowBlur = 4;
                    ctx.shadowOffsetX = 2;
                    ctx.shadowOffsetY = 2;
                });
                
                // Reset shadow
                ctx.shadowColor = 'transparent';
                ctx.shadowBlur = 0;
                ctx.shadowOffsetX = 0;
                ctx.shadowOffsetY = 0;
                
                // Draw food with animation effect
                ctx.fillStyle = '#ff6b6b';
                ctx.beginPath();
                ctx.arc(
                    food.x * gridSize + gridSize/2, 
                    food.y * gridSize + gridSize/2, 
                    gridSize/2 - 2, 
                    0, 
                    Math.PI * 2
                );
                ctx.fill();
                
                // Add shine effect to food
                ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.beginPath();
                ctx.arc(
                    food.x * gridSize + gridSize/2 - 3, 
                    food.y * gridSize + gridSize/2 - 3, 
                    gridSize/6, 
                    0, 
                    Math.PI * 2
                );
                ctx.fill();
            }
            
            // Update game state
            function update() {
                if (isPaused || isGameOver) return;
                
                // Update direction
                direction = nextDirection;
                
                // Calculate new head position
                const head = {x: snake[0].x, y: snake[0].y};
                
                switch(direction) {
                    case 'up':
                        head.y--;
                        break;
                    case 'down':
                        head.y++;
                        break;
                    case 'left':
                        head.x--;
                        break;
                    case 'right':
                        head.x++;
                        break;
                }
                
                // Check for collisions with walls
                if (
                    head.x < 0 || 
                    head.x >= canvas.width / gridSize || 
                    head.y < 0 || 
                    head.y >= canvas.height / gridSize
                ) {
                    gameOver();
                    return;
                }
                
                // Check for collisions with self
                for (let i = 0; i < snake.length; i++) {
                    if (snake[i].x === head.x && snake[i].y === head.y) {
                        gameOver();
                        return;
                    }
                }
                
                // Add new head to snake
                snake.unshift(head);
                
                // Check if food was eaten
                if (head.x === food.x && head.y === food.y) {
                    // Increase score
                    score += 10;
                    scoreElement.textContent = score;
                    
                    // Play sound if enabled
                    if (soundEnabled) {
                        playEatSound();
                    }
                    
                    // Create new food
                    createFood();
                    
                    // Increase speed slightly (with a minimum speed)
                    if (gameSpeed > 80) {
                        gameSpeed -= 1;
                    }
                    
                    // Update game interval with new speed
                    clearInterval(gameInterval);
                    gameInterval = setInterval(update, gameSpeed);
                } else {
                    // Remove tail if no food was eaten
                    snake.pop();
                }
                
                // Draw updated game state
                draw();
            }
            
            // Game over function
            function gameOver() {
                isGameOver = true;
                clearInterval(gameInterval);
                
                // Update high score if needed
                if (score > highScore) {
                    highScore = score;
                    localStorage.setItem('snakeHighScore', highScore);
                    highScoreElement.textContent = `High Score: ${highScore}`;
                }
                
                // Show game over screen
                finalScoreElement.textContent = `Score: ${score}`;
                gameOverElement.classList.add('active');
                
                // Play sound if enabled
                if (soundEnabled) {
                    playGameOverSound();
                }
            }
            
            // Start game function
            function startGame() {
                if (isGameOver) {
                    initGame();
                }
                
                isPaused = false;
                startButton.disabled = true;
                pauseButton.disabled = false;
                
                gameInterval = setInterval(update, gameSpeed);
            }
            
            // Pause game function
            function pauseGame() {
                isPaused = !isPaused;
                
                if (isPaused) {
                    pauseButton.textContent = 'Resume';
                } else {
                    pauseButton.textContent = 'Pause';
                }
            }
            
            // Sound functions (simulated)
            function playEatSound() {
                // In a real implementation, you would play an actual sound file
                console.log("Eating sound played");
            }
            
            function playGameOverSound() {
                // In a real implementation, you would play an actual sound file
                console.log("Game over sound played");
            }
            
            // Toggle sound
            function toggleSound() {
                soundEnabled = !soundEnabled;
                soundToggle.textContent = `Sound: ${soundEnabled ? 'On' : 'Off'}`;
            }
            
            // Handle keyboard input
            function handleKeyDown(e) {
                switch(e.key) {
                    case 'ArrowUp':
                        if (direction !== 'down') nextDirection = 'up';
                        e.preventDefault();
                        break;
                    case 'ArrowDown':
                        if (direction !== 'up') nextDirection = 'down';
                        e.preventDefault();
                        break;
                    case 'ArrowLeft':
                        if (direction !== 'right') nextDirection = 'left';
                        e.preventDefault();
                        break;
                    case 'ArrowRight':
                        if (direction !== 'left') nextDirection = 'right';
                        e.preventDefault();
                        break;
                    case ' ':
                        if (isGameOver) {
                            initGame();
                            startGame();
                        } else if (isPaused) {
                            pauseGame();
                        } else {
                            pauseGame();
                        }
                        e.preventDefault();
                        break;
                }
            }
            
            // Event listeners
            startButton.addEventListener('click', startGame);
            pauseButton.addEventListener('click', pauseGame);
            resetButton.addEventListener('click', initGame);
            restartButton.addEventListener('click', () => {
                initGame();
                startGame();
            });
            soundToggle.addEventListener('click', toggleSound);
            
            // Mobile control buttons
            upButton.addEventListener('click', () => { if (direction !== 'down') nextDirection = 'up'; });
            leftButton.addEventListener('click', () => { if (direction !== 'right') nextDirection = 'left'; });
            rightButton.addEventListener('click', () => { if (direction !== 'left') nextDirection = 'right'; });
            downButton.addEventListener('click', () => { if (direction !== 'up') nextDirection = 'down'; });
            
            // Keyboard controls
            document.addEventListener('keydown', handleKeyDown);
            
            // Touch controls for mobile
            let touchStartX = 0;
            let touchStartY = 0;
            
            canvas.addEventListener('touchstart', (e) => {
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
                e.preventDefault();
            });
            
            canvas.addEventListener('touchmove', (e) => {
                e.preventDefault();
            });
            
            canvas.addEventListener('touchend', (e) => {
                const touchEndX = e.changedTouches[0].clientX;
                const touchEndY = e.changedTouches[0].clientY;
                
                const diffX = touchEndX - touchStartX;
                const diffY = touchEndY - touchStartY;
                
                // Determine swipe direction
                if (Math.abs(diffX) > Math.abs(diffY)) {
                    // Horizontal swipe
                    if (diffX > 0 && direction !== 'left') {
                        nextDirection = 'right';
                    } else if (diffX < 0 && direction !== 'right') {
                        nextDirection = 'left';
                    }
                } else {
                    // Vertical swipe
                    if (diffY > 0 && direction !== 'up') {
                        nextDirection = 'down';
                    } else if (diffY < 0 && direction !== 'down') {
                        nextDirection = 'up';
                    }
                }
                
                e.preventDefault();
            });
            
            // Initialize the game
            initGame();
        });