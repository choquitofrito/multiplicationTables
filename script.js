const timerDisplay = document.getElementById('timer');
const questionDisplay = document.getElementById('question');
const answerInput = document.getElementById('answer');
const startButton = document.getElementById('startButton');
const restartButton = document.getElementById('restartButton');
const bestScoreDisplay = document.getElementById('bestScoreDisplay');
const tableSelect = document.getElementById('tableNumber');
const modeSelector = document.getElementById('modeSelector');
const historyList = document.getElementById('historyList');
const clearHistoryButton = document.getElementById('clearHistory');
const imgDisplay = document.getElementById('imgDisplay');
const progressBar = document.querySelector('.progressFill');
const progressText = document.querySelector('.progressText');
const feedbackEmoji = document.querySelector('.feedbackEmoji');
const toggleSoundButton = document.getElementById('toggleSound');
const themeSelector = document.getElementById('themeSelector');
const themeStylesheet = document.getElementById('theme-stylesheet');
const correctAnswersDisplay = document.getElementById('correctAnswers');
const wrongAnswersDisplay = document.getElementById('wrongAnswers');

let startTime = null;
let timeElapsed = 0;
let timerId = null;
let currentAnswer = null;
let usedMultipliers = new Set();
let currentMultiplier = null;
let soundEnabled = true;
let correctSound = null;
let wrongSound = null;
let correctCount = 0;
let wrongCount = 0;
let countdownTime = 60; // 1 minute in seconds
let selectedTables = new Set();
const modal = new bootstrap.Modal(document.getElementById('randomTablesModal'));

// Try to load sound effects
try {
    correctSound = new Audio('./sounds/correct.mp3');
    wrongSound = new Audio('./sounds/wrong.mp3');
} catch (error) {
    console.log('Sound effects could not be loaded');
    soundEnabled = false;
    if (toggleSoundButton) {
        toggleSoundButton.textContent = '🔇';
        toggleSoundButton.style.display = 'none';  // Hide the sound toggle button
    }
}

// Load best score and history when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadBestScore();
    loadHistory();
});

// Fetch a random image picture
async function fetchPicture() {
    // for the chibi theme we have to fetch an image from an API
    if (themeSelector.value === 'chibi') {
        try {
            imgDisplay.innerHTML = '<div class="image-loading">Loading your celebration picture...</div>';
            const response = await fetch('https://api.thecatapi.com/v1/images/search');
            const [data] = await response.json();
            const img = document.createElement('img');
            img.src = data.url;
            img.className = 'image-image';
            img.alt = 'Celebration image';
            imgDisplay.innerHTML = '';
            imgDisplay.appendChild(img);
        } catch (error) {
            imgDisplay.innerHTML = '<div class="image-loading">Failed to load image picture 😿</div>';
        }
    }
    else {

        // for the space and nature we'll get a random image from the appropriate folder
        // under themes
        try {
            imgDisplay.innerHTML = '<div class="image-loading">Loading your celebration picture...</div>';

            const randomNumber = Math.floor(Math.random() * 15) + 1;
            console.log(randomNumber);

            const response = await fetch(`./themes/${themeSelector.value}_images/image_${randomNumber}.jpg`);
            console.log(`./themes/${themeSelector.value}/image_${randomNumber}.jpg`);
            const img = document.createElement('img');
            img.src = response.url;
            img.className = 'image-image';
            img.alt = 'Celebration image';
            imgDisplay.innerHTML = '';
            imgDisplay.appendChild(img);
        } catch (error) {
            imgDisplay.innerHTML = '<div class="image-loading">Failed to load image picture 😿</div>';
        }
    }


}

// Reset image display
function resetImgDisplay() {
    imgDisplay.innerHTML = '<div class="image-loading">Complete the table to see a picture!</div>';
}

// Clear history button handler
clearHistoryButton.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all history?')) {
        localStorage.removeItem('multiplicationHistory');
        loadHistory();
    }
});

// Generate a random multiplication question
function generateQuestion() {
    let selectedTable;
    if (tableSelect.value === 'random') {
        if (selectedTables.size === 0) {
            initializeTablesGrid();
            modal.show();
            return;
        }
        const tablesArray = Array.from(selectedTables);
        selectedTable = tablesArray[Math.floor(Math.random() * tablesArray.length)];
    } else {
        selectedTable = parseInt(tableSelect.value);
    }

    do {
        currentMultiplier = Math.floor(Math.random() * 12) + 1;
    } while (usedMultipliers.has(currentMultiplier));

    currentAnswer = selectedTable * currentMultiplier;
    questionDisplay.textContent = `${selectedTable} × ${currentMultiplier} = ?`;
    updateProgress();
}

// Start the game
function startGame() {
    if (timerId) {
        clearInterval(timerId);
    }

    startTime = new Date();
    timeElapsed = 0;
    usedMultipliers.clear();
    correctCount = 0;
    wrongCount = 0;
    updateScoreDisplay();

    const mode = modeSelector.value;

    if (mode === 'countdown') {
        timeElapsed = countdownTime;
        timerId = setInterval(() => {
            timeElapsed--;
            timerDisplay.textContent = `Time left: ${timeElapsed}s`;
            if (timeElapsed <= 0) {
                endGame();
            }
        }, 1000);
    } else {

        timerId = setInterval(() => {
            timeElapsed = Math.floor((new Date() - startTime) / 1000);
            timerDisplay.textContent = `Time: ${timeElapsed}s`;
        }, 1000);
    }

    startButton.style.display = 'none';
    restartButton.style.display = 'inline-block';
    answerInput.disabled = false;
    answerInput.value = '';
    answerInput.focus();
    generateQuestion();
}

function updateScoreDisplay() {
    correctAnswersDisplay.textContent = `Correct: ${correctCount}`;
    wrongAnswersDisplay.textContent = `Wrong: ${wrongCount}`;
}

// Check answer when Enter is pressed
answerInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !answerInput.disabled) {
        const userAnswer = parseInt(answerInput.value);
        if (userAnswer === currentAnswer) {
            usedMultipliers.add(currentMultiplier);
            updateProgress();
            correctCount++;
            provideFeedback(true);
            if (soundEnabled && correctSound) correctSound.play();

            if (usedMultipliers.size === 12) {
                endGame();
            } else {
                generateQuestion();
            }
        } else {
            wrongCount++;
            provideFeedback(false);
            answerInput.classList.add("shake");
            setTimeout(() => {
                answerInput.classList.remove("shake");
            }, 500);
            if (soundEnabled && wrongSound) wrongSound.play();
        }

        updateScoreDisplay();
        answerInput.value = '';
    }
});

// End the game
function endGame(wasError = false) {
    clearInterval(timerId);
    answerInput.disabled = true;
    startButton.style.display = 'inline-block';
    restartButton.style.display = 'none';

    if (!wasError) {
        const finalTime = timeElapsed;
        // check if all responses were given
        if (usedMultipliers.size < 12) {
            questionDisplay.textContent = `You did not complete the ${tableSelect.value} times table in time! Try again!`;
        }
        else {
            questionDisplay.textContent = `You completed the ${tableSelect.value} times table in ${finalTime} seconds 🎉`;
            checkAndSaveBestScore(finalTime);
            saveToHistory(finalTime);
            fetchPicture();
            createSparks(window.innerWidth / 2, window.innerHeight / 2);
            showRandomThemedElement();
        }
    }
}

// Save game result to history
function saveToHistory(finalTime) {
    const history = JSON.parse(localStorage.getItem('multiplicationHistory') || '[]');
    // if tableSelect is random, check for null in tableSelect
    let textTableSelect;
    if (tableSelect.value === 'random' || tableSelect.value === null) {
        textTableSelect = 'random';
    }
    else {
        textTableSelect = parseInt(tableSelect.value);
    }


    const result = {
        date: new Date().toISOString(),
        table: textTableSelect,
        time: finalTime ,
        perfect: true
    };

    history.unshift(result);
    if (history.length > 10) history.pop();
    localStorage.setItem('multiplicationHistory', JSON.stringify(history));
    loadHistory();
}

// Load and display history
function loadHistory() {
    const history = JSON.parse(localStorage.getItem('multiplicationHistory') || '[]');
    historyList.innerHTML = '';

    history.forEach(result => {
        const li = document.createElement('li');
        li.textContent = `Table ${result.table}: ${result.time}s - ${new Date(result.date).toLocaleDateString()}`;
        historyList.appendChild(li);
    });
}

// Check and save best score
function checkAndSaveBestScore(time) {
    const table = parseInt(tableSelect.value);
    const key = `bestScore_table${table}`;
    let currentBest = Number.MAX_VALUE;
    try {
        const stored = localStorage.getItem(key);
        if (stored) {
            const data = JSON.parse(stored);
            currentBest = data.time;
        }
    } catch (error) {
        console.log('Error loading best score:', error);
    }

    if (time < currentBest) {
        const newBest = { time: time };
        localStorage.setItem(key, JSON.stringify(newBest));
        loadBestScore();
    }
}

// Load and display best score
function loadBestScore() {
    const table = parseInt(tableSelect.value);
    const key = `bestScore_table${table}`;
    try {
        const stored = localStorage.getItem(key);
        if (stored) {
            const data = JSON.parse(stored);
            bestScoreDisplay.textContent = `Best Score: ${data.time}s`;
        } else {
            bestScoreDisplay.textContent = 'Best Score: -';
        }
    } catch (error) {
        console.log('Error loading best score:', error);
        bestScoreDisplay.textContent = 'Best Score: -';
    }
}

// Create spark animation
function createSparks(x, y) {
    const numSparks = 8;
    for (let i = 0; i < numSparks; i++) {
        const spark = document.createElement('div');
        spark.className = 'spark';

        // Random size between 5 and 15 pixels
        const size = Math.random() * 10 + 5;
        spark.style.width = `${size}px`;
        spark.style.height = `${size}px`;

        // Position around the center point
        const angle = (i / numSparks) * 360;
        const distance = Math.random() * 30 + 20;
        spark.style.left = `${x + Math.cos(angle * Math.PI / 180) * distance}px`;
        spark.style.top = `${y + Math.sin(angle * Math.PI / 180) * distance}px`;

        document.body.appendChild(spark);

        // Remove the spark element after animation completes
        spark.addEventListener('animationend', () => spark.remove());
    }
}

// Update progress
function updateProgress() {
    const totalQuestions = 12;
    const progress = usedMultipliers.size;
    progressBar.style.width = `${(progress / totalQuestions) * 100}%`;
    progressText.textContent = `Progress: ${progress}/${totalQuestions}`;
}

// Provide feedback
function provideFeedback(isCorrect) {
    feedbackEmoji.style.opacity = 1;
    feedbackEmoji.textContent = isCorrect ? '✅' : '❌';
    feedbackEmoji.classList.toggle('correct-answer', isCorrect);
    feedbackEmoji.classList.toggle('wrong-answer', !isCorrect);
    setTimeout(() => {
        feedbackEmoji.style.opacity = 0;
    }, 1000);
}

// Toggle sound
function toggleSound() {
    soundEnabled = !soundEnabled;
    toggleSoundButton.textContent = soundEnabled ? '🔊' : '🔇';
}

toggleSoundButton.addEventListener('click', toggleSound);

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
    if (e.key === ' ') {
        if (startButton.style.display !== 'none') {
            startGame();
        } else {
            restartButton.click();
        }
    } else if (e.key === 'Escape') {
        restartButton.click();
    }
});

// Track the previous value of the table select
let previousTableValue = tableSelect.value;

const chooseTablesButton = document.getElementById('chooseTables');

// Show/hide modify tables button based on current selection
function updateChooseTablesButton() {
    chooseTablesButton.style.display = tableSelect.value === 'random' ? 'inline-block' : 'none';
}

// Initialize button visibility
updateChooseTablesButton();

// Modify tables button handler
chooseTablesButton.addEventListener('click', () => {
    initializeTablesGrid();
    modal.show();
});

// Table selection change handler
tableSelect.addEventListener('input', () => {
    const currentValue = tableSelect.value;

    if (currentValue === 'random' && (previousTableValue !== 'random' || selectedTables.size === 0)) {
        selectedTables.clear();
        initializeTablesGrid();
        modal.show();
    }

    previousTableValue = currentValue;

    loadBestScore();
    // End any ongoing game when table changes
    if (timerId) {
        clearInterval(timerId);
        timerId = null;
    }

    // change restart to start
    restartButton.style.display = 'none';
    startButton.style.display = 'inline-block';

    startButton.disabled = false;
    answerInput.disabled = true;
    answerInput.value = '';
    usedMultipliers.clear();
    currentMultiplier = null;
    questionDisplay.textContent = 'Press Start to begin!';
    timerDisplay.textContent = 'Time: 0s';

    resetImgDisplay();
    updateChooseTablesButton();
});

// Add click listener to show modal when random tables option is clicked
// tableSelect.addEventListener('click', (e) => {
//     if (e.target.value === 'random') {
//         initializeTablesGrid();
//         modal.show();
//     }
// });


// Initialize the tables grid in the modal
function initializeTablesGrid() {
    const tablesGrid = document.querySelector('.tables-grid');
    tablesGrid.innerHTML = '';

    for (let i = 1; i <= 12; i++) {
        const div = document.createElement('div');
        div.className = 'form-check';
        div.innerHTML = `
            <input class="form-check-input table-checkbox" type="checkbox" value="${i}" id="table${i}">
            <label class="form-check-label" for="table${i}">
                ${i} Times Table
            </label>
        `;
        tablesGrid.appendChild(div);
    }
}

// Handle select all checkbox
document.getElementById('selectAll').addEventListener('change', (e) => {
    const checkboxes = document.querySelectorAll('.table-checkbox');
    checkboxes.forEach(checkbox => checkbox.checked = e.target.checked);
});

// Save table selection
document.getElementById('saveTableSelection').addEventListener('click', () => {
    const checkboxes = document.querySelectorAll('.table-checkbox:checked');
    selectedTables = new Set([...checkboxes].map(cb => parseInt(cb.value)));

    if (selectedTables.size === 0) {
        alert('Please select at least one table!');
        return;
    }

    modal.hide();
    startButton.style.display = 'none';
    restartButton.style.display = 'inline-block';
    answerInput.disabled = false;
    answerInput.value = '';
    answerInput.focus();
    generateQuestion();
    startGame();
});

// Theme data
const themeElements = {
    chibi: [
        { emoji: '🐱', alt: 'Cute Cat' },
        { emoji: '🐰', alt: 'Cute Bunny' },
        { emoji: '🐼', alt: 'Cute Panda' },
        { emoji: '🐹', alt: 'Cute Hamster' },
        { emoji: '🐧', alt: 'Cute Penguin' }
    ],
    space: [
        { emoji: '🚀', alt: 'Rocket Ship' },
        { emoji: '👽', alt: 'Alien' },
        { emoji: '🌠', alt: 'Galaxy' },
        { emoji: '🌌', alt: 'Stars' },
        { emoji: '🛰️', alt: 'Satellite' }
    ],
    nature: [
        { emoji: '🌲', alt: 'Cute Wolf' },
        { emoji: '🌳', alt: 'Cute Puss' },
        { emoji: '🌴', alt: 'Cute Hamster' },
        { emoji: '🌵', alt: 'Cute Bunny' },
        { emoji: '🌱', alt: 'Cute Cat' }
    ]


};

// Current theme (can be changed)
let currentTheme = 'space';

// Function to set the current theme
function setTheme(theme) {
    document.body.classList.remove('chibi-theme', 'space-theme', 'nature-theme');
    document.body.classList.add(`${theme}-theme`);
    localStorage.setItem('theme', theme);
}

// Function to create and animate a random themed element
function showRandomThemedElement() {
    const footer = document.querySelector('.footer');
    const elements = themeElements[currentTheme];
    const element = elements[Math.floor(Math.random() * elements.length)];

    const themedElement = document.createElement('div');
    themedElement.textContent = element.emoji;
    themedElement.className = `themed-element ${currentTheme}-element`;
    themedElement.setAttribute('aria-label', element.alt);

    // Random position along the footer
    const randomX = Math.random() * (window.innerWidth - 100);
    themedElement.style.left = `${randomX}px`;

    footer.appendChild(themedElement);

    // Remove the element after animation ends
    themedElement.addEventListener('animationend', () => {
        themedElement.remove();
    });
}

// Start showing random themed elements
function startThemeAnimations() {
    // Show first element immediately
    showRandomThemedElement();

    // Show random elements periodically
    setInterval(() => {
        showRandomThemedElement();
    }, Math.random() * 5000 + 10000); // Random interval between 10-15 seconds
}

// Theme switching functionality
function switchTheme(theme) {
    themeStylesheet.href = theme === 'chibi' ? 'themes/chibi-theme.css' : `themes/${theme}-theme.css`;
    currentTheme = theme; // Update the current theme
    setTheme(theme);
    localStorage.setItem('selectedTheme', theme);
}

// Initialize theme from localStorage or default to chibi
const savedTheme = localStorage.getItem('selectedTheme') || 'space';
themeSelector.value = savedTheme;
switchTheme(savedTheme);

// Listen for theme changes
themeSelector.addEventListener('change', (e) => {
    switchTheme(e.target.value);
});

// Start the animations when the page loads
window.addEventListener('load', startThemeAnimations);

// Function to reset game state
function resetGame() {
    if (timerId) {
        clearInterval(timerId);
        timerId = null;
    }

    startTime = null;
    timeElapsed = 0;
    currentAnswer = null;
    currentMultiplier = null;
    correctCount = 0;
    wrongCount = 0;

    updateScoreDisplay();
    usedMultipliers.clear();

    // Reset UI elements
    startButton.style.display = 'inline-block';
    restartButton.style.display = 'none';
    answerInput.disabled = true;
    answerInput.value = '';
    questionDisplay.textContent = 'Press Start to begin!';
    timerDisplay.textContent = 'Time: 0s';

    resetImgDisplay();
    loadBestScore();
}

// Add event listeners for selects
tableSelect.addEventListener('input', () => {
    // if random mode, hide the progress bar. Otherwise, show it.
    if (tableSelect.value === 'random') {
        console.log("random");
        progressBar.style.display = 'none';
        progressText.style.display = 'none';
    } else {
        progressBar.style.display = 'block';
        progressText.style.display = 'block';
    }

});

modeSelector.addEventListener('input', () => {
    console.log("change mode selector");
    resetGame();

});

// Add restart button handler
restartButton.addEventListener('click', () => {
    clearInterval(timerId);
    startGame();
});

// Start button click handler
startButton.addEventListener('click', () => {
    clearInterval(timerId);
    startGame();
});
