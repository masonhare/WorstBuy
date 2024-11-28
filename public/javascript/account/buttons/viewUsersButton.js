/** 
 * @module viewUsersButton
 * @description Contains the JavaScript code for the "view users" button to redirect to the view users page.
 * @requires fetch
 */

document.addEventListener("DOMContentLoaded", () => {
    const viewUsersButton = document.getElementById("view-users-button");

    viewUsersButton.addEventListener("click", () => {
      window.location.href = "/myprofile/admin/view_users";
    });
  });
  