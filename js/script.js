
// Game Constants & Variables 
let inputDir = {x: 0, y: 0}; // Starts the snake as stationary
 //const foodSound = new Audio('music/snake-game-food.mp3');
 //const gameOverSound = new Audio('music/snake-game-gameover.mp3');
//const musicSound = new Audio('music/snake-game-music.mp3');

// CRITICAL FIX: Define hiscoreval here so it can be used throughout the script.
let hiscoreval = 0; 

// CRITICAL FIX: Get DOM elements. This MUST run after the HTML body loads.
const board = document.getElementById('board');
const scoreBox = document.getElementById('scoreBox'); 
const hiscoreBox = document.getElementById('hiscoreBox');

let speed = 2; // Increased speed for better playability
let score = 0;
let lastPaintTime = 0;
let snakeArr = [
    {x: 13, y: 15}
]
let food = {x: 6, y: 7};


// Game Functions
function main(ctime) {
    window.requestAnimationFrame(main);
    
    // Game Speed Control: Determines when to call gameEngine
    if((ctime - lastPaintTime)/1000 < 1/speed){
        return;
    }
    lastPaintTime = ctime;
    gameEngine();
}

function generateFood(snakeArray) {
    let a = 1; // Grid start X/Y (Since CSS grid is 18x18, it starts at 1)
    let b = 18; // Grid end X/Y
    let newFood;
    
    // Loop until food spawns on an empty cell
    while(true){
         newFood = {
             x: Math.round(a + (b - a) * Math.random()), 
             y: Math.round(a + (b - a) * Math.random())
        };
        
        let isOverlap = false;
        // Check if the new food position overlaps with the snake
        for (let i = 0; i < snakeArray.length; i++) {
            if(snakeArray[i].x === newFood.x && snakeArray[i].y === newFood.y){
                isOverlap = true;
                break;
            }
        }
        if (!isOverlap) {
            return newFood;
        }
    }
}

function isCollide(snake) {
    // If you bump into yourself 
    for (let i = 1; i < snake.length; i++) {
        if(snake[i].x === snake[0].x && snake[i].y === snake[0].y){
            return true;
        }
    }
    // CRITICAL FIX: Wall check updated for 1-based indexing on an 18x18 board
    // The wall is outside the boundary, which means x=0, y=0, x=19, or y=19.
    if(snake[0].x > 18 || snake[0].x < 1 || snake[0].y > 18 || snake[0].y < 1){
        return true;
    }
    return false;
}

function gameEngine()
{
    // Part 1: Updating the snake array & Food
    if(isCollide(snakeArr)){
        
        inputDir =  {x: 0, y: 0}; 
        alert("Game Over. Press OK to play again!");
        
        // Reset state
        snakeArr = [{x: 13, y: 15}];
        score = 0; 
        scoreBox.innerHTML = "Score: " + score; // Update score display
       // snake-game-musicSound.play(); // Restart music
    }

    // If you have eaten the food, increment the score and regenerate the food
    if(snakeArr[0].y === food.y && snakeArr[0].x ===food.x){
       // snake-game-foodSound.play(); // Play food sound
        score += 1;
        
        // High Score Logic
        if(score > hiscoreval){
            hiscoreval = score;
            localStorage.setItem("hiscore", JSON.stringify(hiscoreval));
            hiscoreBox.innerHTML = "High Score: " + hiscoreval;
        }
        
        scoreBox.innerHTML = "Score: " + score;
        
        // Add new head segment
        snakeArr.unshift({x: snakeArr[0].x + inputDir.x, y: snakeArr[0].y + inputDir.y});
        
        // Regenerate food using the new function
        food = generateFood(snakeArr);
    }

    // Moving the snake
    for (let i = snakeArr.length - 2; i>=0; i--) { 
        snakeArr[i+1] = {...snakeArr[i]};
    }
    
    // Update head position based on direction
    snakeArr[0].x += inputDir.x;
    snakeArr[0].y += inputDir.y;

    // Part 2: Display the snake and Food

    // CRITICAL FIX: The elements (snakeElement, foodElement) need to be declared with 'let' or 'const'
    board.innerHTML = "";
    snakeArr.forEach((e, index)=>{
        let snakeElement = document.createElement('div');
        snakeElement.style.gridRowStart = e.y;
        snakeElement.style.gridColumnStart = e.x;

        if(index === 0){
            snakeElement.classList.add('head');
        }
        else{
            snakeElement.classList.add('snake');
        }
        board.appendChild(snakeElement);
    });
    
    // Display the food
    let foodElement = document.createElement('div');
    foodElement.style.gridRowStart = food.y;
    foodElement.style.gridColumnStart = food.x;
    foodElement.classList.add('food')
    board.appendChild(foodElement);
}

// Main logic starts here
let hiscore = localStorage.getItem("hiscore");
if(hiscore === null){
    hiscoreval = 0;
    localStorage.setItem("hiscore", JSON.stringify(hiscoreval))
}
else{
    hiscoreval = JSON.parse(hiscore);
}

// Display high score on load
hiscoreBox.innerHTML = "High Score: " + hiscoreval;

window.requestAnimationFrame(main);

window.addEventListener('keydown', e =>{
    // CRITICAL FIX: The starting direction was setting {x: 0, y: 1} on every keydown, causing bugs. 
    // This logic is now only for the first movement.
    if (inputDir.x === 0 && inputDir.y === 0) {
        // Start game music here if you uncommented it
    }
    
    // Prevent snake from instantly reversing (e.g., Up -> Down)
    switch (e.key) {
        case "ArrowUp":
            if (inputDir.y !== 1) { 
                inputDir.x = 0;
                inputDir.y = -1;
            }
            e.preventDefault(); // Prevent scrolling
            break;

        case "ArrowDown":
            if (inputDir.y !== -1) { 
                inputDir.x = 0;
                inputDir.y = 1;
            }
            e.preventDefault();
            break;

        case "ArrowLeft":
            if (inputDir.x !== 1) { 
                inputDir.x = -1;
                inputDir.y = 0;
            }
            e.preventDefault();
            break;

        case "ArrowRight":
            if (inputDir.x !== -1) { 
                inputDir.x = 1;
                inputDir.y = 0;
            }
            e.preventDefault();
            break;
        default:
            break;
    }

});