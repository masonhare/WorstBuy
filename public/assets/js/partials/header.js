document.addEventListener("DOMContentLoaded", () => {

    //searchbar and search button functionality
    const searchButton = document.getElementById('shop-search-button'); // Link to products section
    const search = document.getElementById('shop-search-bar'); // Search input
  
    /**
     * Add a click event listener to the search button
     * @event clickedSearchButton
     * @description This event listener redirects the user to the shop page with the search query stored in the url
     * @param {Event} e - The click event
     */
    searchButton.addEventListener('click', (e) => {
      e.preventDefault(); // Prevent default link behavior
      console.log(search.value); //wont see because page redirects (logs only from previous page)
      //**  Redirect to shop page with search query so that the shop page can filter products
      window.location.href = `/shop?search=${search.value}`; // Redirect to shop page with search query
      // this search query is received by the route shop/:GET
  
  
    });

    //logout button functionality
    const signoutButton = document.getElementById("signout-button"); // Logout button

    if (signoutButton) { // Check if the logout button exists because user may not be logged in
      /**
       * @event clickedSignoutButton
       * @description Calls logout function when the signout button is clicked.
       * @param {Event} e - The click event.
       * @listens signoutButton#click
       *
       */
      signoutButton.addEventListener("click", async () => {
        const response = await fetch("/auth/logout", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        });
        const result = await response.json(); // Parse the JSON from the response
  
        if (response.ok) {
          alert("SUCCESS: " + result.message + "| Status code: " + response.status);
          window.location.href = "/"; // Redirect to home page after signout
        } else {
          alert("ERROR: " + result.message + "| Status code: " + response.status);
          throw new Error(result.message);
        }
      });
    }


});