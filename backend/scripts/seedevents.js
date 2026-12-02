
require("dotenv").config();

const connectDB = require("../config/db");
const Event = require("../models/Event");

const sampleEvents = [
  {
    title: "TechNova 2027",
    slug: "technova-2027",
    category: "Technical",
    description:
      "A technical festival featuring innovation, technology, coding competitions and project exhibitions.",
    date: new Date("2027-02-15"),
    time: "09:00 AM",
    venue: "Main Auditorium, ADCET",
    registrationFee: 300,
    capacity: 200,
    registrationDeadline: new Date("2027-02-10"),
    image: "",
    status: "Upcoming",
  },
  {
    

  title: "Code Challenge 2026",
  slug: "code-challenge-2026",
  category: "Technical",
  description:
    "A programming competition where students solve challenging coding problems and demonstrate their problem-solving skills.",
  date: new Date("2026-12-20"),
  time: "10:00 AM",
  venue: "Computer Laboratory",
  registrationFee: 200,
  capacity: 100,
  registrationDeadline: new Date("2026-12-18"),
  image: "",
  status: "Upcoming",

  eligibility: "Open to B.Tech students",
  participationType: "Both",
  minTeamSize: 1,
  maxTeamSize: 3,

  rules: [
    "Participants must carry their college ID card.",
    "Each team can have a maximum of 3 members.",
    "Use of unfair means is strictly prohibited.",
    "Participants must follow the competition schedule."
  ],

  prizes: [
    "First Prize: ₹5,000",
    "Second Prize: ₹3,000",
    "Certificate of Participation"
  ],

  schedule: [
    { time: "09:30 AM", activity: "Participant Reporting" },
    { time: "10:00 AM", activity: "Competition Begins" },
    { time: "12:00 PM", activity: "Competition Ends" },
    { time: "01:00 PM", activity: "Prize Distribution" }
  ],

  organizer: "Technical Event Committee"


  },
  {
    title: "Cultural Night 2027",
    slug: "cultural-night-2027",
    category: "Cultural",
    description:
      "Celebrate music, dance, drama and creativity with students from different departments.",
    date: new Date("2027-03-05"),
    time: "05:00 PM",
    venue: "College Open Ground, ADCET",
    registrationFee: 200,
    capacity: 300,
    registrationDeadline: new Date("2027-03-01"),
    image: "",
    status: "Upcoming",
  },
  {
    title: "Sports Mania 2027",
    slug: "sports-mania-2027",
    category: "Sports",
    description:
      "Participate in exciting indoor and outdoor sports competitions.",
    date: new Date("2027-03-12"),
    time: "08:00 AM",
    venue: "College Sports Ground, ADCET",
    registrationFee: 150,
    capacity: 150,
    registrationDeadline: new Date("2027-03-08"),
    image: "",
    status: "Upcoming",
  },
];

const seedEvents = async () => {
  try {
    await connectDB();

    for (const event of sampleEvents) {
      await Event.updateOne(
        { slug: event.slug },
        { $set: event },
        { upsert: true }
      );
    }

    console.log("Sample events added successfully!");
  } catch (error) {
    console.error("Error adding events:", error.message);
  } finally {
    const mongoose = require("mongoose");
    await mongoose.connection.close();
    process.exit();
  }
};

seedEvents();
