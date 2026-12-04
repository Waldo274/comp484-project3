// Select HTML elements:
const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originText = document.querySelector("#origin-text p");
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");
const wpmDisplay = document.querySelector("#wpm");
const errorDisplay = document.querySelector("#errors");
const scoresDisplay = document.querySelector("#scores");

// Available typing passages:
const paragraphs = [
    "The library was packed with students studying for their finals.",
    "I went to the grocery store for eggs and came back with snacks.",
    "I set three alarms this morning and slept through all of them.",
    "My computer decided to update right before my assignment was due.",
    "Finding parking on campus takes longer than walking to class.",
    "Never gonna give you up, never gonna let you down."
];

// Initialize test variables:
let errors = 0;
let previousText = "";
let startTime = 0;
let interval;
let timerRunning = false;

// Select a random paragraph for the typing test:
function randomParagraph() {
    let randomIndex = Math.floor(Math.random() * paragraphs.length);
    originText.textContent = paragraphs[randomIndex];
}

// Add leading zero to numbers 9 or below:
function leadingZero(time) {
    if (time <= 9) {
        time = "0" + time;
    }
    return time;
}

// Run a standard minute/second/hundredths timer:
function runTimer() {
    let elapsed = Date.now() - startTime;

    let minutes = Math.floor(elapsed / 60000);
    let seconds = Math.floor(elapsed / 1000) % 60;
    let hundredths = Math.floor(elapsed / 10) % 100;

    theTimer.textContent =
        leadingZero(minutes) + ":" +
        leadingZero(seconds) + ":" +
        leadingZero(hundredths);

    updateWPM();
}

// Calculate and display the current words per minute:
function updateWPM() {
    let seconds = (Date.now() - startTime) / 1000;

    if (seconds > 0) {
        let characters = testArea.value.length;
        let wpm = (characters / 5) / (seconds / 60);

        wpmDisplay.textContent = Math.round(wpm);
    }
}
// Match the text entered with the provided text:
function spellCheck() {
    let textEntered = testArea.value;
    let original = originText.textContent;
    let matchingText = original.substring(0, textEntered.length);

    if (textEntered === original) {
        runTimer();
        clearInterval(interval);
        testWrapper.style.borderColor = "green";
        testArea.readOnly = true;
        saveScore();
    } else if (textEntered === matchingText) {
        testWrapper.style.borderColor = "blue";
    } else {
        testWrapper.style.borderColor = "red";
    }
}
// Count newly entered incorrect characters:
function countErrors() {
    let currentText = testArea.value;
    let original = originText.textContent;

    for (let i = 0; i < currentText.length; i++) {
        if (currentText[i] !== previousText[i] &&
            currentText[i] !== original[i]) {
            errors++;
        }
    }

    errorDisplay.textContent = errors;
    previousText = currentText;
}

// Start the timer:
function start() {
    if (!timerRunning && testArea.value.length > 0) {
        timerRunning = true;
        startTime = Date.now();
        interval = setInterval(runTimer, 10);
    }
}

// Reset everything:
function reset() {
    clearInterval(interval);

    startTime = 0;
    timerRunning = false;
    errors = 0;
    previousText = "";

    testArea.value = "";
    testArea.readOnly = false;
    theTimer.textContent = "00:00:00";
    testWrapper.style.borderColor = "";

    wpmDisplay.textContent = "0";
    errorDisplay.textContent = "0";

    randomParagraph();
}

// Display saved high scores:
function displayScores() {
    let scores = JSON.parse(localStorage.getItem("scores")) || [];

    scoresDisplay.innerHTML = "";

    for (let i = 0; i < scores.length; i++) {
        let item = document.createElement("li");

        item.textContent = scores[i].time + " - " +
            scores[i].wpm + " WPM";

        scoresDisplay.appendChild(item);
    }
}

// Save the three fastest scores:
function saveScore() {
    let scores = JSON.parse(localStorage.getItem("scores")) || [];

    let score = {
        elapsed: Date.now() - startTime,
        time: theTimer.textContent,
        wpm: Number(wpmDisplay.textContent)
    };

    scores.push(score);

    scores.sort(function(a, b) {
        return a.elapsed - b.elapsed;
    });

    scores = scores.slice(0, 3);

    localStorage.setItem("scores", JSON.stringify(scores));

    displayScores();
}
// Event listeners for keyboard input and reset button:
testArea.addEventListener("input", start);
testArea.addEventListener("input", countErrors);
testArea.addEventListener("input", spellCheck);
resetButton.addEventListener("click", reset);

// Initialize the typing test:
randomParagraph();
displayScores();