const Order = require("../models/order.model");
const Product = require("../models/product.model");
const Cart = require("../models/cart.model");
const Payment = require("../models/payment.model");
const { sendEmailJob } = require("../jobs/email.job");
const mongoose = require("mongoose");

class OrderService {
  static async createOrder(userId, cartId) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const cart = await Cart.findById(cartId).populate("items.productId");
      if (!cart || cart.items.length === 0) {
        throw new Error("Cart is empty");
      }

      // Reserve stock for all items
      for (const item of cart.items) {
        await item.productId.reserveStock(item.quantity);
      }

      // Create order
      const order = new Order({
        userId,
        items: cart.items.map((item) => ({
          productId: item.productId._id,
          quantity: item.quantity,
          priceAtPurchase: item.productId.price,
        })),
        totalAmount: await cart.calculateTotal(),
        paymentExpiresAt: new Date(
          Date.now() + parseInt(process.env.ORDER_PAYMENT_TIMEOUT)
        ),
      });

      await order.save({ session });

      // Clear cart
      cart.items = [];
      await cart.save({ session });

      await session.commitTransaction();
      return order;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  static async processPayment(orderId, paymentDetails) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const order = await Order.findById(orderId).populate("items.productId");
      if (!order) throw new Error("Order not found");

      if (order.status !== "PENDING_PAYMENT") {
        throw new Error("Invalid order status");
      }

      // Create payment record
      const payment = new Payment({
        orderId,
        transactionId: paymentDetails.transactionId,
        amount: order.totalAmount,
        status: "SUCCESS",
      });

      await payment.save({ session });

      // Update order status
      order.status = "PAID";
      await order.save({ session });

      // Confirm reserved stock
      for (const item of order.items) {
        await item.productId.confirmReservedStock(item.quantity);
      }

      await session.commitTransaction();

      // Queue confirmation email
      await sendEmailJob({
        to: order.userId,
        subject: "Order Confirmation",
        orderId: order._id,
      });

      return { order, payment };
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  static async handleExpiredOrders() {
    // Check MongoDB connection state
    if (mongoose.connection.readyState !== 1) {
      throw new Error("MongoDB is not connected");
    }

    const expiredOrders = await Order.find({
      status: "PENDING_PAYMENT",
      paymentExpiresAt: { $lt: new Date() },
    })
      .populate("items.productId")
      .maxTimeMS(5000);

    for (const order of expiredOrders) {
      const session = await mongoose.startSession();
      session.startTransaction();

      try {
        // Release reserved stock
        for (const item of order.items) {
          await item.productId.releaseReservedStock(item.quantity);
        }

        // Update order status
        order.status = "CANCELLED";
        await order.save({ session });

        await session.commitTransaction();
      } catch (error) {
        await session.abortTransaction();
        console.error("Error handling expired order:", error);
      } finally {
        session.endSession();
      }
    }
  }
}

module.exports = OrderService;
