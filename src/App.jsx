import { useEffect, useState } from "react";
import { useTheme } from "./context/ThemeContext";
import useFavoritesStore from "./store/useFavoritesStore";
import { getWeatherEmoji } from "./utils/weatherCode";

export default function App() {
  const { darkMode, toggleTheme } = useTheme();
  const { favorites, addFavorite, removeFavorite } = useFavoritesStore();

  const [cityInput, setCityInput] = useState("");
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const geoBaseUrl = import.meta.env.VITE_GEO_URL;
  const weatherBaseUrl = import.meta.env.VITE_WEATHER_URL;

  async function fetchCityWeather(cityName) {
    const trimmedCity = cityName.trim();
    if (!trimmedCity) {
      setError("Please enter a city name.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const geoResponse = await fetch(
        `${geoBaseUrl}/search?name=${encodeURIComponent(trimmedCity)}&count=1`
      );
      if (!geoResponse.ok) {
        throw new Error("Failed to fetch location.");
      }

      const geoResult = await geoResponse.json();
      if (!geoResult.results || geoResult.results.length === 0) {
        setWeatherData(null);
        setError("City not found.");
        setLoading(false);
        return;
      }

      const place = geoResult.results[0];

      const weatherResponse = await fetch(
        `${weatherBaseUrl}/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
      );
      if (!weatherResponse.ok) {
        throw new Error("Failed to fetch weather.");
      }

      const weatherJson = await weatherResponse.json();
      const current = weatherJson.current;

      setWeatherData({
        name: place.name,
        country: place.country,
        temperature: current.temperature_2m,
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
        weatherCode: current.weather_code,
      });
    } catch (err) {
      setWeatherData(null);
      setError("Something went wrong while loading weather data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCityWeather("Alexandria");
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    fetchCityWeather(cityInput);
  }

  const cardBgClass = darkMode ? "bg-gray-900 text-white" : "bg-white text-black";
  const boxBgClass = darkMode ? "bg-gray-800 text-white" : "bg-gray-100 text-black";

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Weather App</h1>
        <button
          type="button"
          onClick={toggleTheme}
          className="px-4 py-2 rounded font-semibold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer w-fit"
        >
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>
      </div>

      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-col sm:flex-row gap-3 mb-6"
      >
        <input
          type="text"
          value={cityInput}
          onChange={(e) => setCityInput(e.target.value)}
          placeholder="Search city (e.g., Alexandria)..."
          className="flex-1 px-4 py-2 rounded border border-gray-400 bg-white text-black focus:outline-none"
        />
        <button
          type="submit"
          className="px-5 py-2 rounded font-semibold bg-green-600 text-white hover:bg-green-700 cursor-pointer"
        >
          Search
        </button>
      </form>

      {loading && (
        <div className={`p-6 rounded mb-6 text-center font-semibold ${cardBgClass}`}>
          Loading...
        </div>
      )}

      {!loading && error && (
        <div className="p-4 rounded mb-6 bg-red-600 text-white font-semibold">
          Error: {error}
        </div>
      )}

      {!loading && !error && weatherData && (
        <div className={`p-6 rounded mb-8 shadow ${cardBgClass}`}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div>
              <h2 className="text-2xl font-bold">
                {weatherData.name}, {weatherData.country}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => addFavorite(weatherData.name)}
              className="px-4 py-2 rounded font-semibold bg-yellow-500 text-black hover:bg-yellow-400 cursor-pointer w-fit"
            >
              ⭐ Add to Favorites
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-6">
            <div className="text-6xl">
              {getWeatherEmoji(weatherData.weatherCode)}
            </div>
            <div className="text-4xl font-bold">
              {weatherData.temperature} °C
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className={`p-4 rounded ${boxBgClass}`}>
              <p className="text-sm opacity-80">Humidity</p>
              <p className="text-xl font-bold">{weatherData.humidity} %</p>
            </div>
            <div className={`p-4 rounded ${boxBgClass}`}>
              <p className="text-sm opacity-80">Wind Speed</p>
              <p className="text-xl font-bold">{weatherData.windSpeed} km/h</p>
            </div>
          </div>
        </div>
      )}

      <div className={`p-6 rounded shadow ${cardBgClass}`}>
        <h3 className="text-xl font-bold mb-4">Favorite Cities</h3>

        {favorites.length === 0 ? (
          <p className="opacity-75">No favorite cities saved yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {favorites.map((city) => (
              <div
                key={city}
                className={`flex items-center justify-between px-4 py-3 rounded ${boxBgClass}`}
              >
                <button
                  type="button"
                  onClick={() => fetchCityWeather(city)}
                  className="font-semibold text-left flex-1 hover:underline cursor-pointer"
                >
                  {city}
                </button>
                <button
                  type="button"
                  onClick={() => removeFavorite(city)}
                  className="ml-3 px-2 py-1 rounded bg-red-600 text-white text-sm hover:bg-red-700 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}