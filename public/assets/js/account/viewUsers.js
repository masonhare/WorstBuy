/**
 * @module search
 * @description Client-side JavaScript for handling viewUsers functionality,
 */
document.addEventListener('DOMContentLoaded', () => {

  // Function to get query parameters from the URL
  function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
  }

  //set search value as current search input
  function setSearchValue() {
    //get search term from view_users?search= URL query string
    const searchTerm = getQueryParam('userSearch');

    if (searchTerm) {
      console.log(`Search Term from URL: ${searchTerm}`); // For debugging

      // Dynamically update the search bar value if needed
      const searchBar = document.getElementById('user-search-bar');
      if (searchBar) searchBar.value = searchTerm;
    }
  }


  //* search bar functionality

  const search = document.getElementById('user-search-bar'); // Search input
  const searchButton = document.getElementById('user-search-button'); // search button

  /**
   * Add a click event listener to the search button
   * @event clickedSearchButton
   * @description This event listener redirects the user to the view_use with the search query stored in the url
   * @param {Event} e - The click event
   */
  searchButton.addEventListener('click', async (e) => {
    e.preventDefault(); // Prevent default link behavior

    try {
      console.log(search.value); //wont see because page redirects (logs only from previous page)
      // send http request to server

      //**  Redirect to view_users page with search query so that the view_users page can filter users
      window.location.href = `/admin/view_users?userSearch=${encodeURIComponent(search.value)}`; // Redirect to view_users page with search query
    } catch (error) {
      console.error('Error searching users:', error);
      alert('Failed to search users: ' + error.message);
    }

  });

  //* add user functionality (add user button is the submit button in the form)
  const addUserForm = document.querySelector('.add-user-form');

  addUserForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {

      //extract form data

      const id = addUserForm.querySelector('.id').value;
      const name = addUserForm.querySelector('.name').value;
      const email = addUserForm.querySelector('.email').value;
      const password = addUserForm.querySelector('.password').value;
      const is_admin = addUserForm.querySelector('.is_admin').value;

      // Create an object with the data to send
      const formData = {
        id,
        name,
        email,
        password,
        is_admin,
      };


      // Send the data as JSON
      const response = await fetch('/admin/add_user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json' // Specify JSON content type
        },
        body: JSON.stringify(formData) // Send the data as JSON
      });

      const result = await response.json();

      if (response.status === 200) {
        console.log('SUCCESS: User added to database!');
        alert('User added successfully!: ' + result.message);
        window.location.reload(); // Reload to see the new user
      } else if(response.status === 499){
        //redirect to session expired page
        window.location.href = "/session_expired";
      } else {
        alert('Failed to add user: ' + result.message);
      }
    } catch (error) {
      console.error('Error adding user:', error);
      alert('Error adding user: ' + error);
    }
  });

  //* buttons: they are supposed to be used only in viewUsers.ejs, so they are here and not in buttons folder

  //* delete user button
  const deleteUserButtons = document.querySelectorAll('.delete-user-button');
  /**
   * Add a click event listener to each delete user button
   * @event clickedDeleteUserButton
   * @description This event listener sends a DELETE request to the server to delete a user from the database
   * @param {Event} e - The click event
   */

  deleteUserButtons.forEach((button) => {
    button.addEventListener('click', async (e) => {
      e.preventDefault(); // Prevent default link behavior

      //get user id from button value
      const userId = button.value;

      try {
        // Send a DELETE request to the server
        const response = await fetch(`/admin/delete_user/${userId}`, {
          method: 'DELETE',
        });

        const result = await response.json();

        if (response.status === 200) {
          console.log('SUCCESS: User deleted!');
          alert('Successfully deleted user: ' + result.message);
          window.location.reload(); // Reload to see the updated list
        } else if(response.status === 499){
          //redirect to session expired page
          window.location.href = "/session_expired";
        } else {
          alert('Failed to delete user: ' + result.message);
        }
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Error deleting user: ' + error);
      }
    });
  });

  //* edit user button

  const editUserButtons = document.querySelectorAll('.edit-user-button');

  editUserButtons.forEach((button) => {
    button.addEventListener('click', async (e) => {
      e.preventDefault(); // Prevent default link behavior

      //get user id from button value
      const userId = button.value;

      // Redirect to edit_user page with user id
      window.location.href = `/admin/edit_user/${userId}`;
    });
  });

  //* on /admin/view_users page load, set search value
  setSearchValue();


});