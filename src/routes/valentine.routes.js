const express = require("express");
const router = express.Router();
const valentineController = require("../controllers/valentine.controller");

router.get('/', valentineController.getAllValentines);
router.post("/", valentineController.createValentine);
router.get("/:code", valentineController.fetchValentine);
router.post("/:code/respond", valentineController.respondValentine);
router.get("/:code/result", valentineController.fetchResult);
router.get('/:id/result', valentineController.getValentineResult);



module.exports = router;
