/**
 * @module search
 * @description Client-side JavaScript for handling editUser functionality,
 */
document.addEventListener('DOMContentLoaded', () => {

    //on page load, ensure role dropdown menu has option selected based on value from database
    function setRoleDropdown() {
        const roleDropdown = document.querySelector('.is_admin');
    }

    const editUserForm = document.querySelector('.edit-user-form');

    editUserForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {


            //extract form data
            const id = editUserForm.querySelector('.id').value; //old id stored by hidden readonly input
            const newId = editUserForm.querySelector('.newId').value;
            const name = editUserForm.querySelector('.name').value;
            const email = editUserForm.querySelector('.email').value;
            const password = editUserForm.querySelector('.password').value;
            const is_admin = editUserForm.querySelector('.is_admin').value;

            // Create an object with the data to send
            const formData = {
                newId,
                name,
                email,
                password,
                is_admin
            };

            // Send the data as JSON
            const response = await fetch(`/admin/edit_user/${id}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });

            const result = await response.json();

            if (response.status === 200) {
                alert("User updated successfully!: " + result.message);
                //redirect to view users page
                window.location.href = "/admin/view_users";
            } else if (response.status === 499) {
                //redirect to session expired page
                window.location.href = "/session_expired";
            } else {
                alert("Failed to update user: " + result.message);
            }
        } catch (error) {
            console.error('Error updating user:', error);
            alert('Failed to update user: ' + error.message);
        }
    });
});