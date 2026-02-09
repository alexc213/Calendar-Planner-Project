let monthIndex = 0;
let currentDate = null;
let events = localStorage.getItem('events') ? JSON.parse(localStorage.getItem('events')) : [];
let addingEvent = false;
let currentEvent = null;
let currentCity = null;

const calendar = document.getElementById('calendar');
const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const weekdays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']

function initialize() {
    loadDay(null);
    document.getElementById('next').addEventListener('click', () => {
        monthIndex++;
        if (addingEvent) {
            closeEvent();
        }
        currentDate = null;
        loadDay(currentDate);
    });

    document.getElementById('back').addEventListener('click', () => {
        monthIndex--;
        if (addingEvent) {
            closeEvent();
        }
        currentDate = null;
        loadDay(currentDate);
    });
    document.getElementById('newEvent').addEventListener('click', addEvent);
}

function loadCalendar() {
    if (currentDate) {
        document.getElementById('eventsTitle').innerText = `Events on ${currentDate}`;
    } else {
        document.getElementById('eventsTitle').innerText = 'Events';
    }
    
    const date = new Date();
    if (monthIndex !== 0) {
        date.setMonth(new Date().getMonth() + monthIndex);
    }

    const day = date.getDate();
    const month = date.getMonth();
    const year = date.getFullYear();

    const numDays = new Date(year, month + 1, 0).getDate();
    const emptyDays = new Date(year, month, 1).getDay();

    document.getElementById('monthTitle').innerText = `${months[month]} ${year}`;

    calendar.innerHTML = '';
    for (let i = 1; i <= emptyDays + numDays; i++) {
        const dayElement = document.createElement('div');
        dayElement.classList.add('day');

        const dateStr = `${month + 1}/${i - emptyDays}/${year}`;
        if (i > emptyDays) {
            dayElement.innerText = i - emptyDays;
            const dayEvent = events.find(e => e.date === dateStr);
            
            if (monthIndex === 0 && i-emptyDays === day) {
                dayElement.id = 'today';
            }
            if (dayEvent) {
                for (let i = 0; i<3; i++) {
                    if (dayEvent.daysEvents[i]) {
                        const previewDiv = document.createElement('div');
                        previewDiv.classList.add('eventPreview');
                        previewDiv.innerText = dayEvent.daysEvents[i].title;
                        dayElement.appendChild(previewDiv);
                    }
                }
                
            }

            dayElement.addEventListener('click', () => loadDay(dateStr));
        } else {
            dayElement.classList.add('empty');
        }

        calendar.appendChild(dayElement);
    }
}

function loadDay(date) {
    let allEvents = document.getElementsByClassName('event');

    while (allEvents[0]) {
        document.getElementById('eventsContainer').removeChild(allEvents[0]);
    }

    if (addingEvent) {
        closeEvent();
    }

    const noEventsMessage = document.getElementById('noEvents')
    if (noEventsMessage) {
        document.getElementById('eventsContainer').removeChild(noEventsMessage);
    }

    const search = document.getElementById('searchContainer')
    if (search) {
        document.getElementById('weatherContainer').removeChild(search);
    }

    let allWeather = document.getElementsByClassName('weatherBlock');
    while (allWeather[0]) {
        document.getElementById('weatherContainer').removeChild(allWeather[0]);
    }

    

    let message = '';

    if (date) {
        currentDate = date;

        const dateElement = events.find(e => e.date === currentDate);

        if (dateElement) {
            for (let i = 0; i<dateElement.daysEvents.length; i++) {
                let newEvent = document.createElement('div');
                newEvent.classList.add('event');
                if (dateElement.daysEvents[i].time) {
                    let separateTime = dateElement.daysEvents[i].time.split(':');
                    let hours = parseInt(separateTime[0],10);
                    let minutes = parseInt(separateTime[1],10);
                    let timePeriod = 'AM';
                    if (hours>12) {
                        hours -= 12;
                        timePeriod = 'PM';
                    }
                    newEvent.innerText = `${hours}:${minutes} ${timePeriod} - ${dateElement.daysEvents[i].title}`;
                } else {
                    newEvent.innerText = `${dateElement.daysEvents[i].title}`;
                }
                
                let deleteButton = document.createElement('button');
                deleteButton.innerText = 'Delete';
                deleteButton.classList.add('delete');
                deleteButton.addEventListener('click',() => deleteEvent(newEvent));
                newEvent.appendChild(deleteButton);

                document.getElementById('eventsContainer').appendChild(newEvent);
            }
        } else {
            displayEventsError('No events for today!');
        }


        const today = new Date();
        const currDate = new Date(date);
        const difference = Math.floor((currDate-today)/(1000 * 60 * 60 * 24))+1;

        if (difference<0) {
            message = 'No weather data for previous days!';
        } else if (difference>=6) {
            message = 'No data beyond 6 days!';
        } else {
            const searchContainer = document.createElement('div');
            searchContainer.id = 'searchContainer';

            const searchBar = document.createElement('input');
            searchBar.type = 'text';
            searchBar.id = 'citySearch';
            searchBar.placeholder = 'Enter City Name';

            const searchButton = document.createElement('button');
            searchButton.id = 'submit';
            searchButton.innerText = 'Submit';
            searchButton.addEventListener('click', () => processCity(difference));

            searchContainer.appendChild(searchBar);
            searchContainer.appendChild(searchButton);

            weatherContainer.appendChild(searchContainer);

            message = 'Enter a city for the forecast!';

            if (currentCity) {
                message = '';
                searchBar.value = currentCity;
                processCity(difference);
            } 
        }

    } else {
        displayEventsError('Click on a day to see the events!');

        message = 'Click on a day to see the weather!';
    }
    displayWeatherError(message);
    loadCalendar();
}

function addEvent() {
    if (!addingEvent && currentDate) {
        displayEventsError(null);

        const eventContainer = document.createElement('div');
        eventContainer.id = 'eventPrompt';

        const newEvent = document.createElement('h2');
        newEvent.innerText = 'New Event';

        const titleDiv = document.createElement('div');
        titleDiv.id = 'titleDiv'

        const eventTitle = document.createElement('input');
        eventTitle.type = 'text';
        eventTitle.id = 'eventTitleInput';
        eventTitle.placeholder = 'Event Title';

        titleDiv.appendChild(eventTitle);

        const timeDiv = document.createElement('div');

        const eventTime = document.createElement('input');
        eventTime.type = 'time';
        eventTime.id = 'eventTime';
        
        timeDiv.appendChild(eventTime);

        const buttonDiv = document.createElement('div');

        const eventSave = document.createElement('button');
        eventSave.id = 'save';
        eventSave.innerText = 'Save';
        eventSave.addEventListener('click', saveEvent);

        const eventCancel = document.createElement('button');
        eventCancel.id = 'cancel';
        eventCancel.innerText = 'Cancel';
        eventCancel.addEventListener('click', closeEvent);

        buttonDiv.appendChild(eventSave);
        buttonDiv.appendChild(eventCancel);

        eventContainer.appendChild(newEvent);
        eventContainer.appendChild(titleDiv);
        eventContainer.appendChild(timeDiv);
        eventContainer.appendChild(buttonDiv);

        document.getElementById('eventsContainer').appendChild(eventContainer);
        addingEvent = true;
        currentEvent = eventContainer;
        loadCalendar();
    }
}

function saveEvent() {
    let eventTitleInput = document.getElementById('eventTitleInput');
    let eventTime = document.getElementById('eventTime');
    if (eventTitleInput.value) {
        eventTitleInput.classList.remove('error');
        let errorMessage = document.getElementById('errorMessage')
        if (errorMessage) {
            document.getElementById('titleDiv').removeChild(errorMessage);
        }

        let dateElement = events.find(e => e.date === currentDate);
        
        let index = 0;
        if (dateElement) {
            let minutes = 0;
            if (eventTime.value) {
                minutes += eventTime.value.split(':')[0]*60;
                minutes += parseInt(eventTime.value.split(':')[1]);
            }
            for (let i = 0; i<dateElement.daysEvents.length; i++) {
                let compareMinutes = 0;
                if (dateElement.daysEvents[i].time) {
                    compareMinutes += dateElement.daysEvents[i].time.split(':')[0]*60;
                    compareMinutes += parseInt(dateElement.daysEvents[i].time.split(':')[1]);
                }
                if (minutes>=compareMinutes) {
                    index++;
                } else {
                    break;
                }
            }
            dateElement.daysEvents.splice(index,0,{
                time: eventTime.value,
                title: eventTitleInput.value,
            });

        } else {
            let tempArray = [];
            tempArray.push({
                time: eventTime.value,
                title: eventTitleInput.value,
            });
            events.push({
                date: currentDate,
                daysEvents: tempArray,
            });
        }
        localStorage.setItem('events',JSON.stringify(events));

        let newEvent = document.createElement('div');
        if (eventTime.value) {
            let separateTime = eventTime.value.split(':');
            let hours = parseInt(separateTime[0],10);
            let minutes = parseInt(separateTime[1],10);
            let timePeriod = 'AM';
            if (hours>12) {
                hours -= 12;
                timePeriod = 'PM';
            }
            newEvent.innerText = `${hours}:${minutes} ${timePeriod} - ${eventTitleInput.value}`;
        } else {
            newEvent.innerText = `${eventTitleInput.value}`;
        }
        
        let deleteButton = document.createElement('button');
        deleteButton.innerText = 'Delete';
        deleteButton.classList.add('delete');
        deleteButton.addEventListener('click',() => deleteEvent(newEvent));
        newEvent.appendChild(deleteButton);

        let eventElements = document.getElementsByClassName('event');
        newEvent.classList.add('event');
        if (dateElement) {
            eventElements[index-1].after(newEvent);
        } else {
            document.getElementById('eventsContainer').appendChild(newEvent);
        }
        
        closeEvent();

    } else {
        eventTitleInput.classList.add('error');
        if (!document.getElementById('errorMessage')) {
            let errorDiv = document.createElement('div');
            errorDiv.innerText = 'Event Title is required';
            errorDiv.id = 'errorMessage';
            document.getElementById('titleDiv').appendChild(errorDiv);
        }
    }
}

function closeEvent() {
    document.getElementById('eventsContainer').removeChild(currentEvent);
    currentEvent = null;
    addingEvent = false;
    if (document.getElementsByClassName('event').length === 0) {
        displayEventsError('No events for today!');
    }
    loadCalendar();
}

function deleteEvent(eventToDelete) {
    let allEvents = document.getElementsByClassName('event');
    let index = 0;
    for (let i = 0; i<allEvents.length; i++) {
        if (allEvents[i] === eventToDelete) {
            break;
        } else {
            index++;
        }
    }

    document.getElementById('eventsContainer').removeChild(eventToDelete);

    let dateElement = events.find(e => e.date === currentDate);
    dateElement.daysEvents.splice(index,1);

    if (dateElement.daysEvents.length === 0) {
        events = events.filter(e => e !== dateElement);
        displayEventsError('No events for today!');
    }
    localStorage.setItem('events',JSON.stringify(events));
    loadCalendar();
}

function displayEventsError(errorMessage) {
    const noEventsMessage = document.getElementById('noEvents')
    if (noEventsMessage) {
        document.getElementById('eventsContainer').removeChild(noEventsMessage);
    }
    if (errorMessage) {
        let noEvents = document.createElement('div');
        noEvents.id = 'noEvents';
        noEvents.classList.add('noData');
        noEvents.innerText = errorMessage;

        document.getElementById('eventsContainer').appendChild(noEvents);
    }
    
}

async function processCity(futureDays) {
    let citySearch = document.getElementById('citySearch');

    citySearch.classList.remove('error');
    if (citySearch.value) {
        try {
            const key = '0ab78e4b33e61ca82b028b4133ce80f8';
            const url = `https://api.openweathermap.org/data/2.5/forecast?q=${citySearch.value}&units=imperial&appid=${key}`;

            const data = await fetch(url);
            if (!data.ok) {
                throw new Error('Could not fetch weather data');
            }
            currentCity = citySearch.value;
            displayWeatherError(null);
            const jsonData = await data.json();
            const date = new Date();
            date.setDate(date.getDate() + futureDays);
            displayWeatherData(jsonData,`${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()})}`);
        } catch (error) {
            console.log(error);
            displayWeatherError(error);
        }
    } else {
        citySearch.classList.add('error');
        displayWeatherError('Enter a city');
    }
}

function displayWeatherData(data,date) {
    let allWeather = document.getElementsByClassName('weatherBlock');

    while (allWeather[0]) {
        document.getElementById('weatherContainer').removeChild(allWeather[0]);
    }
    for (let i = 0; i<data.list.length; i++) {
        let apiDate = new Date(data.list[i].dt * 1000);
        let apiStr = `${apiDate.getMonth() + 1}/${apiDate.getDate()}/${apiDate.getFullYear()})}`
        if (apiStr === date) {
            const weatherBlock = document.createElement('div');
            weatherBlock.classList.add('weatherBlock');

            const location = document.createElement('h3');
            location.innerText = `${data.city.name} ${apiDate.toLocaleDateString('en-US',{
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            })}:`;

            const temperature = document.createElement('p');
            temperature.innerText = `${Math.round(data.list[i].main.temp)} °F`;

            const description = document.createElement('p');
            description.innerText = data.list[i].weather[0].description;
            const precipitationProb = document.createElement('p');
            precipitationProb.innerText = `Precipitation Probability: ${data.list[i].pop*100}%`;

            const moreInfoDiv = document.createElement('div');
            const humidity = document.createElement('span');
            humidity.innerText = `Humidity: ${data.list[i].main.humidity}%`;
            const windSpeed = document.createElement('span');
            windSpeed.innerText = `Wind Speed: ${data.list[i].wind.speed}mph`;

            moreInfoDiv.appendChild(humidity);
            moreInfoDiv.appendChild(windSpeed);

            weatherBlock.appendChild(location);
            weatherBlock.appendChild(temperature);
            weatherBlock.appendChild(description);
            weatherBlock.appendChild(precipitationProb);
            weatherBlock.appendChild(moreInfoDiv);

            document.getElementById('weatherContainer').appendChild(weatherBlock);
        }
    }
    loadCalendar();
}

function displayWeatherError(errorMessage) {
    const noWeatherMessage = document.getElementById('noWeather')
    if (noWeatherMessage) {
        document.getElementById('weatherContainer').removeChild(noWeatherMessage);
    }
    if (errorMessage) {
        let noWeather = document.createElement('div');
        noWeather.id = 'noWeather';
        noWeather.classList.add('noData');
        noWeather.innerText = errorMessage;

        document.getElementById('weatherContainer').appendChild(noWeather);
    }
    
}



initialize();
loadCalendar()