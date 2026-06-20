# Will It Rain Tomorrow?

A simple web application that tells you whether it will rain tomorrow in any city. Built with Node.js, Express, Axios, and EJS using the OpenWeatherMap API.

## Technologies Used

- **Node.js** — JavaScript runtime for running the server
- **Express.js** — Web framework for handling routes and serving pages
- **Axios** — HTTP client for making API requests to OpenWeatherMap
- **EJS** — Templating engine for rendering dynamic HTML pages
- **OpenWeatherMap API** — Provides weather forecast data

## How to Run

### Prerequisites
- [Node.js](https://nodejs.org/) installed on your computer
- A free API key from [OpenWeatherMap](https://openweathermap.org/api)

### Steps

1. Clone this repository:
   ```bash
   git clone <your-repo-url>
   cd apimaking
   ```

2. Install dependencies:
   ```bash
   npm i
   ```

3. Open `index.js` and add your OpenWeatherMap API key on line 25.

4. Start the server:
   ```bash
   node index.js
   ```

5. Open your browser and go to: [http://localhost:3000](http://localhost:3000)

6. Type a city name and click "Search" to find out if it will rain tomorrow!

## Project Structure

```
apimaking/
├── public/
│   └── css/
│       └── style.css       # Stylesheet for the app
├── views/
│   └── index.ejs           # Main page template
├── index.js                # Server entry point
├── package.json            # Project dependencies
└── README.md               # This file
```