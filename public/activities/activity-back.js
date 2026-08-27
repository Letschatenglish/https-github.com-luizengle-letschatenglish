(function () {
  "use strict";
  if (document.querySelector("[data-lce-previous-page]")) return;

  var button = document.createElement("button");
  var portuguese = (document.documentElement.lang || "").toLowerCase().startsWith("pt");
  button.type = "button";
  button.dataset.lcePreviousPage = "true";
  button.textContent = portuguese ? "← Página anterior" : "← Previous page";
  button.setAttribute("aria-label", portuguese ? "Voltar para a página anterior" : "Return to the previous page");
  Object.assign(button.style, {
    position: "fixed",
    left: "14px",
    bottom: "14px",
    zIndex: "9999",
    minHeight: "44px",
    padding: "9px 15px",
    border: "1px solid rgba(255,255,255,.55)",
    borderRadius: "999px",
    background: "#061f55",
    color: "#ffffff",
    font: "800 13px Inter, system-ui, sans-serif",
    boxShadow: "0 10px 28px rgba(6,31,85,.3)",
    cursor: "pointer"
  });
  button.addEventListener("mouseenter", function () { button.style.background = "#cf122b"; });
  button.addEventListener("mouseleave", function () { button.style.background = "#061f55"; });
  button.addEventListener("click", function () {
    if (document.referrer || window.history.length > 1) {
      window.history.back();
    } else {
      window.location.assign("/exercises");
    }
  });
  document.body.appendChild(button);

  if (!document.querySelector("[data-lce-voice-assistant]")) {
    var voiceButton = document.createElement("button");
    voiceButton.type = "button";
    voiceButton.dataset.lceVoiceAssistant = "true";
    voiceButton.textContent = portuguese ? "🎙️ Assistente de voz" : "🎙️ Voice assistant";
    voiceButton.setAttribute("aria-label", portuguese ? "Abrir o assistente de voz" : "Open the voice assistant");
    Object.assign(voiceButton.style, {
      position: "fixed",
      right: "14px",
      bottom: "14px",
      zIndex: "9999",
      minHeight: "44px",
      padding: "9px 15px",
      border: "2px solid #ffcb16",
      borderRadius: "999px",
      background: "#061f55",
      color: "#ffffff",
      font: "800 13px Inter, system-ui, sans-serif",
      boxShadow: "0 10px 28px rgba(6,31,85,.3)",
      cursor: "pointer"
    });
    voiceButton.addEventListener("mouseenter", function () { voiceButton.style.background = "#07883e"; });
    voiceButton.addEventListener("mouseleave", function () { voiceButton.style.background = "#061f55"; });
    voiceButton.addEventListener("click", function () {
      var popup = window.open("/voice-assistant?popup=1", "lceVoiceAssistant", "popup=yes,width=430,height=700,resizable=yes,scrollbars=yes");
      if (!popup) window.location.assign("/voice-assistant");
    });
    document.body.appendChild(voiceButton);
  }
}());
