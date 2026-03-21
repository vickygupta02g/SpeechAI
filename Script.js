window.onload = () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "auto"; // Let browser auto-detect the spoken language

  const micButton = document.getElementById("micButton");
  const textBox = document.getElementById("text");
  const downloadBtn = document.getElementById("downloadBtn");
  // Keep cloud credentials server-side only.
  const backendTranslateEndpoint = "/api/translate";

  let isRecording = false;

  micButton.onclick = () => {
    if (!isRecording) {
      recognition.start();
      micButton.src = "photos/stopp.png";
      isRecording = true;
    } else {
      recognition.stop();
      micButton.src = "photos/mic.png";
      isRecording = false;
    }
  };

  recognition.onresult = async (event) => {
    const speechText = event.results[0][0].transcript;
    textBox.value = "Translating...";

    try {
      const response = await fetch(backendTranslateEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ text: speechText, to: "en" })
      });

      if (!response.ok) {
        throw new Error("Translation service unavailable");
      }

      const data = await response.json();
      const translatedText = data.translatedText || "";
      textBox.value = translatedText;

    } catch (err) {
      textBox.value = "Translation failed: " + err.message;
    }

    micButton.src = "photos/mic.png";
    isRecording = false;
  };

  recognition.onerror = (event) => {
    textBox.value = "Error: " + event.error;
    micButton.src = "photos/mic.png";
    isRecording = false;
  };

  downloadBtn.onclick = () => {
    const text = textBox.value;
    const blob = new Blob([text], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "transcript.txt";
    link.click();
    URL.revokeObjectURL(link.href);
  };
};
