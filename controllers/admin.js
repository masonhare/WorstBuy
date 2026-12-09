//admin controller
const { Op } = require("sequelize");
const path = require("path");
//* Import models
const { User, Product } = require("../models/index.js");



//* admin user management

// for POST add_user route
exports.addUser = async (req, res) => {
    try {
        // Check if user is logged in and is an admin
        const isAdmin = req.isAdmin; //from verifyAdminAccess middleware
        if (!isAdmin) {
            return res.status(499).json({ message: "Access denied. Not admin or session expired." });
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
        const isAdmin = req.isAdmin; //from verifyAdminAccess middleware
        if (!isAdmin) {
            return res.status(499).json({ message: "Access denied. Not admin or session expired." });
        }

        const { id } = req.params; // Get the user ID of user to edit from the URL

        await User.prototype.deleteUser(id);
        return res.status(200).json({ message: "User deleted successfully." });
    } catch (error) {
        console.error("Error deleting user:", error);
        res.status(500).json({ message: "Error deleting user." });
    }
}


// for POST edit_user/:id route
exports.editUser = async (req, res) => {
    try {
        // Check if user is logged in and is an admin
        const isAdmin = req.isAdmin; //from verifyAdminAccess middleware
        if (!isAdmin) {
            return res.status(499).json({ message: "Access denied. Not admin or session expired." });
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

        const updates = { id: newId, name, email, is_admin };
        if (password !== undefined) updates.password = password;
        await User.prototype.modifyUser(id, updates);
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
        const isAdmin = req.isAdmin; //from verifyAdminAccess middleware
        if (!isAdmin) {
            return res.status(499).json({ message: "Access denied. Not admin or session expired." });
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

            relativeImagePath = "/" + path.relative(path.join(__dirname, "../public"), image_path).replace(/\\/g, "/");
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
        const isAdmin = req.isAdmin; //from verifyAdminAccess middleware
        if (!isAdmin) {
            return res.status(499).json({ message: "Access denied. Not admin or session expired." });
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
        const relativeImagePath = "/" + path.relative(path.join(__dirname, "/../public"), image_path).replace(/\\/g, "/");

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
        return res.status(200).json({ message: "Product updated successfully!" });

    } catch (error) {
        console.error("Error editing product:", error);
        res.status(500).json({ message: error.message + " (/edit_product:PUT)" });
    }
}

// for DELETE delete_product route
exports.deleteProduct = async (req, res) => {
    try {
        // Check if user is logged in and is an admin
        const isAdmin = req.isAdmin; //from verifyAdminAccess middleware
        if (!isAdmin) {
            res.status(499).json({ message: "Access denied. Not admin or session expired." });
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

        console.log("Product deleted successfully! (/delete_product:DELETE)");
        res.status(200).json({ message: "Product deleted successfully!" });
    } catch (error) {
        console.error("Error deleting product:", error);
        res.status(500).json({ message: error.message + " (/delete_product:DELETE)" });
    }
}
