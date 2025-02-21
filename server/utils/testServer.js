const app = require("../server");

let server;
let port;

const startTestServer = async () => {
    return new Promise((resolve) => {
        server = app.listen(0, () => { // 🟢 Use port 0 for dynamic port assignment
            port = server.address().port;
            console.log(`✅ Test Server started on port ${port}`);
            resolve(port);
        });
    });
};

const stopTestServer = async () => {
    return new Promise((resolve) => {
        if (server) {
            server.close(() => {
                console.log("✅ Test Server closed");
                resolve();
            });
        } else {
            console.warn("⚠️ No server instance to close.");
            resolve();
        }
    });
};

const getTestServerPort = () => port;

module.exports = { startTestServer, stopTestServer, getTestServerPort };
