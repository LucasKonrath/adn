const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    // In a real app, this would have authentication fields (email, password hash, etc.)
    // For this demo, we just need a unique identifier for the cart.
    // We'll use a simple generated userId from the frontend for demonstration.
    userId: {
        type: String,
        required: true,
        unique: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', UserSchema);
