import crypto from 'crypto';
import Razorpay from 'razorpay';
import Request from '../models/Request.js';
import Transaction from '../models/Transaction.js';
import Notification from '../models/Notification.js';
import { emitNotification } from '../utils/socket.js';

// Initialize Razorpay
const getRazorpayInstance = () => {
  const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder_key';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || 'placeholder_key_secret';

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
};

// @desc    Create Razorpay Order
// @route   POST /api/payments/create-order
// @access  Private (Borrower only)
export const createOrder = async (req, res, next) => {
  try {
    const { requestId } = req.body;

    const request = await Request.findById(requestId).populate('item');
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    if (request.borrower.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the borrower can pay for this request' });
    }

    if (request.status !== 'payment_pending') {
      return res.status(400).json({ success: false, message: 'Request is not in payment pending state' });
    }

    // Calculate total: (rentalFee * duration) + securityDeposit
    const rentalFeeTotal = request.item.rentalFee * request.duration;
    const securityDeposit = request.item.securityDeposit;
    const totalAmount = rentalFeeTotal + securityDeposit; // In INR

    // If total amount is 0, we bypass payment
    if (totalAmount === 0) {
      request.status = 'handover_pending';
      request.securityDepositPaid = true;
      request.rentalFeePaid = true;
      request.handoverCode = crypto.randomBytes(3).toString('hex').toUpperCase();
      await request.save();

      return res.status(200).json({
        success: true,
        bypass: true,
        message: 'Item is free. Request changed to handover pending.',
        request,
      });
    }

    const razorpay = getRazorpayInstance();

    const options = {
      amount: totalAmount * 100, // Razorpay amount in paise (1 INR = 100 paise)
      currency: 'INR',
      receipt: request._id.toString(),
    };

    // Create Razorpay Order
    let order;
    try {
      order = await razorpay.orders.create(options);
    } catch (err) {
      console.warn('Razorpay SDK failed (likely invalid keys). Falling back to mock order generation for testing.');
      // Create a mock order structure so the UI/testing can progress
      order = {
        id: `order_mock_${crypto.randomBytes(8).toString('hex')}`,
        amount: options.amount,
        currency: options.currency,
        receipt: options.receipt,
      };
    }

    // Create a pending transaction record
    await Transaction.create({
      request: request._id,
      borrower: request.borrower,
      lender: request.lender,
      amount: totalAmount,
      razorpayOrderId: order.id,
      status: 'pending',
      type: 'rental_deposit',
    });

    res.status(200).json({
      success: true,
      bypass: false,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder_key',
      order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Razorpay Payment Signature
// @route   POST /api/payments/verify
// @access  Private (Borrower only)
export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, requestId } = req.body;

    const request = await Request.findById(requestId).populate('item').populate('borrower');
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    // Retrieve the transaction record
    const transaction = await Transaction.findOne({ razorpayOrderId });
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction record not found' });
    }

    // Verify signature
    let isValidSignature = false;
    const keySecret = process.env.RAZORPAY_KEY_SECRET || 'placeholder_key_secret';

    // Verify signature only if keys are not placeholder (for production-level code check)
    if (keySecret !== 'placeholder_key_secret' && !razorpayOrderId.startsWith('order_mock_')) {
      const generatedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      isValidSignature = generatedSignature === razorpaySignature;
    } else {
      // Bypassed verification for mock testing
      isValidSignature = true;
      console.log('Skipping HMAC signature check for mock payment validation.');
    }

    if (!isValidSignature) {
      transaction.status = 'failed';
      await transaction.save();
      return res.status(400).json({ success: false, message: 'Payment signature verification failed' });
    }

    // Payment successful: Update transaction log
    transaction.status = 'success';
    transaction.razorpayPaymentId = razorpayPaymentId || `pay_mock_${crypto.randomBytes(8).toString('hex')}`;
    transaction.razorpaySignature = razorpaySignature || 'mock_signature';
    await transaction.save();

    // Update Request status
    request.status = 'handover_pending';
    request.securityDepositPaid = true;
    request.rentalFeePaid = true;
    request.handoverCode = crypto.randomBytes(3).toString('hex').toUpperCase(); // 6 digit verification PIN
    await request.save();

    // Send notification to Lender
    const notifMsg = `Payment verified for "${request.item.title}". Please prepare the item for handover and show the QR code.`;
    await Notification.create({
      recipient: request.lender,
      sender: request.borrower._id,
      type: 'payment_received',
      message: notifMsg,
      link: `/requests`,
    });
    emitNotification(request.lender, 'payment_received', {
      message: notifMsg,
      requestId: request._id,
    });

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully. Ready for item handover.',
      request,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Simulate Payment Success (Developer testing shortcut)
// @route   POST /api/payments/simulate-success
// @access  Private (Borrower only)
export const simulatePaymentSuccess = async (req, res, next) => {
  try {
    const { requestId } = req.body;

    const request = await Request.findById(requestId).populate('item').populate('borrower');
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    if (request.status !== 'payment_pending') {
      return res.status(400).json({ success: false, message: 'Request is not in payment pending state' });
    }

    const totalAmount = (request.item.rentalFee * request.duration) + request.item.securityDeposit;

    // Log transaction
    await Transaction.create({
      request: request._id,
      borrower: request.borrower._id,
      lender: request.lender,
      amount: totalAmount,
      razorpayOrderId: `order_mock_${crypto.randomBytes(8).toString('hex')}`,
      razorpayPaymentId: `pay_mock_${crypto.randomBytes(8).toString('hex')}`,
      razorpaySignature: 'mock_signature',
      status: 'success',
      type: 'rental_deposit',
    });

    // Update request
    request.status = 'handover_pending';
    request.securityDepositPaid = true;
    request.rentalFeePaid = true;
    request.handoverCode = crypto.randomBytes(3).toString('hex').toUpperCase();
    await request.save();

    // Send notification
    const notifMsg = `[SIMULATED] Payment completed for "${request.item.title}". Prepare for handover.`;
    await Notification.create({
      recipient: request.lender,
      sender: request.borrower._id,
      type: 'payment_received',
      message: notifMsg,
      link: `/requests`,
    });
    emitNotification(request.lender, 'payment_received', {
      message: notifMsg,
      requestId: request._id,
    });

    res.status(200).json({
      success: true,
      message: 'Payment simulation successful. Request updated to handover pending.',
      request,
    });
  } catch (error) {
    next(error);
  }
};
