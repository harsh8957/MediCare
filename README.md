# MediConnect

MediConnect is a comprehensive, production-ready healthcare platform designed to bridge the gap between patients and medical professionals. It provides a seamless experience for scheduling appointments, finding nearby healthcare facilities, and consulting with doctors via secure video calls and real-time chat.

## 🚀 Key Features

*   **Role-Based Access Control**: Dedicated portals and dashboards for both **Patients** and **Doctors**.
*   **Telemedicine / Video Consultations**: Real-time video calling using WebRTC and Socket.io.
*   **Nearby Healthcare Locator**: An interactive map to find nearby hospitals, clinics, and pharmacies.
*   **AI Health Assistant**: Integrated chatbot powered by OpenAI for quick health-related queries.
*   **Real-time Messaging**: Instant communication between patients and doctors.
*   **Secure Authentication**: JWT-based authentication with secure password hashing (bcryptjs).
*   **Responsive UI**: Modern, clean, and fully responsive frontend built with vanilla CSS and EJS templates.

## 🛠 Tech Stack

*   **Backend**: Node.js, Express.js
*   **Frontend**: HTML, CSS, JavaScript, EJS
*   **Database**: MongoDB (via Mongoose)
*   **Real-time Communication**: Socket.io, WebRTC
*   **Security & Validation**: Helmet, CORS, Express Rate Limit, Zod, XSS Clean
*   **Containerization**: Docker & Docker Compose

## 📦 Installation & Setup

You can run MediConnect locally either by installing the dependencies directly on your machine or by using Docker.

### Option 1: Local Setup (Node.js & MongoDB required)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/harsh8957/MediCare.git
   cd MediCare
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy the example environment file and fill in your secrets.
   ```bash
   cp .env.example .env
   ```
   *Make sure you provide a strong `JWT_SECRET_KEY`, your MongoDB connection string (if not using local default), and your `OPENAI_API_KEY`.*

4. **Start the application:**
   ```bash
   # For development with auto-restart:
   npm run dev

   # For production:
   npm start
   ```

5. **Access the application:**
   Open your browser and navigate to `http://localhost:3000`.

### Option 2: Docker Setup (Docker required)

If you prefer to run the application in an isolated container alongside a MongoDB instance:

1. **Clone the repository and set up your `.env` file** (as explained in steps 1 and 3 above).
2. **Build and start the containers:**
   ```bash
   docker-compose up --build
   ```
3. The app will be available at `http://localhost:3000`.

## 📂 Project Structure

```
.
├── config/           # Database and email configurations
├── controllers/      # Route controllers (auth, patient, doctor, views)
├── data/             # Seed data or static data sources
├── errors/           # Custom error handling classes
├── middlewares/      # Express middlewares (auth, validation, rate limiting)
├── models/           # Mongoose schemas (User, Patient, Doctor)
├── public/           # Static assets (CSS, JS, Images)
├── repositories/     # Database access layer
├── routes/           # Express routes definitions
├── services/         # Business logic layer
├── socket/           # Socket.io event handlers
├── utils/            # Helper functions
├── views/            # EJS templates for the frontend
├── app.js            # Application entry point
└── Dockerfile        # Docker configuration
```

## 🔐 Security Note

*   This project uses strict validation and sanitization.
*   Secrets (like the OpenAI API key) are stored and accessed exclusively on the server side to prevent client-side exposure.

## 📄 License

This project is licensed under the MIT License.
