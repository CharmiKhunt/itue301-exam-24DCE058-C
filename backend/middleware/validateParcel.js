const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body;

  if (!originHubId || typeof originHubId !== 'string' || !originHubId.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Origin hub is required.',
    });
  }

  if (!destinationCity || typeof destinationCity !== 'string' || !destinationCity.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Destination city is required and cannot be empty.',
    });
  }

  const numericWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === '' ||
    Number.isNaN(numericWeight) ||
    numericWeight < 0.1 ||
    numericWeight > 30
  ) {
    return res.status(400).json({
      success: false,
      message: 'Weight must be a number between 0.1 kg and 30 kg.',
    });
  }

  if (!['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'Service type must be either standard or express.',
    });
  }

  // Normalize validated values
  req.body.destinationCity = destinationCity.trim();
  req.body.weightKg = numericWeight;

  return next();
};

module.exports = validateParcel;
