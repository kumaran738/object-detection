const video = document.getElementById("webcam");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

async function setupCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: true,
    audio: false
  });
  video.srcObject = stream;

  return new Promise(resolve => {
    video.onloadedmetadata = () => {
      resolve(video);
    };
  });
}

async function detectObjects() {
  const model = await cocoSsd.load();
  await setupCamera();
  video.play();

  detectFrame();

  function detectFrame() {
    model.detect(video).then(predictions => {
      drawBoxes(predictions);
      requestAnimationFrame(detectFrame);
    });
  }

  function drawBoxes(predictions) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    predictions.forEach(pred => {
      ctx.strokeStyle = "#00FF00";
      ctx.lineWidth = 2;
      ctx.strokeRect(...pred.bbox);

      ctx.fillStyle = "#00FF00";
      ctx.font = "16px Arial";
      ctx.fillText(`${pred.class} (${Math.round(pred.score * 100)}%)`, pred.bbox[0], pred.bbox[1] > 20 ? pred.bbox[1] - 5 : 10);
    });
  }
}

detectObjects();

