import React, { useEffect, useRef } from 'react';
import * as ort from 'onnxruntime-web';
import { Hands } from '@mediapipe/hands';
import * as cam from '@mediapipe/camera_utils';

const classNames = {
  0: "one", 1: "two", 2: "three", 3: "four", 4: "five",
  5: "six", 6: "seven", 7: "eight", 8: "nine", 9: "ten"
};

ort.env.wasm.wasmPaths =
  'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';

const colorMap = Object.keys(classNames).reduce((acc, id) => {
  const r = 100 + Math.floor(Math.random() * 155);
  const g = 100 + Math.floor(Math.random() * 155);
  const b = 100 + Math.floor(Math.random() * 155);
  acc[Number(id)] = `rgb(${r},${g},${b})`;
  return acc;
}, {} as Record<number, string>);

const YoloWebcam: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sessionRef = useRef<ort.InferenceSession>();

  useEffect(() => {
    const setup = async () => {
      const session = await ort.InferenceSession.create('/public/best.onnx');
      sessionRef.current = session;
      console.log("ONNX model loaded");

      const hands = new Hands({
        locateFile: (file) => `/node_modules/@mediapipe/hands/${file}`,
      });

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      hands.onResults(onResults);

      const startCamera = () => {
        if (videoRef.current) {
          const camera = new cam.Camera(videoRef.current, {
            onFrame: async () => {
              await hands.send({ image: videoRef.current as HTMLVideoElement });
            },
            width: 640,
            height: 640,
          });
          camera.start();
        } else {
          // video element가 아직 준비되지 않았다면 재시도
          requestAnimationFrame(startCamera);
        }
      };
      startCamera();
    };

    setup();
  }, []);

  const preprocess = (imageData: ImageData) => {
    const { data, width, height } = imageData;
    width = 640; height = 640;
    console.log(imageData);
    const float32Data = new Float32Array(width * height * 3);

    for (let i = 0; i < width * height; i++) {
      float32Data[i] = data[i * 4] / 255;        // R
      float32Data[i + width * height] = data[i * 4 + 1] / 255;  // G
      float32Data[i + width * height * 2] = data[i * 4 + 2] / 255;  // B
    }

    return new ort.Tensor('float32', float32Data, [1, 3, height, width]);
  }
  const onResults = async (results: any) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !videoRef.current) return;

    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

    // 손이 없으면 스킵
    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) return;

    const landmarks = results.multiHandLandmarks[0];

    const xs = landmarks.map((lm: any) => lm.x * canvas.width);
    const ys = landmarks.map((lm: any) => lm.y * canvas.height);

    const minX = Math.max(0, Math.min(...xs) - 40);
    const minY = Math.max(0, Math.min(...ys) - 40);
    const maxX = Math.min(canvas.width, Math.max(...xs) + 40);
    const maxY = Math.min(canvas.height, Math.max(...ys) + 40);

    const width = maxX - minX;
    const height = maxY - minY;

    const inputCanvas = document.createElement('canvas');
    inputCanvas.width = width;
    inputCanvas.height = height;
    const inputCtx = inputCanvas.getContext('2d')!;
    inputCtx.drawImage(videoRef.current, minX, minY, width, height, 0, 0, width, height);

    const imageData = inputCtx.getImageData(0, 0, width, height);
    const inputTensor = preprocess(imageData);

    const feeds: Record<string, ort.Tensor> = {};
    feeds[sessionRef.current!.inputNames[0]] = inputTensor;

    const start = performance.now();
    const output = await sessionRef.current!.run(feeds);
    const end = performance.now();
    console.log(output);
    const boxes = output['output0'].data as Float32Array; // xywh
    const scores = output['output1'].data as Float32Array;
    const classes = output['output2'].data as Float32Array;

    for (let i = 0; i < scores.length; i++) {
      if (scores[i] > 0.6) {
        const [cx, cy, w, h] = boxes.slice(i * 4, i * 4 + 4);
        const classId = classes[i];
        const label = classNames[classId];
        const color = colorMap[classId];

        const x = cx * width + minX - (w * width) / 2;
        const y = cy * height + minY - (h * height) / 2;

        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, w * width, h * height);
        ctx.font = '16px sans-serif';
        ctx.fillStyle = color;
        ctx.fillText(`${label} (${scores[i].toFixed(2)})`, x + 4, y - 8);
      }
    }

    ctx.fillStyle = 'lime';
    ctx.font = '16px sans-serif';
    ctx.fillText(`FPS: ${(1000 / (end - start)).toFixed(1)}`, 10, 20);
  };

  return (
    <div>
      <video ref={videoRef} autoPlay playsInline muted width={640} height={640}/>
      <canvas ref={canvasRef} style={{ border: '1px solid black' }} />
    </div>
  );
};

export default YoloWebcam;
