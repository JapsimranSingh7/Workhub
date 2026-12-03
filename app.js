
const imageInput = document.getElementById("imageInput");
const dropZone = document.getElementById("dropZone");
const convertBtn = document.getElementById("convertBtn");
const downloadBtn = document.getElementById("downloadBtn");
const result = document.getElementById("result");
const message = document.getElementById("message");

let selectedFile = null;
let originalImage = null;
let selectedQuality = 1080;
let outputBlob = null;

const qualityButtons = document.querySelectorAll(".quality");

const qualityNames = {
  720: "720p",
  1080: "Full HD",
  1440: "2K",
  2160: "4K"
};

qualityButtons.forEach(button => {
  button.addEventListener("click", () => {
    qualityButtons.forEach(b => b.classList.remove("active"));
    button.classList.add("active");

    selectedQuality = Number(button.dataset.quality);
    updateResolution();
  });
});

function updateResolution() {
  if (!originalImage) return;

  const ratio = originalImage.width / originalImage.height;

  const width = ratio >= 1
    ? selectedQuality
    : Math.round(selectedQuality * ratio);

  const height = ratio >= 1
    ? Math.round(selectedQuality / ratio)
    : selectedQuality;

  document.getElementById("resolution").textContent =
    `Output: ${width} × ${height} (${qualityNames[selectedQuality]})`;
}

function loadImage(file) {
  message.textContent = "";

  if (!file || !file.type.startsWith("image/")) {
    message.textContent = "Please select a valid image.";
    return;
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    message.textContent = "Please use JPG, PNG or WEBP.";
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    message.textContent = "Image must be smaller than 10 MB.";
    return;
  }

  selectedFile = file;
  outputBlob = null;

  const imageURL = URL.createObjectURL(file);
  const img = new Image();

  img.onload = () => {
    originalImage = img;

    document.getElementById("originalPreview").src = imageURL;
    document.getElementById("fileInfo").textContent =
      `${file.name} • ${img.width} × ${img.height}`;

    convertBtn.disabled = false;
    result.style.display = "none";

    updateResolution();
  };

  img.onerror = () => {
    URL.revokeObjectURL(imageURL);
    message.textContent = "Could not open this image.";
  };

  img.src = imageURL;
}

imageInput.addEventListener("change", event => {
  loadImage(event.target.files[0]);
});

// Drag and drop

["dragenter", "dragover"].forEach(eventName => {
  dropZone.addEventListener(eventName, event => {
    event.preventDefault();
    dropZone.classList.add("dragover");
  });
});

["dragleave", "drop"].forEach(eventName => {
  dropZone.addEventListener(eventName, event => {
    event.preventDefault();
    dropZone.classList.remove("dragover");
  });
});

dropZone.addEventListener("drop", event => {
  const file = event.dataTransfer.files[0];
  loadImage(file);
});

// Image conversion

convertBtn.addEventListener("click", async () => {
  if (!originalImage) return;

  convertBtn.disabled = true;
  convertBtn.textContent = "Processing...";
  message.textContent = "";

  try {
    const ratio = originalImage.width / originalImage.height;

    const width = ratio >= 1
      ? selectedQuality
      : Math.round(selectedQuality * ratio);

    const height = ratio >= 1
      ? Math.round(selectedQuality / ratio)
      : selectedQuality;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(originalImage, 0, 0, width, height);

    outputBlob = await new Promise(resolve => {
      canvas.toBlob(resolve, "image/png");
    });

    if (!outputBlob) {
      throw new Error("Image conversion failed.");
    }

    const previewURL = URL.createObjectURL(outputBlob);

    document.getElementById("enhancedPreview").src = previewURL;

    document.getElementById("pixelValue").textContent =
      `Pixel Value: ${width} × ${height} (${qualityNames[selectedQuality]})`;

    result.style.display = "block";
    message.textContent =
      "Resolution conversion completed!";

    downloadBtn.disabled = false;

    result.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  } catch (error) {
    message.textContent = "Conversion failed. Please try again.";
  } finally {
    convertBtn.disabled = false;
    convertBtn.textContent = "✦ Convert Image";
  }
});

// Download

downloadBtn.addEventListener("click", () => {
  if (!outputBlob) return;

  const url = URL.createObjectURL(outputBlob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "WORKHUB-enhanced.png";

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

// Login and signup placeholders for Stage 2

document.getElementById("loginBtn").addEventListener("click", () => {
  alert("Login system is coming in Stage 2!");
});

document.getElementById("signupBtn").addEventListener("click", () => {
  alert("Signup system is coming in Stage 2!");
});
