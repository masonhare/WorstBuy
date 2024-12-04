/**
 * @module models/visitor
 * @description Defines the Visitor model and its instance methods.
 * @requires sequelize
 * @requires sequelizeConfig
 * @exports Visitor - The Visitor model.
 */

const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/sequelize");



const Visitor = sequelize.define(
    "visitors",
    {
        ip: {
            type: DataTypes.STRING,
            primaryKey: true,
            allowNull: false,
        },
        timezone: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        connected: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        logged_in: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },

    },
    {
        timestamps: false,
    }
);

//** instance methods for Visitor model

Visitor.prototype.addVisitor = async function (visitorDetails) {
    try {
        console.log("Adding visitor:", visitorDetails);
        await Visitor.create(visitorDetails); //* create initiates save hence no need to call save
        console.log(`Visitor with IP ${visitorDetails.ip} added successfully.`);
    } catch (error) {
        console.error("Error adding visitor:", error);
        throw error;
    }
};

Visitor.prototype.modifyVisitor = async function (visitorIp, updates) {
    try {
        const visitorExists = await Visitor.findByPk(visitorIp);
        if (!visitorExists) {
            console.error(`Visitor ${visitorIp} does not exist in database. cannot modify.`);
            return;
        }

        console.log(`Modifying visitor ${visitorIp} with `, updates);

        const [updated] = await Visitor.update(updates, { where: { ip: visitorIp } });
        if (updated <= 0) {
            console.warn(`Visitor ${visitorIp} has no changes to update.`);
            return;
        }
        console.log(`Visitor ${visitorIp} updated successfully!`);
    } catch (error) {
        console.error("Error modifying visitor:", error);
        throw error;
    }
};

Visitor.prototype.deleteVisitor = async function (visitorIp) {
    try {
        console.log("Deleting visitor:", visitorIp);
        const deleted = await Visitor.destroy({ where: { ip: visitorIp } });
        if (deleted <= 0) {
            console.error("Visitor could not be deleted. They do not exist in database.");
            return;
        }
        console.log(`Visitor ${visitorIp} deleted successfully!`);
    } catch (error) {
        console.error("Error deleting visitor:", error);
        throw error;
    }
};

Visitor.prototype.getVisitor = async function (visitorIp) {
    try {
        console.log("Getting visitor:", visitorIp);
        const visitor = await Visitor.findByPk(visitorIp);
        if (!visitor) {
            console.error("Visitor not found. Returning null.");
            return null;
        }
        console.log(`Visitor ${visitorIp} retrieved by getVisitor successfully!`);
        return visitor;
    } catch (error) {
        console.error("Error getting visitor:", error);
        throw error;
    }
}

// Export the function that returns the Visitor model
module.exports = Visitor;
