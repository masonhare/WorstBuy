/**
 * @module search
 * @description Client-side JavaScript for handling the search bar functionality, redirecting the user to the shop page with the search query stored in the url
 * for the shop's backend to handle after the search button is clicked.
 */
document.addEventListener('DOMContentLoaded', () => {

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
});