function openFeatures() {
    const allElems = document.querySelectorAll('.elem');
    const fullElemPages = document.querySelectorAll('.fullElem');
    const backButtons = document.querySelectorAll('.fullElem .back');

    allElems.forEach(function (elem, index) {
        elem.addEventListener('click', function () {
            const page = fullElemPages[index];
            if (page) {
                page.style.display = 'block';
            }
        });
    });

    backButtons.forEach(function (back, index) {
        back.addEventListener('click', function () {
            const page = fullElemPages[index];
            if (page) {
                page.style.display = 'none';
            }
        });
    });
}

function todoList() {
    let currentTask = JSON.parse(localStorage.getItem('currentTask')) || [];
    const allTask = document.querySelector('.allTask');
    const form = document.querySelector('.addTask form');
    const taskInput = document.querySelector('.addTask form #task-input');
    const taskDetailsInput = document.querySelector('.addTask form textarea');
    const taskCheckbox = document.querySelector('.addTask form #check');

    function saveTasks() {
        localStorage.setItem('currentTask', JSON.stringify(currentTask));
    }

    function renderTask() {
        allTask.innerHTML = '';

        if (!currentTask.length) {
            allTask.innerHTML = '<p class="empty-state">No tasks yet. Add your first task for today.</p>';
            saveTasks();
            return;
        }

        currentTask.forEach(function (task, idx) {
            const taskCard = document.createElement('div');
            taskCard.className = 'task';

            const content = document.createElement('div');
            content.className = 'task-content';

            const title = document.createElement('h5');
            title.textContent = task.task;

            if (task.imp) {
                const tag = document.createElement('span');
                tag.textContent = 'imp';
                title.appendChild(tag);
            }

            const details = document.createElement('p');
            details.textContent = task.details || 'No extra details';

            const doneButton = document.createElement('button');
            doneButton.type = 'button';
            doneButton.textContent = 'Completed';
            doneButton.addEventListener('click', function () {
                currentTask.splice(idx, 1);
                renderTask();
            });

            content.append(title, details);
            taskCard.append(content, doneButton);
            allTask.appendChild(taskCard);
        });

        saveTasks();
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const taskName = taskInput.value.trim();
        if (!taskName) {
            taskInput.focus();
            return;
        }

        currentTask.push({
            task: taskName,
            details: taskDetailsInput.value.trim(),
            imp: taskCheckbox.checked
        });

        renderTask();
        form.reset();
    });

    renderTask();
}

function dailyPlanner() {
    const dayPlanner = document.querySelector('.day-planner');
    const dayPlanData = JSON.parse(localStorage.getItem('dayPlanData')) || {};
    const hours = Array.from({ length: 18 }, function (_, idx) {
        const start = 6 + idx;
        const end = 7 + idx;
        return `${String(start).padStart(2, '0')}:00 - ${String(end).padStart(2, '0')}:00`;
    });

    dayPlanner.innerHTML = '';

    hours.forEach(function (hour, idx) {
        const row = document.createElement('div');
        row.className = 'day-planner-time';

        const label = document.createElement('p');
        label.textContent = hour;

        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = 'Plan this hour';
        input.value = dayPlanData[idx] || '';
        input.addEventListener('input', function () {
            dayPlanData[idx] = input.value;
            localStorage.setItem('dayPlanData', JSON.stringify(dayPlanData));
        });

        row.append(label, input);
        dayPlanner.appendChild(row);
    });
}

function dailyGoals() {
    const form = document.querySelector('.daily-goals-form');
    const goalInput = document.querySelector('#goal-input');
    const targetInput = document.querySelector('#goal-target');
    const unitInput = document.querySelector('#goal-unit');
    const list = document.querySelector('.daily-goals-list');
    const resetButton = document.querySelector('.reset-goals');
    const todayKey = new Date().toISOString().slice(0, 10);
    const savedDate = localStorage.getItem('dailyGoalsDate');
    let goals = JSON.parse(localStorage.getItem('dailyGoals')) || [];

    if (savedDate !== todayKey) {
        goals = [];
        localStorage.setItem('dailyGoalsDate', todayKey);
        localStorage.setItem('dailyGoals', JSON.stringify(goals));
    }

    function saveGoals() {
        localStorage.setItem('dailyGoalsDate', todayKey);
        localStorage.setItem('dailyGoals', JSON.stringify(goals));
    }

    function renderGoals() {
        list.innerHTML = '';

        if (!goals.length) {
            list.innerHTML = '<p class="empty-state">Set 2 or 3 clear goals to guide your day.</p>';
            saveGoals();
            return;
        }

        goals.forEach(function (goal, idx) {
            const target = Math.max(Number(goal.target) || 1, 1);
            const progress = Math.min(Number(goal.progress) || 0, target);
            const percent = Math.round((progress / target) * 100);

            const item = document.createElement('article');
            item.className = `goal-item ${progress >= target ? 'complete' : ''}`;

            const top = document.createElement('div');
            top.className = 'goal-top';

            const titleGroup = document.createElement('div');
            const title = document.createElement('h3');
            title.textContent = goal.name;
            const meta = document.createElement('p');
            meta.textContent = `${progress}/${target} ${goal.unit || 'done'}`;
            titleGroup.append(title, meta);

            const removeButton = document.createElement('button');
            removeButton.type = 'button';
            removeButton.className = 'goal-remove';
            removeButton.textContent = 'Remove';
            removeButton.addEventListener('click', function () {
                goals.splice(idx, 1);
                renderGoals();
            });

            const progressBar = document.createElement('div');
            progressBar.className = 'goal-progress';
            const fill = document.createElement('span');
            fill.style.width = `${percent}%`;
            progressBar.appendChild(fill);

            const actions = document.createElement('div');
            actions.className = 'goal-actions';

            const minus = document.createElement('button');
            minus.type = 'button';
            minus.textContent = '-1';
            minus.disabled = progress <= 0;
            minus.addEventListener('click', function () {
                goal.progress = Math.max(0, progress - 1);
                renderGoals();
            });

            const plus = document.createElement('button');
            plus.type = 'button';
            plus.textContent = progress >= target ? 'Done' : '+1';
            plus.disabled = progress >= target;
            plus.addEventListener('click', function () {
                goal.progress = Math.min(target, progress + 1);
                renderGoals();
            });

            top.append(titleGroup, removeButton);
            actions.append(minus, plus);
            item.append(top, progressBar, actions);
            list.appendChild(item);
        });

        saveGoals();
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const name = goalInput.value.trim();
        const target = Number(targetInput.value);
        if (!name || !target || target < 1) {
            goalInput.focus();
            return;
        }

        goals.push({
            name,
            target,
            unit: unitInput.value.trim(),
            progress: 0
        });

        form.reset();
        targetInput.value = 1;
        renderGoals();
    });

    resetButton.addEventListener('click', function () {
        goals = [];
        renderGoals();
    });

    renderGoals();
}

function motivationalQuote() {
    const motivationQuote = document.querySelector('.motivation-2 h1');
    const motivationAuthor = document.querySelector('.motivation-3 h2');
    const fallbackQuote = {
        quote: 'Small steps every day turn intention into momentum.',
        author: 'Productivity Dashboard'
    };

    async function fetchQuote() {
        try {
            const response = await fetch('https://dummyjson.com/quotes/random');
            if (!response.ok) {
                throw new Error('Quote request failed');
            }
            const data = await response.json();
            motivationQuote.textContent = data.quote;
            motivationAuthor.textContent = data.author;
        } catch (error) {
            motivationQuote.textContent = fallbackQuote.quote;
            motivationAuthor.textContent = fallbackQuote.author;
        }
    }

    fetchQuote();
}

function pomodoroTimer() {
    const timer = document.querySelector('.pomo-timer h1');
    const startBtn = document.querySelector('.pomo-timer .start-timer');
    const pauseBtn = document.querySelector('.pomo-timer .pause-timer');
    const resetBtn = document.querySelector('.pomo-timer .reset-timer');
    const session = document.querySelector('.pomodoro-fullpage .session');
    let isWorkSession = true;
    let timerInterval = null;
    let totalSeconds = 25 * 60;

    function updateTimer() {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        timer.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    function switchSession() {
        isWorkSession = !isWorkSession;
        totalSeconds = isWorkSession ? 25 * 60 : 5 * 60;
        session.textContent = isWorkSession ? 'Work Session' : 'Take a Break';
        session.style.backgroundColor = isWorkSession ? 'var(--green)' : 'var(--blue)';
        updateTimer();
    }

    function startTimer() {
        clearInterval(timerInterval);
        timerInterval = setInterval(function () {
            if (totalSeconds > 0) {
                totalSeconds--;
                updateTimer();
            } else {
                clearInterval(timerInterval);
                switchSession();
            }
        }, 1000);
    }

    function pauseTimer() {
        clearInterval(timerInterval);
    }

    function resetTimer() {
        clearInterval(timerInterval);
        isWorkSession = true;
        totalSeconds = 25 * 60;
        session.textContent = 'Work Session';
        session.style.backgroundColor = 'var(--green)';
        updateTimer();
    }

    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);
    updateTimer();
}

function weatherFunctionality() {
    const apiKey = '476ec676863a4864972211806262201';
    const city = 'Pune';
    const header1Time = document.querySelector('.header1 h1');
    const header1Date = document.querySelector('.header1 h2');
    const header2Temp = document.querySelector('.header2 h2');
    const header2Condition = document.querySelector('.header2 h4');
    const precipitation = document.querySelector('.header2 .heatindex');
    const humidity = document.querySelector('.header2 .humidity');
    const wind = document.querySelector('.header2 .wind');

    async function weatherAPICall() {
        try {
            const response = await fetch(`https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${city}`);
            if (!response.ok) {
                throw new Error('Weather request failed');
            }
            const data = await response.json();

            header2Temp.textContent = `${Math.round(data.current.temp_c)}°C`;
            header2Condition.textContent = data.current.condition.text;
            precipitation.textContent = `Heat Index: ${Math.round(data.current.heatindex_c)}°C`;
            humidity.textContent = `Humidity: ${data.current.humidity}%`;
            wind.textContent = `Wind: ${Math.round(data.current.wind_kph)} km/hr`;
        } catch (error) {
            header2Temp.textContent = '28°C';
            header2Condition.textContent = 'Pune weather';
            precipitation.textContent = 'Heat Index: --';
            humidity.textContent = 'Humidity: --';
            wind.textContent = 'Wind: --';
        }
    }

    function timeDate() {
        const totalDaysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        const date = new Date();
        const dayOfWeek = totalDaysOfWeek[date.getDay()];
        const month = monthNames[date.getMonth()];
        let hours = date.getHours();
        const minutes = date.getMinutes();
        const seconds = date.getSeconds();
        const day = date.getDate();
        const year = date.getFullYear();
        const amPm = hours >= 12 ? 'PM' : 'AM';

        hours = hours % 12 || 12;
        header1Date.textContent = `${day} ${month}, ${year}`;
        header1Time.textContent = `${dayOfWeek}, ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} ${amPm}`;
    }

    weatherAPICall();
    timeDate();
    setInterval(timeDate, 1000);
}

function changeTheme() {
    const theme = document.querySelector('.theme');
    const rootElement = document.documentElement;
    const themes = [
        ['#F8F4E1', '#381c0a', '#FEBA17', '#74512D'],
        ['#F8F4E1', '#222831', '#948979', '#393E46'],
        ['#F1EFEC', '#030303', '#D4C9BE', '#123458']
    ];
    let currentTheme = Number(localStorage.getItem('themeIndex')) || 0;

    function applyTheme(index) {
        const selectedTheme = themes[index];
        rootElement.style.setProperty('--pri', selectedTheme[0]);
        rootElement.style.setProperty('--sec', selectedTheme[1]);
        rootElement.style.setProperty('--tri1', selectedTheme[2]);
        rootElement.style.setProperty('--tri2', selectedTheme[3]);
        localStorage.setItem('themeIndex', index);
    }

    applyTheme(currentTheme);

    theme.addEventListener('click', function () {
        currentTheme = (currentTheme + 1) % themes.length;
        applyTheme(currentTheme);
    });
}

openFeatures();
todoList();
dailyPlanner();
dailyGoals();
motivationalQuote();
pomodoroTimer();
weatherFunctionality();
changeTheme();
