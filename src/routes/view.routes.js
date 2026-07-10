import express from 'express';
import { ViewController } from '../controllers/view.controller.js';
import { apiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Page renders
router.get('/', ViewController.index);
router.get('/patientSignup', ViewController.patientSignup);
router.get('/doctorSignup', ViewController.doctorSignup);
router.get('/patientLogin', ViewController.patientLogin);
router.get('/doctorLogin', ViewController.doctorLogin);
router.get('/article', ViewController.article);
router.get('/nearbyfinder', ViewController.nearbyfinder);
router.get('/patientPortal', ViewController.patientPortal);
router.get('/doctorPortal', ViewController.doctorPortal);
router.get('/patientIndex', ViewController.patientIndex);
router.get('/doctorIndex', ViewController.doctorIndex);
router.get('/findDoc', ViewController.findDoc);
router.get('/video', ViewController.videoCall);

router.get('/profile', ViewController.profile);
router.get('/doctor-profile', ViewController.doctorProfile);
router.get('/api/doctors/hardcoded', ViewController.hardcodedDoctors);

// Chatbot proxy API
router.post('/api/chat', apiLimiter, ViewController.chat);

// Overpass API Proxy
router.get('/api/nearby', apiLimiter, ViewController.nearbyProxy);

export default router;
