const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const sendEmail = require('../utils/sendEmail');

// @desc    Create new reservation
// @route   POST /api/reservations
// @access  Private
const createReservation = async (req, res) => {
  try {
    const { table, date, time, guestCount, specialRequests } = req.body;

    let assignedTable = table;

    // 1. Check if a specific table is requested or we need to find one
    if (assignedTable) {
      const existingReservation = await Reservation.findOne({
        table: assignedTable,
        date: date,
        time: time,
        status: { $ne: 'cancelled' }
      });
      if (existingReservation) {
        res.status(400);
        throw new Error('This table is already reserved for the selected time.');
      }
    } else {
      // 2. Smart Table Assignment: Find smallest suitable table that is NOT booked at this time
      const Table = require('../models/Table');
      const allSuitableTables = await Table.find({ capacity: { $gte: guestCount } }).sort({ capacity: 1 });
      
      for (const t of allSuitableTables) {
        const overlap = await Reservation.findOne({
          table: t._id,
          date: date,
          time: time,
          status: { $ne: 'cancelled' }
        });
        if (!overlap) {
          assignedTable = t._id;
          break;
        }
      }

      if (!assignedTable) {
        res.status(400);
        throw new Error('No tables available for this guest count at the selected time.');
      }
    }

    const reservation = new Reservation({
      user: req.user._id,
      table: assignedTable,
      date,
      time,
      guestCount,
      specialRequests,
    });

    const createdReservation = await reservation.save();

    // Send email notification asynchronously
    try {
      const message = `
        Hello ${req.user.name},
        
        Your table reservation at FoodieHub is confirmed!
        
        Date: ${new Date(date).toLocaleDateString()}
        Time: ${time}
        Guests: ${guestCount}
        
        We look forward to serving you!
      `;

      await sendEmail({
        email: req.user.email,
        subject: 'Table Reservation Confirmed - FoodieHub',
        message: message,
      });
    } catch (emailError) {
      console.error('Email could not be sent:', emailError);
    }

    res.status(201).json(createdReservation);
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Get reservation by ID
// @route   GET /api/reservations/:id
// @access  Private
const getReservationById = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('table', 'tableNumber capacity');

    if (reservation) {
      if (
        req.user.role === 'admin' ||
        req.user.role === 'staff' ||
        reservation.user._id.toString() === req.user._id.toString()
      ) {
        res.json(reservation);
      } else {
        res.status(401);
        throw new Error('Not authorized to view this reservation');
      }
    } else {
      res.status(404);
      throw new Error('Reservation not found');
    }
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Get logged in user reservations
// @route   GET /api/reservations/myreservations
// @access  Private
const getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: req.user._id })
      .populate('table', 'tableNumber')
      .sort({ date: -1 });
    res.json(reservations);
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Get all reservations
// @route   GET /api/reservations
// @access  Private/Admin/Staff
const getReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({})
      .populate('user', 'id name')
      .populate('table', 'tableNumber capacity')
      .sort({ date: -1 });
    res.json(reservations);
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Update reservation status
// @route   PUT /api/reservations/:id/status
// @access  Private/Admin/Staff
const updateReservationStatus = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (reservation) {
      reservation.status = req.body.status || reservation.status;
      const updatedReservation = await reservation.save();
      res.json(updatedReservation);
    } else {
      res.status(404);
      throw new Error('Reservation not found');
    }
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Update reservation
// @route   PUT /api/reservations/:id
// @access  Private
const updateReservation = async (req, res) => {
  try {
    console.log('Updating reservation:', req.params.id, req.body);
    const { table, date, time, guestCount, specialRequests, status } = req.body;
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      res.status(404);
      throw new Error('Reservation not found');
    }

    // Verify ownership or admin/staff
    const isOwner = reservation.user.toString() === req.user._id.toString();
    const isAdminOrStaff = req.user.role === 'admin' || req.user.role === 'staff';

    if (!isOwner && !isAdminOrStaff) {
      res.status(401);
      throw new Error('Not authorized to update this reservation');
    }

    // Admins/Staff can update status
    if (isAdminOrStaff && status) {
      reservation.status = status;
    }

    // Logic for updating date/time/guests/table
    const dateChanged = date && new Date(date).toISOString().split('T')[0] !== new Date(reservation.date).toISOString().split('T')[0];
    const timeChanged = time && time !== reservation.time;
    const guestsChanged = guestCount && guestCount !== reservation.guestCount;
    const tableChanged = table && table !== reservation.table.toString();

    if (dateChanged || timeChanged || guestsChanged || tableChanged) {
      const newDate = date ? new Date(date) : reservation.date;
      const newTime = time || reservation.time;
      const newGuests = guestCount || reservation.guestCount;
      let newTable = table || reservation.table;

      // If table is explicitly changed, check availability
      if (tableChanged) {
        const overlap = await Reservation.findOne({
          _id: { $ne: reservation._id },
          table: newTable,
          date: newDate,
          time: newTime,
          status: { $ne: 'cancelled' }
        });
        if (overlap) {
          res.status(400);
          throw new Error('The selected table is not available for this time.');
        }
      } else if (guestsChanged || dateChanged || timeChanged) {
        // Re-run smart assignment or check current table
        const currentTable = await Table.findById(reservation.table);
        
        if (currentTable.capacity < newGuests || dateChanged || timeChanged) {
          // Find if current table is still available or find a new one
          const overlap = await Reservation.findOne({
            _id: { $ne: reservation._id },
            table: reservation.table,
            date: newDate,
            time: newTime,
            status: { $ne: 'cancelled' }
          });

          if (overlap || currentTable.capacity < newGuests) {
            // Need a different table
            const allSuitableTables = await Table.find({ capacity: { $gte: newGuests } }).sort({ capacity: 1 });
            let found = false;
            for (const t of allSuitableTables) {
              const o = await Reservation.findOne({
                _id: { $ne: reservation._id },
                table: t._id,
                date: newDate,
                time: newTime,
                status: { $ne: 'cancelled' }
              });
              if (!o) {
                newTable = t._id;
                found = true;
                break;
              }
            }
            if (!found) {
              res.status(400);
              throw new Error('No suitable tables available for the updated details.');
            }
          }
        }
      }

      reservation.table = newTable;
      reservation.date = newDate;
      reservation.time = newTime;
      reservation.guestCount = newGuests;
    }

    reservation.specialRequests = specialRequests !== undefined ? specialRequests : reservation.specialRequests;
    
    console.log('Saving reservation...');
    const updatedReservation = await reservation.save();
    console.log('Reservation updated successfully');
    res.json(updatedReservation);
  } catch (error) {
    console.error('Update reservation Error:', error);
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Delete/Cancel reservation
// @route   DELETE /api/reservations/:id
// @access  Private
const deleteReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (reservation) {
      // Allow user to delete their own, or admin/staff
      if (
        req.user.role === 'admin' ||
        req.user.role === 'staff' ||
        reservation.user.toString() === req.user._id.toString()
      ) {
        await reservation.deleteOne();
        res.json({ message: 'Reservation removed' });
      } else {
        res.status(401);
        throw new Error('Not authorized to cancel this reservation');
      }
    } else {
      res.status(404);
      throw new Error('Reservation not found');
    }
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

module.exports = {
  createReservation,
  getReservationById,
  getMyReservations,
  getReservations,
  updateReservationStatus,
  deleteReservation,
  updateReservation,
};
