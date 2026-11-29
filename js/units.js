// units.js - unit finder for the depth chart page
// Filter by side of the ball, search players, and hide/show position groups

let sideButtons = document.querySelectorAll('[data-side]');
let searchBox = document.getElementById('unit-search');
let statusText = document.getElementById('unit-status');
let emptyMessage = document.getElementById('unit-empty');
let sections = document.querySelectorAll('main > section[id]');

let currentSide = 'all';
let searchText = '';

// groups holds one object for every position group (QB, RB, WR ...)
let groups = [];

for (let i = 0; i < sections.length; i++) {
    let section = sections[i];
    let headings = section.querySelectorAll('h3');

    if (headings.length === 0) {
        // special teams has one list and no h3 headings
        groups.push({
            section: section,
            heading: null,
            list: section.querySelector('ul'),
            name: 'Special Teams',
            tag: '',
            hidden: false
        });
    } else {
        for (let j = 0; j < headings.length; j++) {
            let title = headings[j].textContent;
            // get the tag inside the brackets, e.g. "Cornerbacks (CB)" -> "cb"
            let tag = '';
            let start = title.indexOf('(');
            let end = title.indexOf(')');
            if (start !== -1 && end !== -1) {
                tag = title.substring(start + 1, end).toLowerCase();
            }
            groups.push({
                section: section,
                heading: headings[j],
                list: headings[j].nextElementSibling,
                name: title,
                tag: tag,
                hidden: false
            });
        }
    }
}

// add a player count and a Hide/Show button to each heading
for (let g = 0; g < groups.length; g++) {
    addControls(groups[g]);
}

function addControls(group) {
    if (group.heading === null) {
        return;
    }
    group.badge = document.createElement('span');
    group.badge.className = 'count-badge';

    group.button = document.createElement('button');
    group.button.type = 'button';
    group.button.className = 'secondary';
    group.button.textContent = 'Hide';
    group.button.setAttribute('aria-expanded', 'true');
    group.button.setAttribute('aria-label', 'Hide ' + group.name);

    group.heading.className = 'group-heading';
    group.heading.appendChild(group.badge);
    group.heading.appendChild(group.button);

    group.button.addEventListener('click', function () {
        setGroupHidden(group, !group.hidden);
        updatePage();
    });
}

function setGroupHidden(group, hide) {
    group.hidden = hide;
    if (group.button) {
        if (hide) {
            group.button.textContent = 'Show';
            group.button.setAttribute('aria-expanded', 'false');
            group.button.setAttribute('aria-label', 'Show ' + group.name);
        } else {
            group.button.textContent = 'Hide';
            group.button.setAttribute('aria-expanded', 'true');
            group.button.setAttribute('aria-label', 'Hide ' + group.name);
        }
    }
}

// Check whether the search text is a jersey number.
function isJerseyNumberSearch(text) {
    let numberText = text;
    if (numberText.charAt(0) === '#') {
        numberText = numberText.substring(1);
    }
    if (numberText.length === 0 || numberText.length > 2) {
        return false;
    }
    for (const character of numberText) {
        if (character < '0' || character > '9') {
            return false;
        }
    }
    return true;
}

// Check whether one list item matches the search.
function playerMatches(li, group) {
    if (searchText === '') {
        return true;
    }
    let text = li.textContent.toLowerCase();

    // a search like "9" or "#9" looks for that jersey number
    if (isJerseyNumberSearch(searchText)) {
        let numberText = searchText;
        if (numberText.charAt(0) === '#') {
            numberText = numberText.substring(1);
        }
        return text.indexOf('#' + numberText + ' ') !== -1;
    }
    // a search like "cb" matches the whole position group
    if (group.tag !== '' && group.tag.indexOf(searchText) === 0 && searchText.length <= 3) {
        return true;
    }
    return text.indexOf(searchText) !== -1;
}

// update everything on the page based on the side button and search
function updatePage() {
    let total = 0;

    for (let s = 0; s < sections.length; s++) {
        sections[s].hidden = true;   // hide the section, then show it if it has players
    }

    for (let i = 0; i < groups.length; i++) {
        let group = groups[i];
        let items = group.list.querySelectorAll('li');
        let count = 0;
        let sideOk = (currentSide === 'all' || currentSide === group.section.id);

        for (let j = 0; j < items.length; j++) {
            if (sideOk && playerMatches(items[j], group)) {
                items[j].hidden = false;
                count = count + 1;
                if (searchText !== '') {
                    items[j].classList.add('match');
                } else {
                    items[j].classList.remove('match');
                }
            } else {
                items[j].hidden = true;
            }
        }

        if (group.heading !== null) {
            if (count === 1) {
                group.badge.textContent = '1 player';
            } else {
                group.badge.textContent = count + ' players';
            }
            group.heading.hidden = (count === 0);
        }
        group.list.hidden = (count === 0 || group.hidden);

        if (count > 0) {
            group.section.hidden = false;
        }
        total = total + count;
    }

    if (total === 0) {
        statusText.textContent = '';
        emptyMessage.hidden = false;
    } else {
        if (total === 1) {
            statusText.textContent = 'Showing 1 player.';
        } else {
            statusText.textContent = 'Showing ' + total + ' players.';
        }
        emptyMessage.hidden = true;
    }
}

// choose which side of the ball to show
function chooseSide(side) {
    currentSide = side;
    for (let i = 0; i < sideButtons.length; i++) {
        if (sideButtons[i].getAttribute('data-side') === side) {
            sideButtons[i].setAttribute('aria-pressed', 'true');
        } else {
            sideButtons[i].setAttribute('aria-pressed', 'false');
        }
    }
    updatePage();
}

for (let b = 0; b < sideButtons.length; b++) {
    sideButtons[b].addEventListener('click', function (event) {
        chooseSide(event.target.getAttribute('data-side'));
    });
}

searchBox.addEventListener('input', function () {
    searchText = searchBox.value.trim().toLowerCase();
    updatePage();
});

function setAllGroups(hide) {
    for (let i = 0; i < groups.length; i++) {
        setGroupHidden(groups[i], hide);
    }
    updatePage();
}

document.getElementById('unit-collapse').addEventListener('click', function () {
    setAllGroups(true);
});
document.getElementById('unit-expand').addEventListener('click', function () {
    setAllGroups(false);
});
document.getElementById('unit-controls').addEventListener('submit', function (e) {
    e.preventDefault();
});

// support links like units.html#defense
let hash = location.hash.substring(1);
if (hash === 'offense' || hash === 'defense' || hash === 'special-teams') {
    chooseSide(hash);
} else {
    updatePage();
}
