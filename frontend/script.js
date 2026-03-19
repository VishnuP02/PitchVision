const API_URL = "http://127.0.0.1:8000/predict";

const predictBtn = document.getElementById("predictBtn");
const pitchResult = document.getElementById("pitchResult");
const zoneResult = document.getElementById("zoneResult");
const pitchConfidence = document.getElementById("pitchConfidence");
const zoneConfidence = document.getElementById("zoneConfidence");

function clearStrikeZone() {
  document.querySelectorAll(".zone-cell").forEach((cell) => {
    cell.classList.remove("active");
  });
}

function highlightZone(zoneName) {
  clearStrikeZone();
  const target = document.querySelector(`[data-zone="${zoneName}"]`);
  if (target) {
    target.classList.add("active");
  }
}

predictBtn.addEventListener("click", async () => {
  const balls = document.getElementById("balls").value;
  const strikes = document.getElementById("strikes").value;
  const outs = document.getElementById("outs").value;
  const inning = document.getElementById("inning").value;
  const stand = document.getElementById("stand").value;
  const throws = document.getElementById("throws").value;

  const query = `?balls=${balls}&strikes=${strikes}&outs=${outs}&inning=${inning}&stand=${stand}&throws=${throws}`;

  try {
    const response = await fetch(API_URL + query);
    const data = await response.json();

    pitchResult.textContent = data.pitch_prediction || "N/A";
    zoneResult.textContent = data.zone_prediction || "N/A";

    pitchConfidence.textContent = `Confidence: ${data.pitch_confidence ?? "N/A"}%`;
    zoneConfidence.textContent = `Confidence: ${data.zone_confidence ?? "N/A"}%`;

    if (data.zone_prediction) {
      highlightZone(data.zone_prediction);
    }

    if (data.pitch_probabilities) {
      const labels = Object.keys(data.pitch_probabilities);
      const values = Object.values(data.pitch_probabilities);

      const trace = {
        x: labels,
        y: values,
        type: "bar"
      };

      const layout = {
        title: "Pitch Type Prediction Probabilities",
        paper_bgcolor: "#132c46",
        plot_bgcolor: "#132c46",
        font: { color: "white" },
        xaxis: { title: "Pitch Type" },
        yaxis: { title: "Probability (%)" }
      };

      Plotly.newPlot("pitchProbChart", [trace], layout, { responsive: true });
    }
  } catch (error) {
    console.error("Prediction error: - script.js:69", error);
    pitchResult.textContent = "Error";
    zoneResult.textContent = "Error";
    pitchConfidence.textContent = "Confidence: Error";
    zoneConfidence.textContent = "Confidence: Error";
    clearStrikeZone();
    Plotly.purge("pitchProbChart");
  }
});