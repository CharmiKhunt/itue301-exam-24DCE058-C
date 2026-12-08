const NodeCache = require('node-cache');
const Hub = require('../models/Hub');

const HUB_CACHE_KEY = 'hubs:all';
const hubCache = new NodeCache({ stdTTL: 60 });

/**
 * @desc    Get all hubs (cached with node-cache for 60s)
 * @route   GET /api/v1/hubs
 * @access  Public / Authenticated
 */
const getAllHubs = async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUB_CACHE_KEY);

    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        count: cachedHubs.length,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();
    hubCache.set(HUB_CACHE_KEY, hubs);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      count: hubs.length,
      hubs,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Toggle hub operational status and invalidate cache
 * @route   PATCH /api/v1/hubs/:id
 * @access  Agent only
 */
const toggleHubStatus = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    // Invalidate cached hub list so the next GET returns fresh MongoDB data
    hubCache.del(HUB_CACHE_KEY);

    return res.status(200).json({
      success: true,
      message: `Hub "${hub.name}" is now ${hub.isOperational ? 'operational' : 'inactive'}.`,
      hub,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAllHubs,
  toggleHubStatus,
};
