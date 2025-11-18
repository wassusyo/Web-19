// Ключ API OpenWeatherMap
const API_KEY = '8643e5fa4d67cb1ad3c160e1d6c66d90'; 
// Базовый URL для текущей погоды (используем метрические единицы и русский язык)
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather'; 
// URL для иконок погоды
const ICON_BASE_URL = 'https://openweathermap.org/img/wn/'; 

/**
 * Преобразует градусы ветра в текстовое направление (Н, СВ, Ю и т.д.)
 * @param {number} deg - Направление ветра в градусах.
 * @returns {string} - Текстовое направление.
 */
function degToCompass(deg) {
    const directions = ['С', 'ССВ', 'СВ', 'ВСВ', 'В', 'ВЮВ', 'ЮВ', 'ЮЮВ', 'Ю', 'ЮЮЗ', 'ЮЗ', 'ЗЮЗ', 'З', 'ЗСЗ', 'СЗ', 'ССЗ'];
    const index = Math.round(deg / (360 / directions.length)) % directions.length;
    return directions[index];
}

/**
 * Генерирует рекомендации на основе данных о погоде.
 * @param {object} data - Объект с данными о погоде.
 * @returns {string} - Строка с рекомендациями.
 */
function generateRecommendations(data) {
    let recs = [];
    const temp = data.main.temp;
    const humidity = data.main.humidity;
    const windSpeed = data.wind.speed;
    const weatherMain = data.weather[0].main;
    const weatherDescription = data.weather[0].description;

    // Рекомендации по температуре
    if (temp < 0) {
        recs.push("Очень холодно, рекомендуется теплая верхняя одежда (пуховик, шапка, перчатки).");
    } else if (temp < 10) {
        recs.push("Прохладно, не забудьте надеть куртку или свитер.");
    } else if (temp > 25) {
        recs.push("Жарко, отдайте предпочтение легкой одежде и не забывайте про питьевую воду.");
    } else {
        recs.push("Погода комфортная, подойдет легкая осенняя/весенняя одежда.");
    }

    // Рекомендации по осадкам
    if (weatherMain === 'Rain' || weatherMain === 'Drizzle') {
        recs.push(`Идут ${weatherDescription}, захватите зонт или дождевик.`);
    } else if (weatherMain === 'Snow') {
        recs.push(`Идет снег, наденьте водонепроницаемую обувь.`);
    } else if (weatherMain === 'Thunderstorm') {
        recs.push("Ожидается гроза! Рекомендуется оставаться в помещении.");
    } else if (weatherMain === 'Clear') {
        recs.push("Ясное небо! Отличный день для прогулок.");
    }

    // Рекомендации по ветру
    if (windSpeed > 10) {
        recs.push(`Ветер сильный (${windSpeed} м/с), будьте осторожны, не оставляйте легкие предметы без присмотра.`);
    } else if (windSpeed > 5) {
        recs.push(`Ветер умеренный, может быть немного прохладно.`);
    }

    // Рекомендации по влажности
    if (humidity > 80) {
        recs.push("Высокая влажность, это может усилить ощущение холода или жары.");
    }

    return recs.join(' ');
}


/**
 * Отображает полученные данные о погоде в виде таблицы и рекомендаций.
 * @param {object} data - Объект с данными о погоде от API.
 */
function displayWeather(data) {
    const outputDiv = document.getElementById('weather-output');
    outputDiv.innerHTML = ''; // Очистка предыдущих данных

    const city = data.name;
    const temp = `${data.main.temp.toFixed(1)} °C`; // Температура воздуха
    const humidity = `${data.main.humidity} %`; // Влажность
    const windSpeed = `${data.wind.speed.toFixed(1)} м/с`; // Скорость ветра
    const windDir = degToCompass(data.wind.deg); // Направление ветра
    const mainWeather = data.weather[0].description; // Осадки/основное описание
    const weatherIcon = data.weather[0].icon; // Иконка погоды
    const iconUrl = `${ICON_BASE_URL}${weatherIcon}@2x.png`; // URL иконки

    // Создание HTML для отображения
    const weatherHTML = `
        <div class="weather-container">
            <h2>Погода в городе ${city}</h2>
            <p>
                <img src="${iconUrl}" alt="${mainWeather}" class="icon"> 
                ${mainWeather.charAt(0).toUpperCase() + mainWeather.slice(1)}
            </p>
            <table class="weather-table">
                <tr>
                    <th>Параметр</th>
                    <th>Значение</th>
                </tr>
                <tr>
                    <td>Температура воздуха</td>
                    <td>${temp}</td>
                </tr>
                <tr>
                    <td>Влажность</td>
                    <td>${humidity}</td>
                </tr>
                <tr>
                    <td>Осадки/Состояние неба</td>
                    <td>${mainWeather}</td>
                </tr>
                <tr>
                    <td>Ветер (направление)</td>
                    <td>${windDir}</td>
                </tr>
                <tr>
                    <td>Ветер (скорость)</td>
                    <td>${windSpeed}</td>
                </tr>
            </table>
            <div class="recommendations">
                <strong>Рекомендации:</strong>
                <p>${generateRecommendations(data)}</p>
            </div>
        </div>
    `;

    outputDiv.innerHTML = weatherHTML;
}

/**
 * Основная функция для получения погоды по названию города.
 */
async function getWeather() {
    const cityInput = document.getElementById('city-input');
    const city = cityInput.value.trim();
    const outputDiv = document.getElementById('weather-output');

    if (!city) {
        outputDiv.innerHTML = '<p style="color: red;">Пожалуйста, введите название города.</p>';
        return;
    }

    const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=ru`;
    outputDiv.innerHTML = '<p>Загрузка данных...</p>';

    try {
        // Выполняем сетевой запрос с помощью fetch()
        const response = await fetch(url);

        // Проверяем статус HTTP-ответа
        if (!response.ok) { // если HTTP-статус не в диапазоне 200-299
            // HTTP-статусы 404 и 500 не являются ошибкой для fetch, но являются ошибкой в контексте API
            if (response.status === 404) {
                 outputDiv.innerHTML = `<p style="color: red;">Ошибка: Город "${city}" не найден.</p>`;
            } else {
                 outputDiv.innerHTML = `<p style="color: red;">Ошибка HTTP: ${response.status} (${city}).</p>`;
            }
            return;
        }

        // Декодируем тело ответа в формате JSON
        const weatherData = await response.json(); 

        // Отображаем данные и рекомендации
        displayWeather(weatherData);

    } catch (error) {
        // Ошибка сети или другие ошибки fetch
        console.error('Ошибка при получении данных о погоде:', error);
        outputDiv.innerHTML = '<p style="color: red;">Произошла ошибка при выполнении запроса. Проверьте соединение или название города.</p>';
    }
}