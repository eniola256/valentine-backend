const CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const CODE_LENGTH = 6;
const Valentine = require("../models/valentine.model");

function randomCode() {
  let result = "";
  for (let i = 0; i < CODE_LENGTH; i++) {
    const randomIndex = Math.floor(Math.random() * CHARSET.length);
    result += CHARSET[randomIndex];
  }
  return result;
}



async function generateUniqueCode() {
  let code;
  let exists = true;
  let attempts = 0;

  while (exists) {
    if (attempts > 5) throw new Error("too_many_attempts");
    code = randomCode();
    exists = await Valentine.findOne({ code });
    attempts++;
  }

  return code;
}

module.exports = generateUniqueCode;
