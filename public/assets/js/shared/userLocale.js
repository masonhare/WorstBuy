document.addEventListener("DOMContentLoaded", () => {
    async function getIpAndTimezone() {
        try {
            // Get the user's public IP address using ipify API (client-side, be aware of CORS policy)
            const ipRes = await axios.get('https://api.ipify.org?format=json');
            const userIp = ipRes.data.ip; // Get the user's IP address
            
            if (!userIp) {
                console.error("Error retrieving locale data.");
                return;
            }

            // Post request to server to get user's timezone from IP address
            const response = await fetch('/locale', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ ip: userIp }),
            });

            const result = await response.json();

            if (response.ok) {
                console.log("Successfully retrieved locale data" );
            } else {
                console.error("Error retrieving locale data ");
            }

        } catch (error) {
            console.error("Error retrieving data to get user local timezone:", error);
        }
    }

    // Call getIpAndTimezone function on browser load
    getIpAndTimezone();
});
