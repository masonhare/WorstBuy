/**
 * @module models/user
 * @description Defines the User model and its instance methods.
 * @requires bcrypt
 * @requires sequelize
 * @requires sequelizeConfig
 * @exports User - The User model.
 */

const bcrypt = require("bcrypt");
const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/sequelize");


/**
 * @object User - The User model object.
 * @description Defines the User model with instance methods.
 * @property {number} id - The user ID.
 * @property {string} email - The user's email.
 * @property {string} password - The user's password.
 * @property {boolean} is_admin - The user's admin status.
 * @property {string} reset_password_code - The user's reset password code.
 * @property {Date} reset_link_expires - The expiration date of the reset link.
 * @property {function} addUser - Adds a new user to the database.
 * @property {function} modifyUser - Modifies an existing user in the database.
 * @property {function} deleteUser - Deletes a user from the database.
 * @property {function} beforeSave - Hashes the user's password before saving.
 */

const User = sequelize.define(
    "users",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            validate: {
                min: 0, // Ensures id cannot be negative
            },
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        is_admin: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
        reset_password_code: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        reset_link_expires: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    {
        timestamps: false,
        hooks: {
            beforeSave: async (user) => {
                try {
                    // Hash the password if it has changed
                    if (user.password && user.changed("password")) {
                        user.password = await bcrypt.hash(user.password, 10);
                        console.log(`Password of account ${user.email} hashed successfully.`);
                    }
                } catch (err) {
                    console.error("Error hashing password:", err);
                    throw err;
                }
            },
        },
    }
);

//** instance methods for User model

User.prototype.addUser = async function (userDetails) {
    try {
        console.log("Adding user:", userDetails);
        await User.create(userDetails); //* create is a save method, so it will trigger beforeSave hook to hash password
        console.log(`User ${userDetails.email} added successfully.`);
    } catch (error) {
        console.error("Error adding user:", error);
        throw error;
    }
};

User.prototype.modifyUser = async function (userId, updates) {
    try {
        const userExists = await User.findByPk(userId);
        if (!userExists) {
            console.error(`User ${userId} does not exist in database. cannot modify.`);
            return;
        }

        console.log(`Modifying user ${userId} with `, updates);

        //** User.update() does not trigger instance hooks!!!! manually encrypt password if edited!!! */
        //* Check if password is being updated and hash it if necessary
        if (updates.password) {
            updates.password = await bcrypt.hash(updates.password, 10);
        }
        const [updated] = await User.update(updates, { where: { id: userId } });
        if (updated <= 0) {
            console.warn(`User ${userId} has no changes to update.`);
            return;
        }
        console.log(`User ${userId} updated successfully!`);
    } catch (error) {
        console.error("Error modifying user:", error);
        throw error;
    }
};

User.prototype.deleteUser = async function (userId) {
    try {
        console.log("Deleting user:", userId);
        const deleted = await User.destroy({ where: { id: userId } });
        if (deleted <= 0) {
            console.error(`User ${userId} could not be deleted. They do not exist in database.`);
        }
    } catch (error) {
        console.error("Error deleting user:", error);
        throw error;
    }
};



// Export the function that returns the User model
module.exports = User;
