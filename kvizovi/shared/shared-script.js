let n1;
let n2;
let opSelector;
let ansOpt;
let answer;
let qNo = document.getElementById("Qno");
let score = document.getElementById("score");
let question = document.getElementById("question");
let buttons = document.querySelectorAll(".answer-card button");
let start = document.getElementById("start-btn");
let fScore = document.getElementById("final-score");
let correctAnswers = document.getElementById("correct-answers");
let startBox = document.getElementById("start-game");
let gameBox = document.getElementById("in-game");
let endBox = document.getElementById("end-game");
let progress = document.getElementById("progress");
let message = document.getElementById("message");
let resultDot1 = document.getElementById("result-dot-1");
let resultDot2 = document.getElementById("result-dot-2");
let audioSuccess = document.getElementById("audio-success");
let audioFail = document.getElementById("audio-fail");
let audioYay = document.getElementById("audio-yay");
let operator = ['+', '-', '*', '/'];

let t;
let correctAnswersCount = 0;
let answerPending = false;
let answerTimeout;

function resetAnswerFeedback() {
    clearTimeout(answerTimeout);
    QuizAnswerEffects.reset();
    buttons.forEach(button => {
        button.disabled = false;
        button.style.removeProperty("color");
        button.style.removeProperty("background-color");
    });
    answerPending = false;
}

function restart() {
    resetAnswerFeedback();
    score.innerHTML = "0";
    qNo.innerHTML = "0";
    nextQuestion();

    gameBox.style.display = "block"
    startBox.style.display = "none";
    endBox.style.display = "none";
    timer.style.display = "block";

    // reset correct answers counter
    correctAnswersCount = 0;
}

function whenFinished() {
    resetAnswerFeedback();
    console.log("Finished.")
    gameBox.style.display = "none"
    startBox.style.display = "none";
    endBox.style.display = "flex";
    lastmessage();
}

function getQNo() {
    qNo.innerHTML = parseInt(qNo.innerHTML) + 1;
    // console.log("Q no: " + qNo.innerHTML);
}

function getScore() {
    score.innerHTML = parseInt(score.innerHTML) + parseInt(progress.style.width);
    // console.log(score.innerHTML);
}

function playAnswerSound(audio) {
    if (!audio) return;
    audio.currentTime = 0;
    const playback = audio.play();
    if (playback) playback.catch(() => {});
}

function doWhenCorrect(i) {
    buttons[i].style.color = "#fff";
    buttons[i].style.backgroundColor = "green";
    playAnswerSound(audioSuccess);
    
    // increase correct answers count
    correctAnswersCount++;
    getScore();
    return QuizAnswerEffects.play(buttons, buttons[i]);
}

function doWhenIncorrect(i) {
    buttons[i].style.color = "#fff";
    buttons[i].style.backgroundColor = "#fb3640";

    playAnswerSound(audioFail);
    // console.log("wrong");
}

function outro(delay) {
    buttons.forEach(button => { button.disabled = true; });
    answerTimeout = setTimeout(() => {
        resetAnswerFeedback();
        nextQuestion();
    }, delay);
}

function timed() {
    clearInterval(t);
    
    t = setInterval(() => {
        progress.style.width = (parseFloat(progress.style.width) - 0.2) + "%";
        console.log("called");
        if (parseFloat(progress.style.width) == 0) {
            clearInterval(t);
            nextQuestion();
        }
    }, 100)
}

function timed_slow() {
    clearInterval(t);
    
    t = setInterval(() => {
        progress.style.width = (parseFloat(progress.style.width) - 0.05) + "%";
        console.log("called");
        if (parseFloat(progress.style.width) == 0) {
            clearInterval(t);
            nextQuestion();
        }
    }, 100)
}

buttons.forEach((button, i) => {
    button.addEventListener("click", () => {
        if (answerPending) return;
        answerPending = true;
        clearInterval(t);
        let delay = 500;
        if (button.innerText == answer) {
            delay = doWhenCorrect(i);
        } else {
            doWhenIncorrect(i);
        }
        outro(delay);
    });
});


function setCorrectAnswersDotColor(numberOfCorrectAnswers)
{
    if (numberOfCorrectAnswers > 8)
    {
        resultDot1.style="background-color:green";
    }
    else if (numberOfCorrectAnswers > 5)
    {
        resultDot1.style="background-color:yellow";
    }
    else
    {
        resultDot1.style="background-color:red";
    }
}

function setCorrectAnswersAndTimeDotColor(score)
{
    if (score >= 850)
    {
        resultDot2.style="background-color:green";
    }
    else if (score > 450)
    {
        resultDot2.style="background-color:yellow";
    }
    else
    {
        resultDot2.style="background-color:red";
    }
}

function lastmessage() {
    clearInterval(t);
    let trophyGifElement = "";
    if (correctAnswersCount == 10)
    {
        trophyGifElement = "<div><img class=\"result-image\" src=\"../shared/trophy.webp\" alt=\"image\"></div>";     
        if (audioYay != null)
        {    
            audioYay.load();
            audioYay.play();
        }
    }

    correctAnswers.innerHTML = correctAnswersCount + "/10";

    if (correctAnswersCount > 8) {
        let emoji = "&#128525";
        message.innerHTML = "ОДЛИЧЕН РЕЗУЛТАТ! БРАВО!" + trophyGifElement;
    } else if (correctAnswersCount > 6) {
        let emoji = "&#128531";
        message.innerHTML = "СКОРО ОДЛИЧНО, ДА ПОВЕЖБАМЕ УШТЕ МАЛЦЕ !!" + emoji;
    } else if (correctAnswersCount > 4) {
        let emoji = "&#128549";
        message.innerHTML = "МОЖЕШ И ПОДОБРО, САМО  ТРЕБА ПОВЕЌЕ ВЕЖБАЊЕ" + emoji;
    } else {
        let emoji = "&#128577";
        message.innerHTML = "СО ПОВЕЌЕ РЕШАВАЊЕ ДО ПОДОБРИ РЕЗУЛТАТИ НАРЕДНИОТ ПАТ" + emoji;
    }

    setCorrectAnswersDotColor(correctAnswersCount);
    setCorrectAnswersAndTimeDotColor(fScore.innerText);
}
