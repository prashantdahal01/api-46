const mongoose = require('mongoose');
const { mongoConfig } = require('./config');


( async () => {
    try {
        await mongoose.connect(mongoConfig.url, {
        dbName: mongoConfig.dbName,
        autoCreate: true, // Automatically create the database if it doesn't exist
        autoIndex: true, // Automatically create indexes defined in schemas
        
        });
        console.log('MongoDB connected successfully');
    } catch (exception) {
        console.error('MongoDB connection error:');
        console.log(exception)
    }
    
    

})();