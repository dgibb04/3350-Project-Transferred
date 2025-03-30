import * as tf from '@tensorflow/tfjs';

export const loadTF = async () => {
    await tf.ready();
    await tf.setBackend('webgl');
};