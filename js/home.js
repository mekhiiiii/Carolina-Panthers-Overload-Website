// home.js - homepage: fan poll and sign-up form (both are simulated)

// =====================================================
// FAN POLL
// =====================================================
let players = [
    'Bryce Young (QB)',
    'Tetairoa McMillan (WR)',
    'Jaycee Horn (CB)',
    'Jaelan Phillips (OLB)',
    'Trevor Etienne (RB)'
];

let pollForm = document.getElementById('poll-form');
let pollOptions = document.getElementById('poll-options');
let pollMessage = document.getElementById('poll-message');
let pollResults = document.getElementById('poll-results');
let pollReset = document.getElementById('poll-reset');

// votes is an array of numbers, one per player (same order as players)
let votes = [0, 0, 0, 0, 0];
let hasVoted = false;

// Check that saved poll data has the right shape and values.
function isValidPollData(data) {
    if (data === null || Array.isArray(data.votes) === false) {
        return false;
    }
    if (data.votes.length !== players.length || typeof data.hasVoted !== 'boolean') {
        return false;
    }
    for (const vote of data.votes) {
        if (typeof vote !== 'number' || Number.isNaN(vote) || vote < 0 || vote % 1 !== 0) {
            return false;
        }
    }
    return true;
}

// load saved poll from the browser (if there is one)
try {
    let saved = localStorage.getItem('cpo-poll');
    if (saved !== null) {
        let data = JSON.parse(saved);
        if (isValidPollData(data)) {
            votes = data.votes;
            hasVoted = data.hasVoted;
        }
    }
} catch (error) {
    console.warn('Unable to load the saved fan poll.', error);
}

function savePoll() {
    let data = { votes: votes, hasVoted: hasVoted };
    try {
        localStorage.setItem('cpo-poll', JSON.stringify(data));
    } catch (error) {
        console.warn('Unable to save the fan poll.', error);
    }
}

// create the radio buttons
function showOptions() {
    pollOptions.textContent = '';
    for (let i = 0; i < players.length; i++) {
        let div = document.createElement('div');
        div.className = 'poll-option';

        let radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'poll';
        radio.id = 'poll-opt-' + i;
        radio.value = i;
        radio.disabled = hasVoted;

        let label = document.createElement('label');
        label.htmlFor = 'poll-opt-' + i;
        label.textContent = players[i];

        div.appendChild(radio);
        div.appendChild(label);
        pollOptions.appendChild(div);
    }
}

// show the vote counts as bars
function showResults() {
    let total = 0;
    for (let i = 0; i < votes.length; i++) {
        total = total + votes[i];
    }

    pollResults.textContent = '';
    if (total === 0) {
        pollResults.textContent = 'No votes yet. Be the first to vote!';
        return;
    }

    let title = document.createElement('p');
    title.className = 'status';
    if (total === 1) {
        title.textContent = 'Results (1 vote)';
    } else {
        title.textContent = 'Results (' + total + ' votes)';
    }
    pollResults.appendChild(title);

    for (let j = 0; j < players.length; j++) {
        let percent = Math.round((votes[j] / total) * 100);

        let row = document.createElement('div');
        row.className = 'bar-row';

        let text = document.createElement('div');
        text.textContent = players[j] + ': ' + votes[j] + ' (' + percent + '%)';

        let track = document.createElement('div');
        track.className = 'bar-track';

        let fill = document.createElement('div');
        fill.className = 'bar-fill';
        fill.style.width = percent + '%';

        track.appendChild(fill);
        row.appendChild(text);
        row.appendChild(track);
        pollResults.appendChild(row);
    }
}

function submitVote(event) {
    event.preventDefault();   // stop the page from reloading
    pollMessage.className = 'error';

    if (hasVoted === true) {
        pollMessage.textContent = 'You already voted. Use "Reset poll" to vote again.';
        return;
    }

    let chosen = pollForm.querySelector('input[name="poll"]:checked');
    if (chosen === null) {
        pollMessage.textContent = 'Please choose a player before voting.';
        return;
    }

    let index = Number(chosen.value);
    votes[index] = votes[index] + 1;
    hasVoted = true;
    savePoll();

    pollMessage.className = 'success';
    pollMessage.textContent = 'Thanks! Your vote for ' + players[index] + ' was counted.';
    showOptions();
    showResults();
}

function resetPoll() {
    votes = [0, 0, 0, 0, 0];
    hasVoted = false;
    savePoll();
    pollMessage.className = 'success';
    pollMessage.textContent = 'Poll reset.';
    showOptions();
    showResults();
}

showOptions();
showResults();
pollForm.addEventListener('submit', submitVote);
pollReset.addEventListener('click', resetPoll);

// =====================================================
// SIGN-UP FORM
// =====================================================
let signupForm = document.getElementById('signup-form');
let nameInput = document.getElementById('signup-name');
let emailInput = document.getElementById('signup-email');
let unitSelect = document.getElementById('signup-unit');
let signupMessage = document.getElementById('signup-message');

// These are the letters and punctuation allowed in names.
const nameLetters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ' +
    'àáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ' +
    'ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞ' +
    'āăąćĉċčďđēĕėęěĝğġģĥħĩīįıĳĵķĺļľłńņňōŏőœŕŗřśŝşšţťŧũūŭůűųŵŷźżž' +
    'ĀĂĄĆĈĊČĎĐĒĔĖĘĚĜĞĠĢĤĦĨĪĮİĲĴĶĹĻĽŁŃŅŇŌŎŐŒŔŖŘŚŜŞŠŢŤŦŨŪŬŮŰŲŴŶŸŹŻŽ';
const namePunctuation = " '.-";

// shows or clears an error under a field. Returns true if there is no error.
function setError(input, message) {
    let errorText = document.getElementById(input.id + '-error');
    errorText.textContent = message;
    if (message === '') {
        input.removeAttribute('aria-invalid');
        return true;
    }
    input.setAttribute('aria-invalid', 'true');
    return false;
}

// Check the name length and each character.
function isValidName(value) {
    if (value.length < 2 || value.length > 40) {
        return false;
    }
    if (nameLetters.indexOf(value.charAt(0)) === -1) {
        return false;
    }
    for (const character of value) {
        if (nameLetters.indexOf(character) === -1 &&
            namePunctuation.indexOf(character) === -1) {
            return false;
        }
    }
    return true;
}

// Check a basic email shape without a regular expression.
function isValidEmail(value) {
    const atPosition = value.indexOf('@');
    const dotPosition = value.lastIndexOf('.');

    if (atPosition <= 0 || dotPosition <= atPosition + 1) {
        return false;
    }
    if (value.indexOf('@', atPosition + 1) !== -1) {
        return false;
    }
    for (const character of value) {
        if (character.trim() === '') {
            return false;
        }
    }
    const ending = value.substring(dotPosition + 1);
    if (ending.length < 2) {
        return false;
    }
    for (const character of ending) {
        if ((character < 'A' || character > 'Z') &&
            (character < 'a' || character > 'z')) {
            return false;
        }
    }
    return true;
}

function checkName() {
    let value = nameInput.value.trim();
    if (value === '') {
        return setError(nameInput, 'Please enter your name.');
    }
    if (isValidName(value) === false) {
        return setError(nameInput, 'Use 2-40 Latin letters (common accents, spaces, apostrophes, and hyphens are ok).');
    }
    return setError(nameInput, '');
}

function checkEmail() {
    let value = emailInput.value.trim();
    if (value === '') {
        return setError(emailInput, 'Please enter your email address.');
    }
    if (isValidEmail(value) === false) {
        return setError(emailInput, 'Enter an email like fan@example.com.');
    }
    return setError(emailInput, '');
}

function checkUnit() {
    if (unitSelect.value === '') {
        return setError(unitSelect, 'Please choose a favorite unit.');
    }
    return setError(unitSelect, '');
}

function submitSignup(event) {
    event.preventDefault();

    // run all three checks so every error shows at once
    let nameOk = checkName();
    let emailOk = checkEmail();
    let unitOk = checkUnit();

    if (nameOk === false || emailOk === false || unitOk === false) {
        signupMessage.className = 'status error';
        signupMessage.textContent = 'Please fix the highlighted fields and try again.';
        return;
    }

    let firstName = nameInput.value.trim().split(' ')[0];
    signupMessage.className = 'status success';
    signupMessage.textContent = 'Thanks, ' + firstName + '! (Simulated) You would now get ' +
        unitSelect.value + ' updates at ' + emailInput.value.trim() + '.';
    signupForm.reset();
}

signupForm.addEventListener('submit', submitSignup);
nameInput.addEventListener('blur', checkName);
emailInput.addEventListener('blur', checkEmail);
unitSelect.addEventListener('change', checkUnit);
