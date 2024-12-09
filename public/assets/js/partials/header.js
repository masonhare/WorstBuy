document.addEventListener("DOMContentLoaded", () => {

  // Function to get query parameters from the URL
  function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
  }

  //set search value as current search input
  function setSearchValue() {
    const searchTerm = getQueryParam('shopSearch');

    if (searchTerm) {
      console.log(`Search Term from URL: ${searchTerm}`); // For debugging

      // Dynamically update the search bar value if needed
      const searchBar = document.getElementById('shop-search-bar');
      if (searchBar) searchBar.value = searchTerm;
    }
  }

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
    window.location.href = `/search_page?shopSearch=${encodeURIComponent(search.value)}`; // Redirect to shop page with search query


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
      } else if(response.status === 499){
        //redirect to session expired page
        window.location.href = "/session_expired";
      } else {
        alert("ERROR: " + result.message + "| Status code: " + response.status);
        throw new Error(result.message);
      }
    });
  }

  //on page load, set search value
  setSearchValue();

});