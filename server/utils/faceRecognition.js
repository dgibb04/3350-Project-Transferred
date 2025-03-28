const tf = require('@tensorflow/tfjs-node');
const faceapi = require('@vladmandic/face-api');
const canvas = require('canvas');
const path = require('path');

// patch canvas into faceapi
const { Canvas, Image, ImageData } = canvas;
faceapi.env.monkeyPatch({ Canvas, Image, ImageData });

const MODEL_PATH = path.join(__dirname, '../face-models');

async function loadModels() {
    await faceapi.nets.ssdMobilenetv1.loadFromDisk(MODEL_PATH);
    await faceapi.nets.faceRecognitionNet.loadFromDisk(MODEL_PATH);
    await faceapi.nets.faceLandmark68Net.loadFromDisk(MODEL_PATH);
}

async function getFaceEmbeddingFromBase64(base64Image) {
    const img = new Image();
    img.src = Buffer.from(base64Image, 'base64');

    const detection = await faceapi.detectSingleFace(img).withFaceLandmarks().withFaceDescriptor();
    if (!detection) throw new Error('No face detected');

    return detection.descriptor; // Float32Array of length 128
}

module.exports = {
    loadModels,
    getFaceEmbeddingFromBase64
}