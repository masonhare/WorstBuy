// connectionManager.js
document.addEventListener("DOMContentLoaded", async () => {
    // Create socket connection to the server
    const socket = io('https://192.168.4.165'); //change to site domain when deployed


    //set to built in connect event so on connection to the server, the user's IP address is sent to the server
    socket.on('connect', async () => {

        const ipRes = await axios.get('https://api.ipify.org?format=json');
        const userIp = ipRes.data.ip; // Get the user's IP address


        socket.emit('new_connection', { ip: userIp });
    });

    socket.on("session_status_res", (data) => {
        const sessionStatus = data.message;
        console.log(sessionStatus);
    });


    //
    setInterval(async () => {
        socket.emit('verify_connection');
        socket.emit('session_status');

    }, 10000);  // 10 seconds



});