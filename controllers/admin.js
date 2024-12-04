//admin controller
const { Op } = require("sequelize");

//* Import models
const { User, Product } = require("../models/index.js");
const { is } = require("type-is");

// utility function to check if admin
// make sure that verifyLogin middleware is used on the calling route
async function verifyAccess(req, res) {
    try {
        const loggedIn = req.isLoggedIn; // Middleware result
        if (!loggedIn) {
            console.log("You are logged out. About to redirect home page.");
            res.redirect("/"); // Redirect to home page
            return false;
        }

        const userData = req.userData; // Middleware user data

        // Find the user in the database by email from the middleware
        const you = await User.findOne({ where: { email: userData.email } });
        if (!you) {
            console.error("User currently logged in does not exist in the database anymore. (/view_users:GET)");
            res.status(403).json({ message: "User currently logged in does not exist in the database anymore." });
            return false;
        }
        if (!you.is_admin) {
            console.error("You are not an admin. Access denied.");
            res.status(403).json({ message: "You are not an admin. Access denied." });
            return false;
        }
        return you;
    } catch (error) {
        console.error("Error verifying access. Access denied:", error);
        res.status(500).json({ message: "Error verifying access. Access denied." });
        return false;
    }
}

//* admin user management

// for GET view_users route
exports.viewUsersPage = async (req, res) => {
    try {
        // Check if user is logged in and is an admin
        const isAdmin = await verifyAccess(req, res);
        if (!isAdmin) {
            return;
        }

        const cartData = req.cartData; // Cart data for header
        const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);

        const search = req.query.userSearch || ""; // get Search query from URL
        let users;

        // Fetch no users if no search query
        if (!search) {
            users = [];
            console.log("No search query. Fetching no users.");
        }
        else {
            // Filter users based on the search query (case-insensitive match)
            users = await User.findAll({
                where: {
                    email: { [Op.like]: `%${search}%` }, // Sequelize Op for partial match
                },
                attributes: ["id", "name", "email", "is_admin"], // Select only these columns
            });
        }

        const you = await User.findOne({ where: { email: req.userData.email } });

        res.render("account/viewUsers", {
            title: "View Users",
            users, // array of users to display in the table
            search, // Pass the search query back to the template
            you, // (header.ejs)
            loggedIn: true, // (header.ejs)
            totalItems, // (header.ejs)
            siteName: "Worst Buy", // (header.ejs)

        });
    } catch (error) {
        console.error("Error accessing db (/admin/view_users:GET):", error);
        return res.status(500).json({ message: "Error accessing db" });
    }
}

// for POST add_user route
exports.addUser = async (req, res) => {
    try {
        // Check if user is logged in and is an admin
        const isAdmin = await verifyAccess(req, res);
        if (!isAdmin) {
            return;
        }

        const { id, name, email, password, is_admin } = req.body;
        console.log("Received user details:", { id, email, password, is_admin });


        //* check if user with given id or email already exists
        const existingUser = await User.findOne({
            where: {
                [Op.or]: [{ id }, { email: email }] // Check for either id or email
            }
        });

        //*parseint id to be used correctly in the if statement
        let idInt = parseInt(id);

        // if no user with given id or email exists, proceed to add user
        if (!existingUser) {
            console.log("No user found with given id or email. No conflicts, so proceeding to add user.");
        }
        else {
            if (existingUser.id === idInt) {
                console.error("User with given already exists");
                return res.status(400).json({ message: "User with given id already exists" });
            }
            else if (existingUser.email === email) {
                console.error("User with given email already exists");
                return res.status(400).json({ message: "User with given email already exists" });
            }
            else {
                throw new Error("The existing user has neither the same id nor the same email. This should not happen.");

            }
        }

        await User.prototype.addUser({ id, name, email, password, is_admin });

        res.status(200).json({ message: "User added successfully." });
    } catch (error) {
        console.error("Error adding user:", error);
        res.status(500).json({ message: "Error adding user." });
    }
}

// for DELETE delete_user/:id route
exports.deleteUser = async (req, res) => {
    try {
        // Check if user is logged in and is an admin
        const isAdmin = await verifyAccess(req, res);
        if (!isAdmin) {
            return;
        }

        const { id } = req.params; // Get the user ID of user to edit from the URL

        await User.prototype.deleteUser(id);
        return res.status(200).json({ message: "User deleted successfully." });
    } catch (error) {
        console.error("Error deleting user:", error);
        res.status(500).json({ message: "Error deleting user." });
    }
}

// for GET edit_user/:id route
exports.editUserPage = async (req, res) => {
    try {
        // Check if user is logged in and is an admin
        const isAdmin = await verifyAccess(req, res);
        if (!isAdmin) {
            return;
        }

        const { id } = req.params; // Get the user ID of user to edit from the URL

        const loggedIn = req.isLoggedIn; // Get the 'req.isLoggedIn' from middleware
        if (!loggedIn) {
            console.log("You are logged out. Page should be refreshed.");
            //redirect to home page
            return res.redirect("/");
        }

        //determine if the logged in user is an admin
        const userData = req.userData; // Get the 'req.userData' from middleware

        const you = await User.findOne({ where: { email: userData.email } });

        if (!you) {
            console.error("User currently logged in does not exist in the database anymore. (/admin/edit_user:GET)");
            return res.status(403).json({ message: "User currently logged in does not exist in the database anymore." });
        }

        // calculations needed for header.ejs
        const cartData = req.cartData; // Cart data for header
        const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);

        //user we want to edit
        const user = await User.findByPk(id);

        res.render("account/editUser", {
            title: "Edit User",
            user, // user to edit
            you, // (header.ejs)
            loggedIn: true, // (header.ejs)
            totalItems, // (header.ejs)
            siteName: "Worst Buy", // (header.ejs)
        });
    } catch (error) {
        console.error("Error fetching user for edit:", error);
        res.status(500).json({ message: "Error fetching user." });
    }
}

// for POST edit_user/:id route

exports.editUser = async (req, res) => {
    try {
        // Check if user is logged in and is an admin
        const isAdmin = await verifyAccess(req, res);
        if (!isAdmin) {
            return;
        }

        const { id } = req.params; // Get the user ID of user to edit from the URL
        console.log("Editing user with id:", id);
        const { newId, name, email, password, is_admin } = req.body;


        // check if id to update to already is used by another user other than the one we are editing
        const existingUserWithNewID = await User.findOne({ where: { id: newId } });

        // if there is a existingUserWithNewID and it is not the same as the one we are editing
        if (existingUserWithNewID && existingUserWithNewID.id != id) {
            console.error("User with new id already exists. Not updating user.");
            return res.status(400).json({ message: "User with new id already exists. Not updating user." });
        }

        //check if email to update to already is used by another user other than the one we are editing
        const existingUserWithNewEmail = await User.findOne({ where: { email } });

        // if there is a existingUserWithNewEmail and it is not the same as the one we are editing
        if (existingUserWithNewEmail && existingUserWithNewEmail.id != id) {
            console.error("User with new email already exists. Not updating user.");
            return res.status(400).json({ message: "User with new email already exists. Not updating user." });
        }

        await User.prototype.modifyUser(id, { id: newId, name, email, password, is_admin });
        // return  success message. in frontend, redirect back to /admin/view_users
        return res.status(200).json({ message: "User updated successfully." });

    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({ message: "Error updating user." });
    }
}


//* admin product management

// for POST add_product route
exports.addProduct = async (req, res) => {
    try {
        // Check if user is logged in and is an admin
        const isAdmin = await verifyAccess(req, res);
        if (!isAdmin) {
            return;
        }

        const { product_id, name, price, sale_price, stock, description, delivery_date } = req.body;
        const image_path = req.file ? req.file.path : null; //get the image path from multer middleware


        // Check if product with given ID exists already
        const existingProduct = await Product.findOne({
            where: { id: product_id },
        });

        if (existingProduct) {
            console.error("Product ID already exists. Not adding product. (/add_product:POST)");
            return res.status(400).json({ message: "Product ID already exists. Not adding product." });
        }

        // the final parsed result of the image path which will be stored in the database
        let relativeImagePath;

        // Check if image was uploaded successfully. If not, use default image
        if (!image_path) {
            console.error("Did not get image path from upload button or user did not upload image! (/add_product:POST)");
            relativeImagePath = "/assets/uploads/default_image.png";
        }
        else {
            console.log("Unparsed image path:", image_path);

            relativeImagePath = path.relative(path.join(__dirname, "../../public"), image_path).replace(/\\/g, "/");
            console.log("Relative image path:", relativeImagePath);
        }

        // Add product using ORM method
        await Product.prototype.addProduct({
            id: product_id,
            name,
            price,
            sale_price,
            description,
            stock,
            image_path: relativeImagePath,
            delivery_date
        });

        res.status(200).json({ message: "Product added successfully!" });

    } catch (error) {
        console.error("Error adding product:", error);
        res.status(500).json({ message: error.message + " (/add_product:POST)" });
    }
}

// for PUT edit_product route
exports.editProduct = async (req, res) => {
    try {
        // Check if user is logged in and is an admin
        const isAdmin = await verifyAccess(req, res);
        if (!isAdmin) {
            return;
        }

        const { product_id, new_id, name, price, sale_price, stock, description, delivery_date } = req.body; //dont include image_path here, multer will handle it

        //** CRUCIAL */
        const productID = parseInt(product_id); //convert to integer for comparison


        //check if a product with the new ID exists already
        const existingProduct = await Product.findOne({
            where: { id: new_id },
            raw: true,
        });


        // check if id to update to already is used by another product other than the one we are editing
        if (existingProduct && existingProduct.id != productID) {
            console.error("Product ID already exists. Not updating product. (/edit_product:PUT)");
            return res.status(400).json({ message: "Product ID already exists. Not updating product." });
        }


        // get the product we want the current image path from
        const product = existingProduct || await Product.findOne({ where: { id: product_id }, raw: true });


        // if req.file is defined, use the new image path, otherwise use the existing image path
        const image_path = req.file ? req.file.path : product.image_path; //get the image path from multer middleware
        const relativeImagePath = path.relative(path.join(__dirname, "../../public"), image_path).replace(/\\/g, "/");

        // Update product using ORM method
        await Product.prototype.modifyProduct(product_id, {
            id: new_id,
            name,
            price,
            sale_price,
            description,
            stock,
            image_path: relativeImagePath,
            delivery_date
        });

    } catch (error) {
        console.error("Error editing product:", error);
        res.status(500).json({ message: error.message + " (/edit_product:PUT)" });
    }
}

// for DELETE delete_product route
exports.deleteProduct = async (req, res) => {
    try {
        // Check if user is logged in and is an admin
        const isAdmin = await verifyAccess(req, res);
        if (!isAdmin) {
            return;
        }

        const { product_id } = req.body;

        // Check if product with given ID exists already
        const productToDelete = await Product.findOne({
            where: { id: product_id },
        });

        if (!productToDelete) {
            console.error("Product to delete does not exist anymore in DB (/delete_product:DELETE). Refresh the page.");
            return res.status(404).json({ message: "Product to delete does not exist anymore in DB. Refresh the page" });
        }
        // Delete product
        await Product.prototype.deleteProduct(product_id);

        res.status(200).json({ message: "Product deleted successfully!" });
    } catch (error) {
        console.error("Error deleting product:", error);
        res.status(500).json({ message: error.message + " (/delete_product:DELETE)" });
    }
}