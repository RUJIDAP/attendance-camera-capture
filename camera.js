const video = document.getElementById("camera");
const canvas = document.getElementById("canvas");
const preview = document.getElementById("preview");
const message = document.getElementById("message");

const openBtn = document.getElementById("openCamera");
const captureBtn = document.getElementById("capture");
const retakeBtn = document.getElementById("retake");
const confirmBtn = document.getElementById("confirm");

let stream = null;
let photoData = null;

openBtn.addEventListener("click", async () => {
  try {
    if (!navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia) {
      throw new Error("Camera API is not supported.");
    }

    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: "user"
      }
    });

    video.srcObject = stream;
    video.hidden = false;

    await video.play();

    captureBtn.disabled = false;
    openBtn.disabled = true;
    message.textContent = "Camera ready. Take your photo.";

  } catch (error) {
    message.textContent =
      "Cannot open camera: " + error.message;
  }
});

captureBtn.addEventListener("click", () => {
  if (!stream || !video.videoWidth) {
    message.textContent = "Camera is not ready.";
    return;
  }

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  canvas.getContext("2d").drawImage(
    video, 0, 0, canvas.width, canvas.height
  );

  photoData = canvas.toDataURL("image/jpeg", 0.85);
  preview.src = photoData;

  stopCamera();

  video.hidden = true;
  preview.hidden = false;
  captureBtn.hidden = true;
  retakeBtn.hidden = false;
  confirmBtn.hidden = false;

  message.textContent = "Please review your photo.";
});

retakeBtn.addEventListener("click", async () => {
  preview.hidden = true;
  captureBtn.hidden = false;
  retakeBtn.hidden = true;
  confirmBtn.hidden = true;

  openBtn.disabled = false;
  captureBtn.disabled = true;

  message.textContent = "Open camera to take another photo.";
});

confirmBtn.addEventListener("click", () => {
  if (!photoData) {
    message.textContent = "Please take a photo first.";
    return;
  }

  message.textContent =
    "Photo captured. Attendance submission will be connected next.";
});

function stopCamera() {
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    stream = null;
  }
}

window.addEventListener("pagehide", stopCamera);
