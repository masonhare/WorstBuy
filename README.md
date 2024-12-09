---------------------------------------------------------------------------------------------------------------
# README.md

## Overview
**Worst Buy** is an e-commerce full-stack web application.  

---

## Site Features

- **Product browsing**: Search for and view available products.
- **User authentication**: Register and login to your own account.
- **Shopping cart**: Add and remove items from the cart.
- **Make purchases**: Checkout what's in your cart and receive order confirmation by email.
- **Admin Access**: The admin account can edit items in the shop and users on the database.
- **Manage your Account**: Be able to change your account password and delete it.
- **Database integration**: MySQL is used to save user accounts and shop items.

---

## Tools Used

- **Node.js**: Backend server environment
- **Express.js**: Web framework for routing
- **Redis**: Server for secure session store
- **MySQL**: Database for storing user data and shop items
- **JSDoc**: Javascript documentation generation
- **Nodemailer**: Sending emails to the user (e.g. purchase emails)
- **Helmet**: CSP policy

---

## Installation Prerequisites

- **Node.js** runtime environment: [Download here](https://nodejs.org/en)
- **MySQL server**: [Download here](https://dev.mysql.com/downloads/)  
    (Make sure to add the bin folder of the MySQL server folder to environment variables path)
- **Redis server**: [Download here](https://redis.io/docs/latest/operate/oss_and_stack/install/install-redis/)

- If **JSDOCS** are missing and you want them generated, go to project root directory (../Comp 380 Project)
  and run this in command prompt: npx jsdoc -c jsdoc.json. 
  They will appear in: (../Comp 380 Project/docs)

## How to run server
- Open terminal
- run command: redis-server (On WSL if on windows)
- Open new tab in terminal
- change directory to project root folder (../Comp 380 Project/)
- run command: node server.js
 
 **IMPORTANT**: 
 - On startup the server will check for an existing database named "worstbuy_db" on your machine. 
 
- If the database does not exist, the server will create it and apply the Worst Buy schema.
- Sequelize will sync the models to the database on server run, ensuring the correct tables and columns are present.

---------------------------------------------------------------------------------------------------------------