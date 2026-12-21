const router = require('express').Router();
const c = require('../controllers/applicationController');
const authRequired = require('../middleware/auth');

router.use(authRequired);

router.get('/stats', c.getStats); // must come before '/:id'
router.route('/').get(c.getApplications).post(c.createApplication);
router.route('/:id').get(c.getApplication).put(c.updateApplication).delete(c.deleteApplication);

module.exports = router;
