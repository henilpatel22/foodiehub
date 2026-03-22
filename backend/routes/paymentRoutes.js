const express = require('express');
const router = express.Router();
const Stripe = require('stripe');

// Initialize Stripe with the secret key from environment variables safely
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecretKey ? Stripe(stripeSecretKey) : null;

// @desc    Create a payment intent for checkout
// @route   POST /api/payment/create-payment-intent
// @access  Public (or Private depending on your setup)
router.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount) {
      return res.status(400).json({ message: 'Amount is required' });
    }

    if (!stripe) {
      return res.status(500).json({ message: 'Stripe is not configured on the server.' });
    }

    // Create a PaymentIntent with the order amount and currency
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // amount in cents
      currency: 'inr', // Choose your base currency (e.g., usd, inr)
      automatic_payment_methods: {
        enabled: true,
      },
    });

    res.send({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
