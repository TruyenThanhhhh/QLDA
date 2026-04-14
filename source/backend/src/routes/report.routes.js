const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/report.controller');

const rbac = require('../middleware/rbac');

router.get('/summary', auth, rbac('admin'), ctrl.getSummary);
router.get('/incidents', auth, rbac('admin'), ctrl.getIncidentsByArea);
router.get('/priority', auth, rbac('admin'), ctrl.getPriorityList);

module.exports = router;
