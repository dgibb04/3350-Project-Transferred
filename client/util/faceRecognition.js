import * as faceapi from 'face-api.js';

export const loadModels = async () => {
    const MODEL_URL = '/face-models';
    await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
    ]);

    // Add these logs here
    console.log('Model Load States:');
    console.log('  ssdMobilenetv1 loaded:', faceapi.nets.ssdMobilenetv1.isLoaded);
    console.log('  faceLandmark68Net loaded:', faceapi.nets.faceLandmark68Net.isLoaded);
    console.log('  faceRecognitionNet loaded:', faceapi.nets.faceRecognitionNet.isLoaded);

    // Bonus: log internals of the face recognition model
    console.log('  faceRecognitionNet params:', faceapi.nets.faceRecognitionNet?.params);
};

// ERROR is in this function somwhere IDK
export const getFaceEmbeddingFromBase64 = async (base64) => {
    // Sanity check for base64
    if (!base64 || base64.length < 1000) {
        throw new Error("Base64 image is too small or undefined.");
    }

    // Create and load image
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = `data:image/jpeg;base64,${base64}`;

    await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = (err) => reject("Image failed to load: " + err);
    });

    // Extra model checks before detection
    if (!faceapi.nets.ssdMobilenetv1.isLoaded) {
        throw new Error("ssdMobilenetv1 model is not loaded.");
    }
    if (!faceapi.nets.faceLandmark68Net.isLoaded) {
        throw new Error("faceLandmark68Net is not loaded.");
    }
    if (!faceapi.nets.faceRecognitionNet.isLoaded) {
        throw new Error("faceRecognitionNet is not loaded.");
    }

    try {
        // Attempt face detection
        const detection = await faceapi
        .detectSingleFace(img)
        .withFaceLandmarks()
        .withFaceDescriptor();

        if (!detection) throw new Error("No face detected.");

        return Array.from(detection.descriptor); // Float32Array -> plain array
    } catch (error) {
        console.error('Face detection/descriptor failed: ', error);
        throw error;
    }
    
};