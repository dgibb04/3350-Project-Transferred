const fs = require('fs');
const path = require('path');

const sourcePath = path.join(__dirname, '..', 'node_modules', '@tensorflow', 'tfjs-node', 'deps', 'lib', 'tensorflow.dll');
const destinationPath = path.join(__dirname, '..', 'node_modules', '@tensorflow', 'tfjs-node', 'lib', 'napi-v8', 'tensorflow.dll');

if (fs.existsSync(sourcePath)) {
    if (!fs.existsSync(destinationPath)) {
        fs.copyFileSync(sourcePath, destinationPath);
        console.log('tensorflow.dll has been copied to the correct location.');
    } else {
        console.log('tensorflow.dll already exists in the destination.');
    }
} else {
    console.log('tensorflow.dll does not exist in the source location.');
}