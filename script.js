let model;

const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const detectBtn = document.getElementById("detectBtn");

const result = document.getElementById("result");
const plantName = document.getElementById("plantName");
const plantConfidence = document.getElementById("plantConfidence");
const loader = document.getElementById("loader");

// 🌿 Improved Disease Database
const diseaseDB = {
  leaf: {
    disease: "Leaf Spot",
    treatment: "Remove infected leaves & spray neem oil."
  },
  plant: {
    disease: "Healthy Plant",
    treatment: "Maintain watering & sunlight."
  },
  tree: {
    disease: "Fungal Infection",
    treatment: "Apply fungicide weekly."
  },
  flower: {
    disease: "Powdery Mildew",
    treatment: "Use baking soda spray."
  }
};

// 🔥 Smart keyword groups (MAJOR UPGRADE)
const keywords = {
  flower: ["flower", "daisy", "rose", "sunflower", "tulip", "lotus"],
  tree: ["tree", "oak", "palm", "pine", "banana", "coconut"],
  leaf: ["leaf"],
  plant: ["plant", "grass", "herb", "vegetable", "crop"]
};

// ✅ Load Model
async function loadModel() {
  model = await mobilenet.load();
  console.log("✅ Model Loaded");
}
loadModel();

// ✅ Image Upload (Improved)
imageInput.addEventListener("change", function () {
  const file = this.files[0];
  if (!file) return;

  const imageURL = URL.createObjectURL(file);
  preview.src = imageURL;
  preview.style.display = "block";

  // Reset UI
  result.classList.add("hidden");
  detectBtn.disabled = true;

  preview.onload = () => {
    detectBtn.disabled = false;
  };
});

// 🔍 Helper function (NEW)
function findDisease(label) {
  for (let category in keywords) {
    if (keywords[category].some(word => label.includes(word))) {
      return diseaseDB[category];
    }
  }
  return null;
}

// ✅ Detect (UPGRADED CORE)
detectBtn.addEventListener("click", async () => {

  if (!model) {
    alert("Model still loading...");
    return;
  }

  loader.classList.remove("hidden");
  result.classList.remove("hidden");

  const predictions = await model.classify(preview);

  loader.classList.add("hidden");

  console.log("All Predictions:", predictions);

  const top = predictions[0];
  const label = top.className.toLowerCase();
  const topDiv = document.getElementById("topPredictions");
topDiv.innerHTML = "";

predictions.slice(0, 3).forEach(p => {
  const div = document.createElement("div");
  div.className = "pred-item";
  div.innerText = `${p.className} — ${(p.probability * 100).toFixed(2)}%`;
  topDiv.appendChild(div);
});
const bar = document.getElementById("progressBar");
bar.style.width = `${(top.probability * 100).toFixed(0)}%`;

  // 🔥 Use smart matcher
  const found = findDisease(label);

  // ✅ Display ALWAYS (better UX)
  plantName.innerText = `🌿 Detected: ${top.className}`;

  if (found) {
    plantConfidence.innerText =
      `Confidence: ${(top.probability * 100).toFixed(2)}%\n\n💊 Disease: ${found.disease}\n👉 Treatment: ${found.treatment}`;
  } else {
    plantConfidence.innerText =
      `Confidence: ${(top.probability * 100).toFixed(2)}%\n\n⚠️ No disease info found\n👉 Try clearer plant image`;
  }
});