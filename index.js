// Import and configure dotenv. This reads the .env file and loads its
// values into process.env, so we can access secrets like API keys without
// hardcoding them in our source code. Must be called before using any env vars.
require("dotenv").config();

// Import the Express framework, which lets us create a web server easily.
// Without Express, setting up routes and handling requests would require
// much more manual code using Node's built-in 'http' module.
const express = require("express");

// Import Axios, an HTTP client library that lets our server make requests
// to external APIs (in this case, OpenWeatherMap). We use Axios instead of
// the built-in 'fetch' because it automatically parses JSON responses and
// has cleaner error handling.
const axios = require("axios");

// Create an instance of an Express application. This 'app' object is what
// we use to define routes (URLs) and configure the server.
const app = express();

// Define the port number our server will listen on. Port 3000 is a common
// choice for local development. When you visit http://localhost:3000 in
// your browser, the request goes to this port.
const port = 3000;

// YOUR OPENWEATHERMAP API KEY
// Instead of hardcoding the key, we read it from the .env file via process.env.
// This keeps the key private — the .env file is listed in .gitignore so it
// never gets pushed to GitHub where others could see and misuse it.
const API_KEY = process.env.API_KEY;

// Tell Express to use EJS as the "view engine". A view engine takes template
// files (with dynamic placeholders) and converts them into actual HTML that
// gets sent to the browser. By setting this, Express will automatically look
// for .ejs files in the 'views/' folder when we call res.render().
app.set("view engine", "ejs");

// Tell Express to serve "static files" from the 'public' folder. Static files
// are things like CSS stylesheets, images, and client-side JavaScript that
// don't change — they're sent to the browser exactly as they are.
// This means a file at public/css/style.css can be accessed at /css/style.css.
app.use(express.static("public"));

// Tell Express to parse URL-encoded form data. When a user submits an HTML
// form (like typing a city name and clicking "Search"), the browser sends
// the data encoded in the URL format (e.g., city=London). This middleware
// parses that data and makes it available on req.body (e.g., req.body.city).
// 'extended: true' allows for richer data structures (nested objects).
app.use(express.urlencoded({ extended: true }));

// ==================== ROUTES ====================

// GET route for the home page ("/").
// When a user visits http://localhost:3000/ in their browser, this function
// runs. It simply renders (displays) the 'index.ejs' template with no
// weather data yet — just the search form.
app.get("/", (req, res) => {
  // res.render() tells Express: "Find the file views/index.ejs, process it,
  // and send the resulting HTML to the browser."
  // We pass an object with 'weather: null' so the template knows there's
  // no weather data to display yet (the user hasn't searched).
  // We also pass 'error: null' since there's no error to show.
  res.render("index", { weather: null, error: null });
});

// POST route for the home page ("/").
// When the user fills in the city name form and clicks "Search", the browser
// sends a POST request to "/". This function handles that request.
// We use 'async' because we need to 'await' the API call (it takes time
// to get a response from OpenWeatherMap, and we don't want to block the server).
app.post("/", async (req, res) => {
  // Extract the city name from the form data that the user submitted.
  // req.body contains the parsed form data (thanks to urlencoded middleware).
  // 'city' matches the 'name' attribute of the input field in our HTML form.
  const city = req.body.city;

  // Construct the URL for the OpenWeatherMap 5-day forecast API.
  // - 'q=${city}' tells the API which city we want the forecast for.
  // - 'appid=${API_KEY}' provides our API key for authentication.
  // - 'units=metric' means temperatures come back in Celsius (not Kelvin).
  // - 'cnt=8' limits the response to 8 forecast entries.
  //   The API returns forecasts in 3-hour intervals, so 8 entries = 24 hours
  //   (one full day of tomorrow's forecast).
  const apiURL = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&cnt=8`;

  try {
    // Use Axios to send a GET request to the OpenWeatherMap API.
    // 'await' pauses this function until the API responds (without blocking
    // the rest of the server). The response object contains the data we need.
    const response = await axios.get(apiURL);

    // The API returns a JSON object. Axios automatically parses it and puts
    // it in response.data. The forecast data is in response.data.list, which
    // is an array of forecast entries (each entry = a 3-hour time window).
    const forecastList = response.data.list;

    // Check if any of the forecast entries include rain.
    // .some() loops through the array and returns true if ANY entry matches.
    // Each entry has a 'weather' array with condition info. The 'main' field
    // tells us the general weather category (e.g., "Rain", "Clear", "Clouds").
    // We check for "Rain" or "Drizzle" to cover light rain too.
    const willRain = forecastList.some((entry) => {
      const mainWeather = entry.weather[0].main;
      return mainWeather === "Rain" || mainWeather === "Drizzle";
    });

    // Get the general temperature and description from the first forecast entry
    // to show the user some extra useful info.
    const temp = forecastList[0].main.temp;
    const description = forecastList[0].weather[0].description;

    // Render the index.ejs template again, but this time pass the weather data
    // so the template can display the results to the user.
    res.render("index", {
      weather: {
        city: response.data.city.name,     // The city name (cleaned up by API)
        willRain: willRain,                 // true or false — will it rain?
        temp: Math.round(temp),            // Temperature rounded to whole number
        description: description,           // e.g., "light rain", "clear sky"
      },
      error: null, // No error occurred
    });
  } catch (error) {
    // If something goes wrong (e.g., the city name is misspelled, the API is
    // down, or the API key is invalid), we catch the error here instead of
    // crashing the server.

    // Log the full error to the terminal so you (the developer) can debug it.
    console.log("Error fetching weather data:", error.message);

    // Render the page with an error message for the user.
    // We check if the API returned a 404 (city not found) to give a helpful message.
    let userMessage = "Something went wrong. Please try again.";
    if (error.response && error.response.status === 404) {
      userMessage = `City "${city}" not found. Please check the spelling and try again.`;
    }

    res.render("index", { weather: null, error: userMessage });
  }
});

// Start the server and have it listen on the specified port.
// This is what actually "turns on" the server. Once this runs, the server
// will keep running and wait for incoming requests until you stop it (Ctrl+C).
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});