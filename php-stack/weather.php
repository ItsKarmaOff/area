<?php
require_once 'config.php';
requireAuth();

$city = $_GET['city'] ?? '';
$weatherData = null;
$error = '';

function getWeatherData($city) {
    $coordinates = [
        'Nice' => ['lat' => 43.700000, 'lon' => 7.250000],
        'New York' => ['lat' => 40.712784, 'lon' => -74.005941]
    ];

    if (!array_key_exists($city, $coordinates)) {
        return null;
    }

    $lat = $coordinates[$city]['lat'];
    $lon = $coordinates[$city]['lon'];

    $url = "https://api.open-meteo.com/v1/forecast?latitude={$lat}&longitude={$lon}&hourly=temperature_2m,precipitation_probability&timezone=auto";

    $context = stream_context_create([
        'http' => [
            'timeout' => 10,
            'user_agent' => 'PHP Weather App'
        ]
    ]);

    $response = @file_get_contents($url, false, $context);

    if ($response === false) {
        return null;
    }

    return json_decode($response, true);
}

if (!empty($city)) {
    $weatherData = getWeatherData($city);
    if (!$weatherData) {
        $error = 'Unable to retrieve weather data for this city.';
    }
}
?>

<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Weather - Weather App</title>
        <link rel="stylesheet" href="style.css">
    </head>
    <body>
        <div class="container">
            <div class="user-bar">
                <span>Welcome, <strong><?php echo htmlspecialchars($_SESSION['username']); ?></strong></span>
                <div>
                    <a href="index.php" class="back-btn">← Home</a>
                    <a href="logout.php" class="logout-btn">Logout</a>
                </div>
            </div>

            <p>WEATHER</p>

            <form method="GET" class="weather-form">
                <select name="city" id="city" required>
                    <option value="">Choose your city</option>
                    <option value="Nice" <?php echo ($city === 'Nice') ? 'selected' : ''; ?>>Nice</option>
                    <option value="New York" <?php echo ($city === 'New York') ? 'selected' : ''; ?>>New York</option>
                </select>
                <button type="submit">Check Weather</button>
            </form>

            <?php if (!empty($error)): ?>
                <div class="error-message">
                    <?php echo htmlspecialchars($error); ?>
                </div>
            <?php endif; ?>

            <?php if ($weatherData && $city): ?>
                <h1>Weather in <?php echo htmlspecialchars($city); ?></h1>
                <p><?php echo date('Y-m-d H:i:s'); ?></p>

                <table>
                    <thead>
                        <tr>
                            <th>Date/Time</th>
                            <th>Temperature (°C)</th>
                            <th>Precipitation (%)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php
                        $times = $weatherData['hourly']['time'] ?? [];
                        $temperatures = $weatherData['hourly']['temperature_2m'] ?? [];
                        $precipitations = $weatherData['hourly']['precipitation_probability'] ?? [];

                        for ($i = 0; $i < min(24, count($times)); $i++):
                            $time = $times[$i] ?? '';
                            $temp = $temperatures[$i] ?? 'N/A';
                            $precip = $precipitations[$i] ?? 'N/A';

                            $formatted_time = '';
                            if ($time) {
                                $datetime = new DateTime($time);
                                $formatted_time = $datetime->format('d/m H:i');
                            }
                        ?>
                        <tr>
                            <td><?php echo htmlspecialchars($formatted_time); ?></td>
                            <td><?php echo is_numeric($temp) ? round($temp, 1) : $temp; ?></td>
                            <td><?php echo is_numeric($precip) ? $precip . '%' : $precip; ?></td>
                        </tr>
                        <?php endfor; ?>
                    </tbody>
                </table>
            <?php endif; ?>
        </div>
    </body>
</html>