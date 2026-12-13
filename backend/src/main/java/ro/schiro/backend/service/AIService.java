
package ro.schiro.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import ro.schiro.backend.dto.DashboardSummaryDTO;
import ro.schiro.backend.dto.SlopeDetailsDTO;
import ro.schiro.backend.dto.LiftDetailsDTO;
import ro.schiro.backend.entity.Resort;
import ro.schiro.backend.entity.Price;

import java.text.Normalizer;
import java.util.List;
import java.util.Map;

@Service
public class AIService {

    private final ResortService resortService;
    private final DashboardService dashboardService;
    private final PriceService priceService;
    private final RestClient restClient;

    @Value("${ollama.model:qwen2.5:3b}")
    private String model;

    public AIService(
            ResortService resortService,
            DashboardService dashboardService,
            PriceService priceService,
            @Value("${ollama.url:http://localhost:11434}") String ollamaUrl) {

        this.resortService = resortService;
        this.dashboardService = dashboardService;
        this.priceService = priceService;

        this.restClient = RestClient.builder()
                .baseUrl(ollamaUrl)
                .build();
    }

    public String ask(String question) {

        // 1. Întrebări despre tarife
        String priceAnswer = answerPriceQuestion(question);

        if (priceAnswer != null) {
            return priceAnswer;
        }

        // 2. Întrebări despre stațiunile deschise
        String openResortsAnswer = answerOpenResortsQuestion(question);

        if (openResortsAnswer != null) {
            return openResortsAnswer;
        }

        // 3. Întrebări despre pârtii dintr-o stațiune
        String resortAnswer = answerResortSlopeQuestion(question);

        if (resortAnswer != null) {
            return resortAnswer;
        }

        // 4. Întrebări despre instalații dintr-o stațiune
        String liftAnswer = answerResortLiftQuestion(question);

        if (liftAnswer != null) {
            return liftAnswer;
        }

        // 5. Întrebări despre statisticile generale
        String dashboardAnswer = answerDashboardQuestion(question);

        if (dashboardAnswer != null) {
            return dashboardAnswer;
        }

        // 6. Întrebări conversaționale prin Ollama
        String context = buildContext();

        String prompt = """
                Ești asistentul virtual al platformei SCHIRO,
                o platformă dedicată stațiunilor de schi din România.

                REGULI OBLIGATORII:
                - Vorbește întotdeauna în limba română.
                - Folosește un limbaj natural, simplu și corect gramatical.
                - Răspunde clar, politicos și la obiect.
                - Înțelege întrebările chiar dacă nu au diacritice.
                - Înțelege greșelile mici de tastare și gramatică.
                - Încearcă să identifici intenția reală a utilizatorului.
                - Nu corecta utilizatorul și nu îi atrage atenția asupra greșelilor.
                - Nu folosi expresii fără sens.
                - Nu inventa informații despre stațiuni, pârtii sau tarife.
                - Folosește contextul SCHIRO pentru informațiile despre platformă.
                - Dacă nu găsești informația solicitată, spune clar acest lucru.
                - Nu repeta întrebarea utilizatorului.
                - Oferă răspunsuri scurte, ușor de înțeles.

                CONTEXT SCHIRO:
                %s

                ÎNTREBAREA UTILIZATORULUI:
                %s

                Răspunde natural, concis și corect în limba română.
                """.formatted(context, question);

        Map<?, ?> response = restClient.post()
                .uri("/api/generate")
                .body(Map.of(
                        "model", model,
                        "prompt", prompt,
                        "stream", false,
                        "options", Map.of(
                                "temperature", 0.2
                        )
                ))
                .retrieve()
                .body(Map.class);

        if (response == null || response.get("response") == null) {
            throw new IllegalStateException(
                    "AI nu a returnat un răspuns."
            );
        }

        return response.get("response").toString().trim();
    }

    // ==========================================
    // TARIFELE UNEI STAȚIUNI
    // ==========================================

    private String answerPriceQuestion(String question) {

        String q = normalize(question);

        boolean asksAboutPrices =
                q.contains("pret") ||
                        q.contains("tarif") ||
                        q.contains("skipass") ||
                        q.contains("bilet") ||
                        q.contains("costa");

        if (!asksAboutPrices) {
            return null;
        }

        Resort selectedResort = findResort(q);

        if (selectedResort == null) {
            return null;
        }

        List<Price> prices =
                priceService.getPricesByResortId(selectedResort.getId());

        if (prices.isEmpty()) {
            return "Nu există tarife înregistrate în SCHIRO pentru stațiunea "
                    + selectedResort.getName() + ".";
        }

        StringBuilder answer = new StringBuilder();

        answer.append("Tarifele înregistrate pentru stațiunea ")
                .append(selectedResort.getName())
                .append(" sunt:");

        for (Price price : prices) {

            String ticketName;

            if (price.getTicketType() == null) {
                ticketName = "Bilet";
            } else {
                ticketName = switch (price.getTicketType().toString()) {
                    case "DAY_PASS" -> "Skipass pentru o zi";
                    case "HALF_DAY" -> "Skipass pentru jumătate de zi";
                    case "MULTI_DAY" -> "Skipass pentru mai multe zile";
                    case "CHILD" -> "Bilet pentru copii";
                    default -> price.getTicketType().toString();
                };
            }

            answer.append("\n- ")
                    .append(ticketName)
                    .append(": ")
                    .append(price.getPrice() != null
                            ? price.getPrice().stripTrailingZeros().toPlainString()
                            : "Preț indisponibil")
                    .append(" lei");

            if (price.getValidDate() != null) {
                answer.append(" (valabil de la ")
                        .append(price.getValidDate())
                        .append(")");
            }
        }

        answer.append("\n\nInformațiile sunt preluate din baza de date SCHIRO.");

        return answer.toString();
    }

    // ==========================================
    // STAȚIUNI CU PÂRTII DESCHISE
    // ==========================================

    private String answerOpenResortsQuestion(String question) {

        String q = normalize(question);

        boolean asksAboutResorts =
                q.contains("statiuni") ||
                        q.contains("statiune");

        boolean asksAboutOpen =
                q.contains("deschis") ||
                        q.contains("functioneaza") ||
                        q.contains("schia") ||
                        q.contains("schi");

        if (!asksAboutResorts || !asksAboutOpen) {
            return null;
        }

        List<Resort> resorts = resortService.getAllResorts();

        StringBuilder answer = new StringBuilder();

        answer.append("Stațiunile cu cel puțin o pârtie deschisă sunt:");

        int openCount = 0;

        for (Resort resort : resorts) {

            List<SlopeDetailsDTO> slopes =
                    resortService.getSlopeDetailsByResortId(
                            resort.getId()
                    );

            boolean hasOpenSlope = slopes.stream()
                    .anyMatch(slope ->
                            slope.getStatus() != null &&
                                    slope.getStatus().toString()
                                            .equalsIgnoreCase("OPEN")
                    );

            if (hasOpenSlope) {
                answer.append("\n- ")
                        .append(resort.getName());

                openCount++;
            }
        }

        if (openCount == 0) {
            return "În acest moment nu există stațiuni cu pârtii marcate ca OPEN în datele disponibile SCHIRO.";
        }

        answer.append("\n\nTotal: ")
                .append(openCount)
                .append(" stațiuni.");

        DashboardSummaryDTO dashboard = dashboardService.getSummary();

        if (!dashboard.slopeDataCurrent()) {
            answer.append(
                    "\n\nAtenție: datele pârtiilor nu sunt actualizate recent."
            );
        }

        return answer.toString();
    }

    // ==========================================
    // PÂRTII DESCHISE ÎNTR-O STAȚIUNE
    // ==========================================

    private String answerResortSlopeQuestion(String question) {

        String q = normalize(question);

        if (!q.contains("partii") || !q.contains("deschis")) {
            return null;
        }

        Resort selectedResort = findResort(q);

        if (selectedResort == null) {
            return null;
        }

        List<SlopeDetailsDTO> slopes =
                resortService.getSlopeDetailsByResortId(
                        selectedResort.getId()
                );

        List<SlopeDetailsDTO> openSlopes = slopes.stream()
                .filter(slope ->
                        slope.getStatus() != null &&
                                slope.getStatus().toString()
                                        .equalsIgnoreCase("OPEN")
                )
                .toList();

        StringBuilder answer = new StringBuilder();

        answer.append("În stațiunea ")
                .append(selectedResort.getName())
                .append(" sunt ")
                .append(openSlopes.size())
                .append(" pârtii deschise.");

        if (!openSlopes.isEmpty()) {

            answer.append("\n\nPârtii deschise:");

            for (SlopeDetailsDTO slope : openSlopes) {

                answer.append("\n- ")
                        .append(slope.getName());

                if (slope.getLengthKm() != null) {
                    answer.append(" (")
                            .append(slope.getLengthKm())
                            .append(" km)");
                }
            }

        } else {

            answer.append(
                    "\nNu există pârtii cu starea OPEN în datele disponibile."
            );
        }

        DashboardSummaryDTO dashboard = dashboardService.getSummary();

        if (!dashboard.slopeDataCurrent()) {
            answer.append(
                    "\n\nAtenție: datele pârtiilor nu sunt actualizate recent."
            );
        }

        return answer.toString();
    }

    // ==========================================
    // INSTALAȚII ACTIVE ÎNTR-O STAȚIUNE
    // ==========================================

    private String answerResortLiftQuestion(String question) {

        String q = normalize(question);

        boolean asksAboutLifts =
                q.contains("instalatii") ||
                        q.contains("telescaun") ||
                        q.contains("teleschi") ||
                        q.contains("telegondola") ||
                        q.contains("telecabina");

        boolean asksAboutActive =
                q.contains("activ") ||
                        q.contains("deschis") ||
                        q.contains("functioneaza") ||
                        q.contains("pornit");

        if (!asksAboutLifts || !asksAboutActive) {
            return null;
        }

        Resort selectedResort = findResort(q);

        if (selectedResort == null) {
            return null;
        }

        List<LiftDetailsDTO> lifts =
                resortService.getLiftDetailsByResortId(
                        selectedResort.getId()
                );

        List<LiftDetailsDTO> activeLifts = lifts.stream()
                .filter(lift ->
                        lift.getStatus() != null &&
                                (
                                        lift.getStatus().toString()
                                                .equalsIgnoreCase("OPEN") ||
                                                lift.getStatus().toString()
                                                        .equalsIgnoreCase("ACTIVE")
                                )
                )
                .toList();

        StringBuilder answer = new StringBuilder();

        answer.append("În stațiunea ")
                .append(selectedResort.getName())
                .append(" sunt ")
                .append(activeLifts.size())
                .append(" instalații active din ")
                .append(lifts.size())
                .append(" instalații înregistrate.");

        if (!activeLifts.isEmpty()) {

            answer.append("\n\nInstalații active:");

            for (LiftDetailsDTO lift : activeLifts) {

                answer.append("\n- ")
                        .append(lift.getName());

                if (lift.getType() != null) {
                    answer.append(" (")
                            .append(lift.getType())
                            .append(")");
                }
            }

        } else {

            answer.append(
                    "\nNu există instalații cu starea OPEN sau ACTIVE în datele disponibile."
            );
        }

        DashboardSummaryDTO dashboard = dashboardService.getSummary();

        if (!dashboard.liftDataCurrent()) {
            answer.append(
                    "\n\nAtenție: datele instalațiilor nu sunt actualizate recent."
            );
        }

        return answer.toString();
    }

    // ==========================================
    // IDENTIFICAREA STAȚIUNII
    // ==========================================

    private Resort findResort(String normalizedQuestion) {

        List<Resort> resorts = resortService.getAllResorts();

        for (Resort resort : resorts) {

            String resortName = normalize(resort.getName());

            if (normalizedQuestion.contains(resortName)) {
                return resort;
            }
        }

        return null;
    }

    // ==========================================
    // STATISTICI GENERALE SCHIRO
    // ==========================================

    private String answerDashboardQuestion(String question) {

        String q = normalize(question);

        DashboardSummaryDTO dashboard = dashboardService.getSummary();

        String slopeFreshness = dashboard.slopeDataCurrent()
                ? ""
                : "\nAtenție: datele pârtiilor nu sunt actualizate recent.";

        if (q.contains("partii") && q.contains("deschis")) {

            return "În SCHIRO sunt "
                    + dashboard.openSlopes()
                    + " pârtii deschise din "
                    + dashboard.totalSlopes()
                    + " pârtii monitorizate."
                    + slopeFreshness;
        }

        if (q.contains("partii") &&
                (q.contains("inchis") || q.contains("indisponibil"))) {

            return "În SCHIRO sunt "
                    + dashboard.unavailableSlopes()
                    + " pârtii indisponibile."
                    + slopeFreshness;
        }

        if (q.contains("partii") && q.contains("necunoscut")) {

            return "În SCHIRO sunt "
                    + dashboard.unknownSlopes()
                    + " pârtii cu stare necunoscută."
                    + slopeFreshness;
        }

        if (q.contains("total") && q.contains("partii")) {

            return "SCHIRO monitorizează "
                    + dashboard.totalSlopes()
                    + " de pârtii."
                    + slopeFreshness;
        }

        if (q.contains("statiuni") && q.contains("monitoriz")) {

            return "SCHIRO are "
                    + dashboard.monitoredResorts()
                    + " stațiuni monitorizate din "
                    + dashboard.totalResorts()
                    + " stațiuni disponibile în platformă.";
        }

        if (q.contains("statiuni") && q.contains("total")) {

            return "SCHIRO conține "
                    + dashboard.totalResorts()
                    + " de stațiuni.";
        }

        if (q.contains("instalatii") && q.contains("activ")) {

            String liftFreshness = dashboard.liftDataCurrent()
                    ? ""
                    : "\nAtenție: datele instalațiilor nu sunt actualizate recent.";

            return "În SCHIRO sunt "
                    + dashboard.activeLifts()
                    + " instalații active."
                    + liftFreshness;
        }

        return null;
    }

    // ==========================================
    // NORMALIZARE TEXT
    // ==========================================

    private String normalize(String text) {

        return Normalizer.normalize(
                text.toLowerCase(),
                Normalizer.Form.NFD
        ).replaceAll("\\p{M}", "");
    }

    // ==========================================
    // CONTEXT PENTRU OLLAMA
    // ==========================================

    private String buildContext() {

        StringBuilder context = new StringBuilder();

        DashboardSummaryDTO dashboard = dashboardService.getSummary();

        context.append("=== STATISTICI GENERALE SCHIRO ===\n")
                .append("Total stațiuni: ")
                .append(dashboard.totalResorts())
                .append("\nStațiuni monitorizate: ")
                .append(dashboard.monitoredResorts())
                .append("\nTotal pârtii monitorizate: ")
                .append(dashboard.totalSlopes())
                .append("\nPârtii deschise: ")
                .append(dashboard.openSlopes())
                .append("\nPârtii indisponibile: ")
                .append(dashboard.unavailableSlopes())
                .append("\nPârtii cu stare necunoscută: ")
                .append(dashboard.unknownSlopes())
                .append("\nInstalații active: ")
                .append(dashboard.activeLifts())
                .append("\nUltima actualizare: ")
                .append(dashboard.lastUpdatedAt())
                .append("\nDatele pârtiilor sunt actuale: ")
                .append(dashboard.slopeDataCurrent())
                .append("\nDatele instalațiilor sunt actuale: ")
                .append(dashboard.liftDataCurrent());

        List<Resort> resorts = resortService.getAllResorts();

        context.append("\n\n=== DETALII STAȚIUNI ===");

        for (Resort resort : resorts) {

            List<SlopeDetailsDTO> slopes =
                    resortService.getSlopeDetailsByResortId(
                            resort.getId()
                    );

            List<LiftDetailsDTO> lifts =
                    resortService.getLiftDetailsByResortId(
                            resort.getId()
                    );

            if (slopes.isEmpty() && lifts.isEmpty()) {
                continue;
            }

            context.append("\n\nSTAȚIUNE: ")
                    .append(resort.getName())
                    .append("\nJudeț: ")
                    .append(resort.getCounty())
                    .append("\nDescriere: ")
                    .append(resort.getDescription());

            context.append("\nPÂRTII:");

            for (SlopeDetailsDTO slope : slopes) {

                context.append("\n- ")
                        .append(slope.getName())
                        .append(", dificultate: ")
                        .append(slope.getDifficulty())
                        .append(", lungime: ")
                        .append(slope.getLengthKm())
                        .append(" km, stare: ")
                        .append(slope.getStatus())
                        .append(", detalii: ")
                        .append(slope.getDescription());
            }

            context.append("\nINSTALAȚII:");

            for (LiftDetailsDTO lift : lifts) {

                context.append("\n- ")
                        .append(lift.getName())
                        .append(", tip: ")
                        .append(lift.getType())
                        .append(", stare: ")
                        .append(lift.getStatus());
            }
        }

        return context.toString();
    }
}
