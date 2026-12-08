const parcelEvents = require('../events/parcelEvents');

let isRegistered = false;

const registerNotificationListener = () => {
  if (isRegistered) return;
  isRegistered = true;

  parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
    try {
      console.log(
        `[NOTIFY] start ${new Date().toISOString()} | Sending SMS/Email for ${trackingId} (${destinationCity}) to ${email}`
      );

      // Simulate a 2-second asynchronous SMS gateway delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log(
        `[NOTIFY] done ${new Date().toISOString()} | Notification delivered for ${trackingId}`
      );
    } catch (error) {
      console.error(`[NOTIFY] error ${new Date().toISOString()} | ${error.message}`);
    }
  });
};

module.exports = registerNotificationListener;
