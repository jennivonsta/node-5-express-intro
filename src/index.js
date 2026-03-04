// ---------------------------------
// Boilerplate Code to Set Up Server
// ---------------------------------

// importing our Node modules
import express from "express";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

import moment from "moment";
import { getSign, getZodiac } from "horoscope";

// Creating an instance of the express module so that we can use all the methods that come with it
const app = express();

// Tell express which port to listen to to receive requests
const port = 3000;

// This server will be receiving JSON and responding in JSON
app.use(express.json());

app.listen(port, () => {
  console.log(`My server is listening on port: ${port}`);
});

// ---------------------------------
// Helper Functions
// ---------------------------------

// ES Modules version of __dirname (gives the folder where index.js lives)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Build an absolute path to a file inside the same folder as index.js
function getFilePath(fileName) {
  return path.join(__dirname, fileName);
}

// Convert a value to a number. If it is not a valid number, return null.
function toNumber(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return null;
  return num;
}

// Check if an index is within array bounds.
function isValidIndex(index, arrayLength) {
  return Number.isInteger(index) && index >= 0 && index < arrayLength;
}

// Convert a word to Title Case (example: "january" -> "January").
function toTitleCase(str) {
  if (!str) return "";
  const lower = str.toLowerCase();
  return lower[0].toUpperCase() + lower.slice(1);
}

// Read a JSON file and parse it into a JavaScript value.
async function readJsonFile(fileName) {
  const fullPath = getFilePath(fileName);
  const fileText = await fs.readFile(fullPath, "utf-8");
  return JSON.parse(fileText);
}

// Return a greeting based on language.
// If the language is not supported, return null.
function getHelloInLanguage(name, language) {
  const lang = language.toLowerCase();

  if (lang === "english") return `Hello, ${name}!`;
  if (lang === "spanish") return `Hola, ${name}!`;
  if (lang === "vietnamese") return `Xin chao, ${name}!`;
  if (lang === "turkish") return `Merhaba, ${name}!`;

  return null;
}

// Convert human years to dog years.
// Simple rule: first 2 years are 10.5 each, then each extra year is 4.
function calculateDogYears(humanYears) {
  if (humanYears <= 0) return null;

  if (humanYears <= 2) {
    return humanYears * 10.5;
  }

  const firstTwoYears = 2 * 10.5; // 21
  const remainingYears = humanYears - 2;

  return firstTwoYears + remainingYears * 4;
}

// Calculate tip and split total among guests.
// Returns an object, or null if inputs are invalid.
function calculateSplitTip(bill, tipPercentage, numGuests) {
  if (bill <= 0 || tipPercentage < 0 || numGuests <= 0) return null;

  const tipAmount = bill * (tipPercentage / 100);
  const total = bill + tipAmount;
  const perGuest = total / numGuests;

  return {
    bill,
    tipPercentage,
    tipAmount,
    total,
    numGuests,
    perGuest,
  };
}

// ---------------------------------
// Our very first API Endpoints
// ---------------------------------

// app.get() takes in 2 parameters:
// 1. The endpoint, which defines what URL path the server should listen to
// 2. The callback function, what we do when we receive a request at this endpoint.
// .       The callback function takes in 2 parameters: the request & response.
app.get("/", (req, res) => {
  // The res.send() method sends back a String as a response
  res.send("Hello World!");
});

app.get("/say-good-morning", (req, res) => {
  res.send("Good morning!");
});

app.get("/get-user/:userName", (req, res) => {
  const userName = req.params.userName;
  res.send(`Hello, ${userName}!`);
});

app.get("/order-tacos/:protein/:numTacos", (req, res) => {
  const protein = req.params.protein;
  const numTacos = req.params.numTacos;

  res.send(`Thanks for your order! You ordered ${numTacos} ${protein} tacos.`);
});

// --------------------------------
// 🚀 LEVEL 1 CHALLENGES
// --------------------------------

// 1. 🏆 Add a /goodbye endpoint that responds with "Goodbye, see you later!"
app.get("/goodbye", (req, res) => {
  res.send("Goodbye, see you later!");
});

// 2. 🏆 Add a /happy-birthday endpoint that responds with "Happy birthday!!!"
app.get("/happy-birthday", (req, res) => {
  res.send("Happy birthday!!!");
});

// --------------------------------
// 🚀 LEVEL 2 CHALLENGES — ADDING DYNAMIC PARAMETERS
// --------------------------------

// 1. 🏆 Add a /happy-birthday/:name endpoint says "Happy birthday, [name]!!!"
app.get("/happy-birthday/:name", (req, res) => {
  const name = req.params.name;
  res.send(`Happy birthday, ${name}!!!`);
});

// 2. 🏆 Add a /say-hello/:name/:language endpoint that says hello in multiple languages. Examples:
//      - If language = "English", respond with "Hello, [name]!"
//      - If language = "Spanish", respond with "Hola, [name]!"
//      - If language = "Vietnamese", respond with "Xin chao, [name]!"
//      - If language = "Turkish", respond with "Merhaba, [name]!"
//      - Add as many languages as you want!
//      - Otherwise, respond with "Language not supported.""
app.get("/say-hello/:name/:language", (req, res) => {
  const name = req.params.name;
  const language = req.params.language;

  const greeting = getHelloInLanguage(name, language);

  if (!greeting) {
    res.status(400).send("Language not supported.");
    return;
  }

  res.send(greeting);
});

// --------------------------------
// 🚀 LEVEL 3 CHALLENGES — EVEN MORE DYNAMIC PARAMETERS
// --------------------------------

// 1. 🏆 Add a /calculate-dog-years/:dogName/:humanYears endpoint that calculates a dog's age in dog years. Refer to your dogAgeCalculator.js file.
app.get("/calculate-dog-years/:dogName/:humanYears", (req, res) => {
  const dogName = req.params.dogName;
  const humanYears = toNumber(req.params.humanYears);

  if (humanYears === null || humanYears <= 0) {
    res.status(400).json({ error: "humanYears must be a positive number." });
    return;
  }

  const dogYears = calculateDogYears(humanYears);

  res.json({
    dogName,
    humanYears,
    dogYears,
  });
});

// 2. 🏆 Add a /calculate-tip/:bill/:tipPercentage/:numGuests endpoint that calculates the amount each guests owes. Refer to your tipCalculator.js file.
app.get("/calculate-tip/:bill/:tipPercentage/:numGuests", (req, res) => {
  const bill = toNumber(req.params.bill);
  const tipPercentage = toNumber(req.params.tipPercentage);
  const numGuests = toNumber(req.params.numGuests);

  if (bill === null || tipPercentage === null || numGuests === null) {
    res.status(400).json({
      error: "bill, tipPercentage, and numGuests must be numbers.",
    });
    return;
  }

  const result = calculateSplitTip(bill, tipPercentage, numGuests);

  if (!result) {
    res.status(400).json({
      error: "bill must be > 0, tipPercentage must be >= 0, numGuests must be > 0.",
    });
    return;
  }

  res.json(result);
});

// --------------------------------
// LEVEL 4 CHALLENGES — USING THE FILE SYSTEM MODULE
// --------------------------------

// 1. 🏆 Add a /get-birthstone/:month endpoint that tells the user the birthstone for the inputted month using the fs module. Use the birthstones-data.json file in this folder.
app.get("/get-birthstone/:month", async (req, res) => {
  const monthInput = req.params.month;
  const month = toTitleCase(monthInput);

  try {
    const birthstones = await readJsonFile("birthstones-data.json");

    if (!birthstones[month]) {
      res.status(400).json({ error: "Invalid month. Please enter a valid month." });
      return;
    }

    res.json({
      month,
      birthstone: birthstones[month],
    });
  } catch (err) {
    res.status(500).json({
      error: "Could not read birthstones-data.json. Check the file name and location.",
      details: err.message,
    });
  }
});

// 2. 🏆 Add a /get-all-pizza-orders endpoint that responds with the array of pizza orders. Use the pizza-orders-data.json file in this folder.
app.get("/get-all-pizza-orders", async (req, res) => {
  try {
    const orders = await readJsonFile("pizza-orders-data.json");
    res.json(orders);
  } catch (err) {
    res.status(500).json({
      error: "Could not read pizza-orders-data.json. Check the file name and location.",
      details: err.message,
    });
  }
});

// 3. 🏆 Add a /get-one-pizza-order/:index endpoint that responds with the specified pizza order.
app.get("/get-one-pizza-order/:index", async (req, res) => {
  const index = toNumber(req.params.index);

  if (index === null || !Number.isInteger(index)) {
    res.status(400).json({ error: "index must be an integer." });
    return;
  }

  try {
    const orders = await readJsonFile("pizza-orders-data.json");

    if (!Array.isArray(orders)) {
      res.status(500).json({ error: "pizza-orders-data.json must contain an array." });
      return;
    }

    if (!isValidIndex(index, orders.length)) {
      res.status(404).json({ error: `No pizza order found at index ${index}.` });
      return;
    }

    res.json(orders[index]);
  } catch (err) {
    res.status(500).json({
      error: "Could not read pizza-orders-data.json. Check the file name and location.",
      details: err.message,
    });
  }
});

// --------------------------------
// 🚀 LEVEL 5 CHALLENGES — USING THIRD-PARTY MODULES
// --------------------------------

// 1. 🏆 Add a /is-leap-year/:year endpoint that responds with whether the specified year is a leap year. Use the moment third-party node module and refer to your leap-year.js file.
app.get("/is-leap-year/:year", (req, res) => {
  const year = toNumber(req.params.year);

  if (year === null || !Number.isInteger(year) || year <= 0) {
    res.status(400).json({ error: "year must be a positive integer." });
    return;
  }

  const isLeap = moment([year]).isLeapYear();

  res.json({
    year,
    isLeapYear: isLeap,
  });
});

// 2. 🏆 Add a /get-signs/:month/:day/:year endpoint that responds with the user's astrological and zodiac signs based on their inputted birthday. Use the horoscope third-party node module and refer to your sign-finder.js file.
app.get("/get-signs/:month/:day/:year", (req, res) => {
  const month = toNumber(req.params.month);
  const day = toNumber(req.params.day);
  const year = toNumber(req.params.year);

  if (month === null || day === null || year === null) {
    res.status(400).json({ error: "month, day, and year must be numbers." });
    return;
  }

  if (!Number.isInteger(month) || month < 1 || month > 12) {
    res.status(400).json({ error: "month must be an integer from 1 to 12." });
    return;
  }

  if (!Number.isInteger(day) || day < 1 || day > 31) {
    res.status(400).json({ error: "day must be an integer from 1 to 31." });
    return;
  }

  if (!Number.isInteger(year) || year <= 0) {
    res.status(400).json({ error: "year must be a positive integer." });
    return;
  }

  const astrologicalSign = getSign({ month, day });
  const zodiacSign = getZodiac(year);

  res.json({
    birthday: { month, day, year },
    astrologicalSign,
    zodiacSign,
  });
});