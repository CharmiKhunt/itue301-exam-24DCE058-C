const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const generateTrackingId = require('../utils/generateTrackingId');
const parcelEvents = require('../events/parcelEvents');

const NEXT_STATUS_MAP = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

/**
 * @desc    Book a new parcel (charge calculated independently on server)
 * @route   POST /api/v1/parcels
 * @access  Customer only
 */
const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    // Verify origin hub exists and is operational
    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Selected origin hub was not found.',
      });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub is currently inactive and cannot accept bookings.',
      });
    }

    // Server-side charge calculation: ₹50 + ₹20 * weightKg (x1.5 for express, rounded)
    let calculatedCharge = 50 + 20 * weightKg;
    if (serviceType === 'express') {
      calculatedCharge *= 1.5;
    }
    const finalCharge = Math.round(calculatedCharge);

    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity,
      weightKg,
      serviceType,
      charge: finalCharge,
      status: 'booked',
    });

    const populatedParcel = await Parcel.findById(parcel._id).populate(
      'originHubId',
      'name city pincode'
    );

    const customer = await Customer.findById(req.user.id).select('email').lean();

    // Emit background notification event without blocking the 201 response
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : 'customer@swiftparcel.local',
    });

    return res.status(201).json({
      success: true,
      message: 'Parcel booked successfully.',
      parcel: populatedParcel,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get all parcels belonging to logged-in customer (newest first)
 * @route   GET /api/v1/parcels/my
 * @access  Customer only
 */
const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city pincode');

    return res.status(200).json({
      success: true,
      count: parcels.length,
      parcels,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get all parcels for operational management
 * @route   GET /api/v1/parcels
 * @access  Agent only
 */
const getAllParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city pincode')
      .populate('customerId', 'name email phone');

    return res.status(200).json({
      success: true,
      count: parcels.length,
      parcels,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Cancel a booked parcel (owner only)
 * @route   PATCH /api/v1/parcels/:id/cancel
 * @access  Customer (owner) only
 */
const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only cancel your own parcels.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cancellation is only permitted when status is booked (current: ${parcel.status}).`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    const updatedParcel = await Parcel.findById(parcel._id).populate(
      'originHubId',
      'name city pincode'
    );

    return res.status(200).json({
      success: true,
      message: 'Parcel cancelled successfully.',
      parcel: updatedParcel,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Move parcel status forward by exactly one step
 * @route   PATCH /api/v1/parcels/:id/status
 * @access  Agent only
 */
const updateParcelStatus = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    const nextAllowedStatus = NEXT_STATUS_MAP[parcel.status];

    if (!nextAllowedStatus) {
      return res.status(400).json({
        success: false,
        message: `Parcel with status "${parcel.status}" cannot be advanced further.`,
      });
    }

    if (req.body && req.body.status && req.body.status !== nextAllowedStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition. From "${parcel.status}", the only permitted next status is "${nextAllowedStatus}".`,
      });
    }

    parcel.status = nextAllowedStatus;
    await parcel.save();

    const updatedParcel = await Parcel.findById(parcel._id)
      .populate('originHubId', 'name city pincode')
      .populate('customerId', 'name email phone');

    return res.status(200).json({
      success: true,
      message: `Parcel ${parcel.trackingId} updated to ${nextAllowedStatus}.`,
      parcel: updatedParcel,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  bookParcel,
  getMyParcels,
  getAllParcels,
  cancelParcel,
  updateParcelStatus,
};
