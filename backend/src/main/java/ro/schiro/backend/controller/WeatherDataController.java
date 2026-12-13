
package ro.schiro.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import ro.schiro.backend.entity.WeatherData;
import ro.schiro.backend.service.WeatherDataService;

import java.util.List;

@RestController
@RequestMapping("/api/weather")
public class WeatherDataController {

    private final WeatherDataService weatherDataService;

    public WeatherDataController(WeatherDataService weatherDataService) {
        this.weatherDataService = weatherDataService;
    }

    @GetMapping
    public List<WeatherData> getAllWeatherData() {
        return weatherDataService.getAllWeatherData();
    }

    @GetMapping("/{id}")
    public WeatherData getWeatherDataById(@PathVariable Long id) {
        return weatherDataService.getWeatherDataById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WeatherData createWeatherData(@RequestBody WeatherData weatherData) {
        return weatherDataService.createWeatherData(weatherData);
    }

    @PutMapping("/{id}")
    public WeatherData updateWeatherData(
            @PathVariable Long id,
            @RequestBody WeatherData weatherData) {
        return weatherDataService.updateWeatherData(id, weatherData);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteWeatherData(@PathVariable Long id) {
        weatherDataService.deleteWeatherData(id);
    }
}
