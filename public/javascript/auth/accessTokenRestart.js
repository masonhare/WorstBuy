/**
 * @module accessTokenRestart
 * @description Client-side JavaScript for checking the auth access and refresh tokens, refreshing access token if needed, 
 * and logging access and refresh token status.
 * On page load, this script attempts to refresh the auth access token and logs the token status.
 */

document.addEventListener("DOMContentLoaded", () => {
  /**
   * Refresh the access token by making a PUT request to the server.
   * If the token is successfully refreshed (HTTP 202), the page reloads.
   * Also fetches and logs the user object if the token remains valid.
   * 
   * @async
   * @function refreshAccessToken
   * @description This function sends a PUT request to the server to refresh the access token.
   * @returns {Promise<void>} Resolves when the token refresh process is complete.
   */
  async function refreshAccessToken() {
    try {
      const response = await fetch("/auth/restart_token", {
        method: "PUT",
        credentials: "include", // Include cookies for authentication
      });

      const result = await response.json();

      if (response.status === 200 || response.status === 202) {
        if (response.status === 202) {
          // If access token was refreshed, reload the page
          window.location.reload();
        }
        console.log(result.message);

        try {
          // Fetch the user object stored in the new access token
          const userObjResponse = await fetch("/auth/restart_token", {
            method: "GET",
            credentials: "include",
          });

          const userObjResult = await userObjResponse.json();

          if (userObjResponse.ok) {
            console.log(userObjResult); // Log the user object
          } else {
            console.log(userObjResult.message); // Log the error message
          }
        } catch (error) {
          console.error("Error fetching user object:", error);
        }
      } else {
        console.log(result.message); // Log the error message
      }
    } catch (error) {
      console.error("Error during token refresh:", error);
    }
  }

  /**
   * Log the current token status by making a GET request to the server.
   * Logs the token's validity or any error message returned by the server.
   * 
   * @async
   * @function logTokenStatus
   * @description This function sends a GET request to the server to check the token status.
   * @returns {Promise<void>} Resolves when the token status logging process is complete.
   */
  async function logTokenStatus() {
    try {
      const response = await fetch("/auth/token_status", {
        method: "GET",
        credentials: "include", // Include cookies for authentication
      });

      const result = await response.json();

      if (response.status === 200) {
        console.log(result); // Log the token status
      } else {
        console.log(result.message); // Log the error message
      }
    } catch (error) {
      console.error("Error during token status check:", error);
    }
  }

  /**
   * On page load, attempt to refresh the access token and log the token status.
   * 
   * @event onWindowLoad
   * @description This event occurs when the window has finished loading.
   * It triggers the `refreshAccessToken` and `logTokenStatus` functions.
   * @listens window#load
   */
  window.addEventListener("load", () => {
    refreshAccessToken(); // Refresh the access token on page load
    logTokenStatus(); // Log the token status on page load
  });
});
