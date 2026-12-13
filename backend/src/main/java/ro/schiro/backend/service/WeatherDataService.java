
package ro.schiro.backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import ro.schiro.backend.entity.WeatherData;
import ro.schiro.backend.repository.WeatherDataRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class WeatherDataService {

    private final WeatherDataRepository weatherDataRepository;

    public WeatherDataService(WeatherDataRepository weatherDataRepository) {
        this.weatherDataRepository = weatherDataRepository;
    }

    public List<WeatherData> getAllWeatherData() {
        return weatherDataRepository.findAll();
    }

    public WeatherData getWeatherDataById(Long id) {
        return weatherDataRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Weather data not found with id: " + id
                ));
    }

    public WeatherData createWeatherData(WeatherData weatherData) {
        if (weatherData.getRecordedAt() == null) {
            weatherData.setRecordedAt(LocalDateTime.now());
        }

        return weatherDataRepository.save(weatherData);
    }

    public WeatherData updateWeatherData(Long id, WeatherData updatedWeatherData) {
        WeatherData weatherData = getWeatherDataById(id);

        weatherData.setResortId(updatedWeatherData.getResortId());
        weatherData.setTemperature(updatedWeatherData.getTemperature());
        weatherData.setSnowfall(updatedWeatherData.getSnowfall());
        weatherData.setWindSpeed(updatedWeatherData.getWindSpeed());

        if (updatedWeatherData.getRecordedAt() != null) {
            weatherData.setRecordedAt(updatedWeatherData.getRecordedAt());
        }

        return weatherDataRepository.save(weatherData);
    }

    public void deleteWeatherData(Long id) {
        WeatherData weatherData = getWeatherDataById(id);
        weatherDataRepository.delete(weatherData);
    }
}
