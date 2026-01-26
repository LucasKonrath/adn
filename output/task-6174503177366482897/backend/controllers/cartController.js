const Cart = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User'); // Import User model

// Helper function to get or create a user
const getOrCreateUser = async (frontendUserId) => {
    let user = await User.findOne({ userId: frontendUserId });
    if (!user) {
        user = new User({ userId: frontendUserId });
        await user.save();
    }
    return user;
};

// Helper function to get or create a cart
const getOrCreateCart = async (userId) => {
    let cart = await Cart.findOne({ user: userId }).populate('items.product', 'name price imageUrl');
    if (!cart) {
        cart = new Cart({ user: userId, items: [] });
        await cart.save();
    }
    return cart;
};

// @route   GET /api/cart/:frontendUserId
// @desc    Get user's cart
// @access  Public (identified by frontendUserId)
exports.getCart = async (req, res) => {
    const { frontendUserId } = req.params;

    try {
        const user = await getOrCreateUser(frontendUserId);
        const cart = await getOrCreateCart(user._id);
        res.json(cart);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   POST /api/cart/add
// @desc    Add item to cart
// @access  Public (identified by frontendUserId)
exports.addItemToCart = async (req, res) => {
    const { frontendUserId, productId, quantity } = req.body;

    try {
        const user = await getOrCreateUser(frontendUserId);
        let cart = await getOrCreateCart(user._id);

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ msg: 'Product not found' });
        }
        if (product.stock < quantity) {
            return res.status(400).json({ msg: 'Not enough stock available' });
        }

        const existingItemIndex = cart.items.findIndex(
            (item) => item.product.toString() === productId
        );

        if (existingItemIndex > -1) {
            // Update quantity if item already exists
            cart.items[existingItemIndex].quantity += quantity;
        } else {
            // Add new item
            cart.items.push({ product: productId, quantity });
        }

        await cart.save();
        // Re-populate to send back product details
        cart = await cart.populate('items.product', 'name price imageUrl');
        res.json(cart);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   PUT /api/cart/update
// @desc    Update item quantity in cart
// @access  Public (identified by frontendUserId)
exports.updateCartItem = async (req, res) => {
    const { frontendUserId, productId, quantity } = req.body;

    try {
        const user = await getOrCreateUser(frontendUserId);
        let cart = await getOrCreateCart(user._id);

        const existingItemIndex = cart.items.findIndex(
            (item) => item.product.toString() === productId
        );

        if (existingItemIndex === -1) {
            return res.status(404).json({ msg: 'Item not found in cart' });
        }

        if (quantity <= 0) {
            // If quantity is 0 or less, remove the item
            cart.items.splice(existingItemIndex, 1);
        } else {
            const product = await Product.findById(productId);
            if (!product) {
                return res.status(404).json({ msg: 'Product not found' });
            }
            if (product.stock < quantity) {
                return res.status(400).json({ msg: 'Not enough stock available' });
            }
            cart.items[existingItemIndex].quantity = quantity;
        }

        await cart.save();
        cart = await cart.populate('items.product', 'name price imageUrl');
        res.json(cart);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   DELETE /api/cart/remove/:frontendUserId/:productId
// @desc    Remove item from cart
// @access  Public (identified by frontendUserId)
exports.removeItemFromCart = async (req, res) => {
    const { frontendUserId, productId } = req.params;

    try {
        const user = await getOrCreateUser(frontendUserId);
        let cart = await getOrCreateCart(user._id);

        const initialLength = cart.items.length;
        cart.items = cart.items.filter(
            (item) => item.product.toString() !== productId
        );

        if (cart.items.length === initialLength) {
            return res.status(404).json({ msg: 'Item not found in cart' });
        }

        await cart.save();
        cart = await cart.populate('items.product', 'name price imageUrl');
        res.json(cart);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   POST /api/cart/checkout/:frontendUserId
// @desc    Process checkout (placeholder)
// @access  Public (identified by frontendUserId)
exports.checkoutCart = async (req, res) => {
    const { frontendUserId } = req.params;

    try {
        const user = await getOrCreateUser(frontendUserId);
        let cart = await getOrCreateCart(user._id);

        if (cart.items.length === 0) {
            return res.status(400).json({ msg: 'Cart is empty' });
        }

        // --- Placeholder for actual checkout logic ---
        // 1. Validate stock for all items
        // 2. Create an order
        // 3. Deduct stock from products
        // 4. Clear the cart

        console.log(`Processing checkout for user ${frontendUserId} with cart:`, cart.items);

        // For now, just clear the cart after "checkout"
        cart.items = [];
        await cart.save();

        res.json({ msg: 'Checkout successful!', cart });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
