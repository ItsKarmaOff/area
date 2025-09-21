from flask import Flask, render_template, make_response, request
import openmeteo_requests
import requests_cache
from retry_requests import retry
from functools import wraps
import pandas as pd

# Setup the Open-Meteo API client with cache and retry on error
cache_session = requests_cache.CachedSession('.cache', expire_after = 3600)
retry_session = retry(cache_session, retries = 5, backoff_factor = 0.2)
openmeteo = openmeteo_requests.Client(session = retry_session)


app = Flask(__name__)

def weather_api(city):
    url = "https://api.open-meteo.com/v1/forecast"
    params = {"hourly": ["temperature_2m", "precipitation_probability"]}
    if city == "Nice":
        params["latitude"] = 43.700000
        params["longitude"] = 7.250000
    if city == "New York":
        params["latitude"] = 40.712784
        params["longitude"] = -74.005941
    return openmeteo.weather_api(url, params=params)



# wrapper to check if user logged in
def auth_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth = request.authorization
        if auth and auth.username == "admin" and auth.password == "admin":
            return f(*args, **kwargs)
        return make_response("<h1>Access denied!<h1>", 401, {'WWW-Authenticate': 'Basic realm="Login required!"'})
    return decorated

@app.route("/weather", methods=["GET"])
@auth_required
def weather():
    city = request.args.get("city")
    weather = None
    hourly_data = None
    if city:
        weather = weather_api(city)
        response = weather[0]
        hourly = response.Hourly()
        hourly_temp = hourly.Variables(0).ValuesAsNumpy()
        hourly_data = {"date": pd.date_range(
                start=pd.to_datetime(hourly.Time(), unit="s", utc=True),
                end=pd.to_datetime(hourly.TimeEnd(), unit="s", utc=True),
                freq=pd.Timedelta(seconds=hourly.Interval()),
                inclusive="left"
            ),
            "temperature_2m": hourly_temp,
            "precipitation_probability": hourly.Variables(1).ValuesAsNumpy()
        }

    return render_template("weather.html", city=city, weather=weather, hourly_data=hourly_data)


@app.route("/", methods=["GET"])
@auth_required
def homepage():
    return render_template("homepage.html")
