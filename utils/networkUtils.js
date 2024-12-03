/**
 * @module networkUtils
 * @description Utility functions to fetch public and private IP addresses of the host machine.
 * @requires axios
 * @requires os
 * @exports getPublicIP - Function to fetch the public IP address of the host machine.
 * @exports getAllPrivateIPs - Function to fetch all private IP addresses and their subnets of the host machine.
 */


const axios = require('axios'); // needed to make HTTP requests
const os = require('os');

/**
* @function getPublicIP
* @description Fetches the public IP address of the host machine.
* @returns {string} The public IP address of the host machine.
*/
async function getPublicIP() {
    console.log("Fetching host's public IP address...");
    try {
        const response = await axios.get("https://api.ipify.org?format=json");
        console.log("Public IP fetched successfully:", response.data.ip);
        return response.data.ip;
    } catch (error) {
        console.error("Error fetching public IP:", error);
        return "(ERR: CANNOT GET PUBLIC IP)";
    }
}


/**
 * @function getAllPrivateIPs
 * @description Fetches all private IP addresses and their subnets of the host machine.
 * @returns {Array<Object>} An array of objects containing the interface name, IP address, and subnet of the host machine.
 */
function getAllPrivateIPs() {
    const networkInterfaces = os.networkInterfaces();
    const privateIPs = [];

    console.log("Fetching host's private IP addresses (non-internal)...");

    // Iterate over each network interface name
    for (const interfaceName in networkInterfaces) {
        // Filter out non-internal IPv4 addresses
        const nonInternalIPv4Addresses = networkInterfaces[interfaceName].filter(
            addressInfo => addressInfo.family === 'IPv4' && !addressInfo.internal
        );

        nonInternalIPv4Addresses.forEach(ipInfo => {
            const subnet = calculateSubnetAddress(ipInfo.address, ipInfo.netmask);
            console.log(`Interface found: ${interfaceName}, IP Address: ${ipInfo.address}, Subnet: ${subnet}`);
            privateIPs.push({ interface: interfaceName, address: ipInfo.address, subnet: subnet });
        });
    }

    return privateIPs;
}

/** 
 * @function calculateSubnetAddress
 * @description Helper that calculates the subnet address given an IP address and netmask.
 * @param {string} ip - The IP address.
 * @param {string} netmask - The netmask.
 * @returns {string} The subnet address.
*/
function calculateSubnetAddress(ip, netmask) {
    const ipParts = ip.split('.').map(part => parseInt(part, 10));
    const netmaskParts = netmask.split('.').map(part => parseInt(part, 10));

    const subnetParts = ipParts.map((part, index) => part & netmaskParts[index]);
    return subnetParts.join('.');
}


// Export the functions
module.exports = { getPublicIP, getAllPrivateIPs};
