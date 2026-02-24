import React, { useEffect, useState, useRef } from 'react'
import './Weather.css'
import clear_icon from '../assets/clear.png'
import cloud_icon from '../assets/cloud.png'
import drizzle_icon from '../assets/drizzle.png'
import rain_icon from '../assets/rain.png'
import snow_icon from '../assets/snow.png'


const Weather = () => {

    const inputRef = useRef()

    const [weatherData, setWeatherData] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [unit, setUnit] = useState("C")
    const [recentCities, setRecentCities] = useState([])

    const allIcons = {
        "01d": clear_icon, "01n": clear_icon,
        "02d": cloud_icon, "02n": cloud_icon,
        "03d": drizzle_icon, "03n": drizzle_icon,
        "04d": drizzle_icon, "04n": drizzle_icon,
        "09d": rain_icon, "09n": rain_icon,
        "10d": rain_icon, "10n": rain_icon,
        "13d": snow_icon, "13n": snow_icon,
    }


    const displayTemp = (tempC) => {
        if (unit === "F") return Math.floor((tempC * 9) / 5 + 32)
        return Math.floor(tempC)
    }

    const search = async (city) => {
        if (city === "") {
            setError("Please enter a city name")
            return
        }

        setLoading(true)
        setError("")
        setWeatherData(null)

        try {

            const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${import.meta.env.VITE_APP_ID}`
            const response = await fetch(url)
            const data = await response.json()


            if (data.cod !== 200) {
                setError("City not found. Please try again.")
                setLoading(false)
                return
            }

            const icon = allIcons[data.weather[0].icon] || clear_icon

            setWeatherData({
                humidity: data.main.humidity,
                windSpeed: data.wind.speed,
                temperature: Math.floor(data.main.temp),
                condition: data.weather[0].description,
                location: data.name,
                icon: icon,
            })


            setRecentCities(prev => {
                const filtered = prev.filter(c => c.toLowerCase() !== data.name.toLowerCase())
                return [data.name, ...filtered].slice(0, 5)
            })

        } catch (err) {
            setError("Something went wrong. Please try again.")
            console.error("Error fetching weather data:", err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        search("Mumbai")
    }, [])

    return (
        <div className='weather'>

            <div className='search-bar'>
                <input ref={inputRef} type='text' placeholder='Search' />
                <i
                    className="fa-solid fa-magnifying-glass"
                    onClick={() => search(inputRef.current.value)}
                ></i>
            </div>


            {recentCities.length > 0 && (
                <div className='recent-cities'>
                    {recentCities.map((city, i) => (
                        <span
                            key={i}
                            className='recent-city-tag'
                            onClick={() => {
                                inputRef.current.value = city
                                search(city)
                            }}
                        >
                            {city}
                        </span>
                    ))}
                </div>
            )}


            {loading && <p className='loading-msg'>Fetching weather...</p>}


            {error && <p className='error-msg'>{error}</p>}

            {weatherData && !loading && (
                <>
                    <img src={weatherData.icon} alt='' className='weather-icon' />
                    <p className='temperature'>
                        {displayTemp(weatherData.temperature)}°{unit}
                    </p>
                    <p className='location'>{weatherData.location}</p>


                    <p className='condition'>{weatherData.condition}</p>


                    <button
                        className='unit-toggle'
                        onClick={() => setUnit(prev => prev === "C" ? "F" : "C")}
                    >
                        Switch to °{unit === "C" ? "F" : "C"}
                    </button>

                    <div className="weather-data">
                        <div className="col">
                            <i className="material-icons">water_drop</i>
                            <div>
                                <p>{weatherData.humidity}%</p>
                                <span>Humidity</span>
                            </div>
                        </div>
                        <div className="col">
                            <i className="fa-solid fa-wind"></i>
                            <div>
                                <p>{weatherData.windSpeed} km/h</p>
                                <span>Wind Speed</span>
                            </div>
                        </div>
                    </div>
                </>
            )}

        </div>
    )
}

export default Weather