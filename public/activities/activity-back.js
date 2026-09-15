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
    voiceButton.innerHTML = '<span aria-hidden="true" style="font-size:19px">🎙️</span><span class="lce-buddy-label">LCE Buddy</span>';
    voiceButton.setAttribute("aria-label", portuguese ? "Abrir LCE Buddy" : "Open LCE Buddy");
    Object.assign(voiceButton.style, {
      position: "fixed",
      right: "18px",
      bottom: "18px",
      zIndex: "9999",
      minHeight: "50px",
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      padding: "10px 17px",
      border: "2px solid #ffcb16",
      borderRadius: "999px",
      background: "#061f55",
      color: "#ffffff",
      font: "850 13px Inter, system-ui, sans-serif",
      boxShadow: "0 14px 35px rgba(6,31,85,.32)",
      cursor: "pointer",
      transition: "transform .2s ease, background .2s ease"
    });
    voiceButton.addEventListener("mouseenter", function () {
      voiceButton.style.background = "#07883e";
      voiceButton.style.transform = "translateY(-2px)";
    });
    voiceButton.addEventListener("mouseleave", function () {
      voiceButton.style.background = "#061f55";
      voiceButton.style.transform = "";
    });

    if (!document.getElementById("lce-buddy-launcher-style")) {
      var buddyStyle = document.createElement("style");
      buddyStyle.id = "lce-buddy-launcher-style";
      buddyStyle.textContent = '@media (max-width:500px){button[data-lce-voice-assistant]{right:10px!important;bottom:10px!important;min-height:44px!important;padding:8px 12px!important}button[data-lce-voice-assistant] .lce-buddy-label{display:none}}';
      document.head.appendChild(buddyStyle);
    }
    voiceButton.addEventListener("click", function () {
      var popup = window.open("/voice-assistant?popup=1", "lceVoiceAssistant", "popup=yes,width=430,height=700,resizable=yes,scrollbars=yes");
      if (!popup) window.location.assign("/voice-assistant");
    });
    document.body.appendChild(voiceButton);
  }
}());
