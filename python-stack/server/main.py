from flask import Flask, render_template
import openmeteo_requests
import requests_cache
from retry_requests import retry

# Setup the Open-Meteo API client with cache and retry on error
cache_session = requests_cache.CachedSession('.cache', expire_after = 3600)
retry_session = retry(cache_session, retries = 5, backoff_factor = 0.2)
openmeteo = openmeteo_requests.Client(session = retry_session)


app = Flask(__name__)

def weather_api(city):
    url = "https://api.open-meteo.com/v1/forecast"
    params = {"hourly": "temperature_2m"}
    if (city == "Nice"):
        params["latitude"] = 0.00
        params["longitude"] = 0.00
    response = openmeteo.weather_api(url, params=params)


@app.route("/weather", methods=["GET"])
def weather():
    return render_template("weather.html")

@app.route("/", methods=["GET"])
def homepage():
    return render_template("homepage.html")


