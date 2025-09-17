<?php
require_once 'config.php';
requireAuth();
?>

<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Home - Weather App</title>
        <link rel="stylesheet" href="style.css">
    </head>
    <body>
        <div class="container">
            <div class="user-bar">
                <span>Welcome, <strong><?php echo htmlspecialchars($_SESSION['username']); ?></strong></span>
                <a href="logout.php" class="logout-btn">Logout</a>
            </div>

            <div class="homepage-header">
                <h1 class="homepage-title">Weather Dashboard</h1>
            </div>

            <div class="homepage-content">
                <div class="welcome-card">
                    <h2>Discover Weather Forecasts</h2>
                    <div class="features">
                        <div class="feature">
                            <span>🌡️</span>
                            <span>Real-time Temperature</span>
                        </div>
                        <div class="feature">
                            <span>🌧️</span>
                            <span>Precipitation Probability</span>
                        </div>
                        <div class="feature">
                            <span>⏰</span>
                            <span>Hourly Forecasts</span>
                        </div>
                    </div>

                    <a href="weather.php" class="cta-button">
                        <span>View Weather</span>
                        <span class="arrow">→</span>
                    </a>
                </div>

                <div class="info-cards">
                    <div class="info-card">
                        <h3>Available Cities</h3>
                        <ul>
                            <li>Nice, France</li>
                            <li>New York, USA</li>
                        </ul>
                    </div>

                    <div class="info-card">
                        <h3>Weather Data</h3>
                        <ul>
                            <li>Current Temperature</li>
                            <li>Precipitation Probability</li>
                            <li>Hourly Forecasts</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    </body>
</html>