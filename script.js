let monthIndex = 0;
let currentDate = null;
let events = localStorage.getItem('events') ? JSON.parse(localStorage.getItem('events')) : [];
let addingEvent = false;
let currentEvent = null;
let currentCity = null;

const calendar = document.getElementById('calendar');
const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const weekdays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']


function load() {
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

    document.getElementById('monthTitle').innerText = months[month] + ' ' + year;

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
// to do 
// change css
// noevent css
//
function loadDay(date) {
    for (let i = 0; i<document.getElementsByClassName('event').length; i++) {
        document.getElementById('eventsContainer').removeChild(document.getElementsByClassName('event')[i]);
    }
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

    const noWeatherMessage = document.getElementById('noWeather')
    if (noWeatherMessage) {
        document.getElementById('weatherContainer').removeChild(noWeatherMessage);
    }

    const search = document.getElementById('searchContainer')
    if (search) {
        document.getElementById('weatherContainer').removeChild(search);
    }


    let noWeather = document.createElement('div');
    noWeather.id = 'noWeather';

    if (date) {
        currentDate = date;

        const dateElement = events.find(e => e.date === currentDate);

        if (dateElement) {
            for (let i = 0; i<dateElement.daysEvents.length; i++) {
                let newEvent = document.createElement('div');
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
                newEvent.classList.add('event');

                let deleteButton = document.createElement('button');
                deleteButton.innerText = 'Delete';
                deleteButton.classList.add('delete');
                deleteButton.addEventListener('click',() => deleteEvent(newEvent));
                newEvent.appendChild(deleteButton);

                document.getElementById('eventsContainer').appendChild(newEvent);
            }
        }


        const today = new Date();
        const currDate = new Date(date);
        const difference = Math.floor((currDate-today)/(1000 * 60 * 60 * 24))+1;
        console.log(difference);

        if (difference<0) {
            noWeather.classList.add('empty');
            noWeather.innerText = 'No weather data for previous days!';
        } else if (difference>=16) {
            noWeather.classList.add('empty');
            noWeather.innerText = 'No reliable data beyond 16 days!';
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
            searchButton.addEventListener('click', processCity);

            searchContainer.appendChild(searchBar);
            searchContainer.appendChild(searchButton);

            weatherContainer.appendChild(searchContainer);

            noWeather.classList.add('empty');
            noWeather.innerText = 'Enter a city for the forecast!';
        }

    } else {
        let noEvents = document.createElement('div');
        noEvents.id = 'noEvents';
        noEvents.classList.add('empty');
        noEvents.innerText = 'Click on a day to see the events!';
        document.getElementById('eventsContainer').appendChild(noEvents);

        
        noWeather.classList.add('empty');
        noWeather.innerText = 'Click on a day to see the weather!';
    }
    document.getElementById('weatherContainer').appendChild(noWeather);
    load()
}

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

function addEvent() {
    if (!addingEvent && currentDate) {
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
        load();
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
            console.log(minutes);
            for (let i = 0; i<dateElement.daysEvents.length; i++) {
                let compareMinutes = 0;
                if (dateElement.daysEvents[i].time) {
                    compareMinutes += dateElement.daysEvents[i].time.split(':')[0]*60;
                    compareMinutes += parseInt(dateElement.daysEvents[i].time.split(':')[1]);
                }
                console.log(compareMinutes);
                if (minutes>=compareMinutes) {
                    index++;
                } else {
                    break;
                }
            }
            console.log(index);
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
    load();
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
    localStorage.setItem('events',JSON.stringify(events));
    load();
}

function processCity() {

}
function loadWeatherData(city) {
    const key = '0ab78e4b33e61ca82b028b4133ce80f8';
    const url = `api.openweathermap.org/data/2.5/forecast/daily?q=${city}&cnt=16&appid=${key}`;

    const response = fetch(url);

    if (!response.ok) {

    } 

    return response.json();
}

initialize();
load()