const crypto = require("crypto");
const Event = require("../models/Event");
const Registration = require("../models/Registration");

const createRegistration = async (req, res) => {
  let reservedEventId = null;

  try {
    const {
      slug,
      registrationType,
      teamName,
      teamMembers = [],
    } = req.body;

    // 1. Validate required fields
    if (!slug || !registrationType) {
      return res.status(400).json({
        success: false,
        message: "Event and registration type are required.",
      });
    }

    if (!["Individual", "Team"].includes(registrationType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration type.",
      });
    }

    // 2. Find the event
    const event = await Event.findOne({ slug });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    // 3. Check event status and deadline
    if (event.status !== "Upcoming") {
      return res.status(400).json({
        success: false,
        message: "This event is not accepting registrations.",
      });
    }

    if (
      event.registrationDeadline &&
      new Date(event.registrationDeadline) < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Registration deadline has passed.",
      });
    }

    // 4. Check participation type
    if (
      event.participationType !== "Both" &&
      event.participationType !== registrationType
    ) {
      return res.status(400).json({
        success: false,
        message: `This event accepts ${event.participationType} registrations only.`,
      });
    }

    // 5. Validate team details
    if (registrationType === "Team") {
      if (!teamName || !teamName.trim()) {
        return res.status(400).json({
          success: false,
          message: "Please enter a team name.",
        });
      }

      if (!Array.isArray(teamMembers)) {
        return res.status(400).json({
          success: false,
          message: "Invalid team member details.",
        });
      }

      if (
        teamMembers.length < event.minTeamSize ||
        teamMembers.length > event.maxTeamSize
      ) {
        return res.status(400).json({
          success: false,
          message: `Team size must be between ${event.minTeamSize} and ${event.maxTeamSize} members.`,
        });
      }

      const incompleteMember = teamMembers.some(
        (member) =>
          !member.name?.trim() ||
          !member.studentId?.trim() ||
          !member.email?.trim()
      );

      if (incompleteMember) {
        return res.status(400).json({
          success: false,
          message: "Please complete all team member details.",
        });
      }
    }

    // 6. Prevent duplicate registration
    const existingRegistration = await Registration.findOne({
      userId: req.user.id,
      eventId: event._id,
    });

    if (existingRegistration) {
      return res.status(409).json({
        success: false,
        message: "You have already registered for this event.",
      });
    }

    // 7. Reserve one seat using an atomic database update
    const reservedEvent = await Event.findOneAndUpdate(
      {
        _id: event._id,
        $expr: { $lt: ["$registeredCount", "$capacity"] },
      },
      { $inc: { registeredCount: 1 } },
      { new: true }
    );

    if (!reservedEvent) {
      return res.status(400).json({
        success: false,
        message: "Sorry, all seats for this event are full.",
      });
    }

    reservedEventId = event._id;

    // 8. Create registration
    const amount = Number(event.registrationFee || 0);
    const isFree = amount === 0;

    const registration = await Registration.create({
      registrationCode: `CE-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      userId: req.user.id,
      eventId: event._id,
      registrationType,
      teamName: registrationType === "Team" ? teamName.trim() : "",
      teamMembers: registrationType === "Team" ? teamMembers : [],
      amount,
      paymentStatus: isFree ? "Not Required" : "Pending",
      status: isFree ? "Confirmed" : "Pending Payment",
    });

    res.status(201).json({
      success: true,
      message: isFree
        ? "Registration confirmed successfully."
        : "Registration created. Complete payment to confirm your seat.",
      registration,
    });
  } catch (error) {
    // Release the reserved seat if saving the registration failed.
    if (reservedEventId) {
      await Event.updateOne(
        { _id: reservedEventId },
        { $inc: { registeredCount: -1 } }
      );
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already registered for this event.",
      });
    }

    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Could not create registration.",
    });
  }
};

module.exports = { createRegistration };