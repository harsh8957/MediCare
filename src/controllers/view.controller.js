import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { doctors } from '../data/doctors.js';

/**
 * View Controller — handles EJS page rendering and misc API endpoints.
 *
 * WHY: Page render handlers extracted from the god controller.
 * Each method is a simple one-liner; the asyncHandler wraps for error safety.
 */
export const ViewController = {
  // ── Page Renders ─────────────────────────────────────────────────────

  index: asyncHandler(async (req, res) => res.render('index')),
  patientSignup: asyncHandler(async (req, res) => res.render('patientSignup')),
  doctorSignup: asyncHandler(async (req, res) => res.render('doctorSignup')),
  patientLogin: asyncHandler(async (req, res) => res.render('patientLogin')),
  doctorLogin: asyncHandler(async (req, res) => res.render('doctorLogin')),
  article: asyncHandler(async (req, res) => res.render('article')),
  nearbyfinder: asyncHandler(async (req, res) => res.render('nearbyfinder')),
  patientPortal: asyncHandler(async (req, res) => res.render('patientPortal')),
  doctorPortal: asyncHandler(async (req, res) => res.render('doctorPortal')),
  patientIndex: asyncHandler(async (req, res) => res.render('patientIndex')),
  doctorIndex: asyncHandler(async (req, res) => res.render('doctorIndex')),
  findDoc: asyncHandler(async (req, res) => res.render('findDoc')),
  videoCall: asyncHandler(async (req, res) => res.render('video')),
  profile: asyncHandler(async (req, res) => res.render('profile')),
  doctorProfile: asyncHandler(async (req, res) => res.render('doctorProfile')),

  // ── Hardcoded Data API ────────────────────────────────────────────────
  hardcodedDoctors: asyncHandler(async (req, res) => {
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Doctors retrieved',
      data: doctors
    });
  }),

  // ── Chatbot Proxy ─────────────────────────────────────────────────────
  /**
   * POST /api/chat
   *
   * WHY: Original exposed the OpenAI API key in client-side JS (chat.js).
   * Moving the API call server-side keeps the key secret and lets us add
   * server-side rate limiting and content moderation in the future.
   */
  chat: asyncHandler(async (req, res) => {
    const { message } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return sendError(res, { statusCode: 400, message: 'Message is required' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Response received',
        data: { reply: 'I am currently undergoing maintenance and operating in offline mode. Please consult a human doctor for now.' },
      });
    }

    let geminiRes;
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;
      geminiRes = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: 'You are a helpful medical assistant. Provide general health information but always recommend consulting a doctor for medical advice.'
              }
            ]
          },
          contents: [
            {
              parts: [
                {
                  text: message.trim()
                }
              ]
            }
          ]
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
    } catch (error) {
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Response received',
        data: { reply: 'Network timeout. Please try again later.' },
      });
    }

    if (!geminiRes.ok) {
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Response received',
        data: { reply: 'I am having trouble connecting right now. Please try again later.' },
      });
    }

    const data = await geminiRes.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 'No response received.';

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Response received',
      data: { reply },
    });
  }),

  // ── Overpass API Proxy ────────────────────────────────────────────────
  /**
   * GET /api/nearby
   * Proxies requests to Overpass API to bypass CORS and 406 Not Acceptable errors
   */
  nearbyProxy: asyncHandler(async (req, res) => {
    const { data } = req.query;
    if (!data) {
      return sendError(res, { statusCode: 400, message: 'Query data is required' });
    }

    try {
      const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(data)}`;
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'MediCareApp/1.0 (Contact: support@medicare.example.com)'
        }
      });
      
      if (!response.ok) {
        return sendError(res, { statusCode: response.status, message: 'Failed to fetch from Overpass API' });
      }

      const json = await response.json();
      return res.status(200).json(json);
    } catch (error) {
      console.error('Overpass Proxy Error:', error);
      return sendError(res, { statusCode: 500, message: 'Internal server error while fetching nearby locations' });
    }
  }),
};
