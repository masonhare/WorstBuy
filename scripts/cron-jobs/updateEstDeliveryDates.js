const cron = require('node-cron');
const { Product } = require('../../models'); 
const { Op } = require('sequelize');  
require('colors'); // Adds color to console.log statements

// Schedule rate: '* * * * *' (every minute)
cron.schedule('* * * * *', async () => {
  try {

    
    const currentDate = new Date();

    console.log(`Checking for products at ${currentDate} that are estimated to be 
delivered tomorrow or earlier`.bold.blue);


    const randDaysFromNow = new Date().setDate(currentDate.getDate() + 1);

    // Find products whose delivery date is in the past or within the next day
    const products = await Product.findAll({
      where: {
        delivery_date: {
          [Op.lte]: randDaysFromNow, // Find products where delivery_date is tomorrow or earlier
        },
      },
    });

    // Update their delivery date to 7 days in the future
    for (const product of products) {
        console.log(`Product ${product.name} is current estimated to be delivered on ${product.delivery_date}
which is tomorrow or earlier. It will be updated with a later estimated date.` .cyan);
      const newDeliveryDate = new Date();
      //set the delivery date to a random # of days in the future between 2 and 5 days
      const estDeliveryDays = Math.floor(Math.random() * 4) + 2;
      newDeliveryDate.setDate(currentDate.getDate() + estDeliveryDays); 
      product.delivery_date = newDeliveryDate;
      await product.save(); // Save the updated product
      console.log(`Product ${product.name} now has a estimated delivery date to ${newDeliveryDate}.` .yellow);
    }

    if(products.length === 0) {
      console.log('No products found with delivery dates tomorrow or earlier.' .bold.yellow);
    }
    else {console.log('Estimated delivery dates updated successfully!' .bold.green);
    }

  } catch (error) {
    console.error('Error updating expired delivery dates:', error);
  }
});
