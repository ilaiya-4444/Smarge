# ⚡ Smarge EV Dashboard


A premium, full-stack EV Charging Station management dashboard built with React (Frontend) and Flask (Backend). This project features a Tesla-inspired UI with dynamic theme switching, role-based authentication, and **live real-time integration** with IoT charging hardware.

---

## ✨ Key Features

- **Multi-Role Authentication**: 
  - **User Login/Registration**: Supports entering a Username or scanning an RFID tag.
  - **Admin Login**: Secure access via Email/Password to view global system logs.
- **Real-Time IoT Synchronization**: The dashboard instantly updates the moment your hardware sends an RFID scan to the backend. No refreshing required.
- **Dynamic Energy Dashboard**:
  - Live session timer (`HH:MM:SS`) synced to the IoT hardware payload timestamp.
  - Real-time energy consumption calculations (`energy = duration * 0.5 kWh`).
  - Active charging status indicators (`relay: 1` = ON, `relay: 0` = OFF).
- **Stunning UI/UX**: Built with Tailwind CSS and Framer Motion, featuring glassmorphism, animated gradients, and seamless Dark/Light mode toggling.

---

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Recharts, Framer Motion, Lucide React
- **Backend**: Python, Flask, Flask-CORS
- **Database**: Local JSON storage (`rfid_log.json`) and Browser `localStorage`

---

## 🚀 Getting Started

Follow these instructions to get the full system running locally.

### Prerequisites
Make sure you have the following installed on your machine:
- [Node.js](https://nodejs.org/) (v16+)
- [Python](https://www.python.org/) (v3.8+)

---

### 1. Start the Backend (Flask)

The backend acts as the bridge between the IoT hardware and the web dashboard.

1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend

   ```
2. Install the required Python packages:
   ```bash
   pip install flask flask-cors
   ```
3. Run the Flask server:
   ```bash
   python app.py
   ```
4. The backend should now be running at `http://localhost:5000`.

---

### 2. Start the Frontend (React)

The frontend provides the user interface for both Admins and standard Users.

1. Open a **new, separate terminal** and navigate to the frontend folder:
   ```bash
   cd ev-dashboard

   ```
2. Install the Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and go to: `http://localhost:5174`

---

## 🧪 How to Test the Live IoT Integration

Once both servers are running, you can simulate an IoT hardware scan to watch the dashboard update in real-time.

### Step 1: Register and Login
1. Go to the web dashboard (`http://localhost:5174`).
2. Under the **User** tab, click **"Register Here"**.
3. Create a user. For example, enter the Username: **DHARSHAN**.
4. Log in using the name you just registered.

### Step 2: Send a Hardware Payload
Open a third terminal, or use a tool like Postman, to send a JSON payload to your running backend. This simulates your ESP32 or IoT device reading an RFID tag.

**Using cURL (Windows PowerShell):**
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/rfid" -Method POST -Headers @{"Content-Type"="application/json"} -Body '{"user": "DHARSHAN", "relay": 1, "time": "2026-05-04 20:16:43"}'
```

**Using cURL (Mac/Linux/Git Bash):**
```bash
curl -X POST http://localhost:5000/rfid \
-H "Content-Type: application/json" \
-d '{"user": "DHARSHAN", "relay": 1, "time": "2026-05-04 20:16:43"}'
```

### What Happens Next?
- **Relay = 1**: If the dashboard is open, you will instantly see a notification that the session started. The power graphs will animate, the Session Timer will begin ticking, and the Energy Consumed will accumulate!
- **Relay = 0**: Send the same payload but change `"relay": 0` to stop the session instantly.

---

## 📁 Project Structure

```text
Smarge_Dashboard/

├── backend/               # Flask API Server
│   ├── app.py             # Main Python server logic
│   └── data/              
│       └── rfid_log.json  # Live hardware payload database
└── ev-dashboard/          # React Web Application
    ├── src/
    │   ├── components/    # Reusable UI elements (Cards, Topbar, Gauges)
    │   ├── context/       # AppContext for Global State & Theming
    │   ├── pages/         # Dashboard, Login, Admin, Analytics
    │   └── services/      # Axios API calls to the Flask backend
    ├── index.css          # Core CSS and Theme Variable definitions
    └── tailwind.config.js # Tailwind color mappings
```
