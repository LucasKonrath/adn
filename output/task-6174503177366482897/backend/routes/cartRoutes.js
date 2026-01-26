const express = require('express');
const router = express.Router();
const {
    getCart,
    addItemToCart,
    updateCartItem,
    removeItemFromCart,
    checkoutCart
} = require('../controllers/cartController');

router.get('/:frontendUserId', getCart);
router.post('/add', addItemToCart);
router.put('/update', updateCartItem);
router.delete('/remove/:frontendUserId/:productId', removeItemFromCart);
router.post('/checkout/:frontendUserId', checkoutCart);

module.exports = router;
