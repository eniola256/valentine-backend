const express = require("express");
const router = express.Router();
const valentineController = require("../controllers/valentine.Controller");

router.post("/", valentineController.createValentine);
router.get("/:code", valentineController.fetchValentine);
router.post("/:code/respond", valentineController.respondValentine);
router.get("/:code/result", valentineController.fetchResult);



module.exports = router;
