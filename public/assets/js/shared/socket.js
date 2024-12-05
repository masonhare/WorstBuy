
document.addEventListener("DOMContentLoaded", async () => {
    // Create socket connection to the server
    const socket = io('https://192.168.4.165'); //change to site domain when deployed


    //set to built in connect event so on connection to the server, the user's IP address is sent to the server
    socket.on('connect', async () => {

        const ipRes = await axios.get('https://api.ipify.org?format=json');
        const userIp = ipRes.data.ip; // Get the user's IP address


        socket.emit('new_connection', { ip: userIp });
    });


    setInterval(async () => {
        socket.emit('close_connection');
    }, 10000);  // 30 seconds


    // on page load get the user's IP address

    addEventListener('load', async () => {
        const ipRes = await axios.get('https://api.ipify.org?format=json');
        const userIp = ipRes.data.ip; // Get the user's IP address
        // Send the user's IP address to the server 
        try {
            await fetch('/save_ip', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ ip: userIp }),
            });
        } catch (error) {
            console.error("Error saving IP address to session:", error);
        }
    });




});