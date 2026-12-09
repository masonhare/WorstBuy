/**
 * @module sslConfig
 * @description This module loads SSL certificates from the `certs` folder
 * and exports them for use in the `server.js` file to configure the HTTPS server.
 * @requires fs
 * @requires path
 * @returns {object} The SSL configuration object containing the private key, certificate, and certificate authority chain.
 * @exports {object} The SSL configuration object for use in the server.js file.
 */

const fs = require('fs');
const path = require('path');

/**
 * @function getSSL
 * @description Loads the SSL certificates from the `certs` folder located in the parent directory.
 * This function reads the private key, certificate, and certificate authority (CA) chain files synchronously
 * and returns an object containing these SSL certificates.
 * If the certificates cannot be loaded, the process terminates with an error message and exits the application.
 * 
 * @returns {object} The SSL certificates, including:
 *   - `key`: The private key for the server.
 *   - `cert`: The server certificate.
 *   - `ca`: The certificate authority chain.
 */


function getSSL() {
  const { TLS_KEY_PATH, TLS_CERT_PATH } = process.env;
  if (TLS_KEY_PATH || TLS_CERT_PATH) {
    if (!TLS_KEY_PATH || !TLS_CERT_PATH) {
      throw new Error('Set both TLS_KEY_PATH and TLS_CERT_PATH.');
    }
    return { key: fs.readFileSync(TLS_KEY_PATH), cert: fs.readFileSync(TLS_CERT_PATH) };
  }
  let ssl;
  try {
    ssl = {
      key: fs.readFileSync(path.join(__dirname, "../certs", "privkey1.pem")),
      cert: fs.readFileSync(path.join(__dirname, "../certs", "cert1.pem")),
      ca: fs.readFileSync(path.join(__dirname, "../certs", "chain1.pem")),
    };
    console.log("SSL certificates for https server loaded successfully.");
  } catch (error) {
    console.error("Failed to load SSL certificates:", error);
    process.exit(1);
  }
  return ssl;
}


module.exports = getSSL(); // Export the SSL configuration object for use in the server.js file
