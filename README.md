# Full-Stack Uber Clone (Hubli, Karnataka)

This is a complete, real-time, premium full-stack Uber Clone developed as a college class project. It contains a rider web application, a driver partner web application, and a central API server that manages states and facilitates real-time data sync via Socket.io.

---

## 🛠️ Technology Stack
* **Frontend (Rider & Driver App)**: React, Redux Toolkit (state management), Socket.io-client (real-time telemetry), Leaflet / OpenStreetMap (interactive map visuals), Bootstrap 5 (grid layout) & Custom glassmorphic dark-mode CSS styling.
* **Backend**: Node.js, Express.js, MongoDB (Mongoose schemas), JWT (JSON Web Tokens), bcryptjs (password security), Socket.io (WebSocket event routing).
* **Location & Map Data**: Centered in **Hubli, Karnataka** with interactive coordinates for major landmarks.

---

## 🗺️ Project Structure
```
uber_clone/
├── backend/            # Express, MongoDB, Socket.io Server
├── rider-app/          # React + Redux Rider client (Port 3000)
├── driver-app/         # React + Redux Driver Partner client (Port 3001)
├── package.json        # Root script runner (concurrent startup)
└── README.md           # Documentation
```

---

## 🚀 How to Run the Project

### Prerequisites
1. **Node.js** (v16+ recommended)
2. **MongoDB** (Ensure MongoDB Compass/Server is running locally on your computer at the default port `27017`).

### Step 1: Install Dependencies
Open a command prompt/terminal at the root directory (`uber_clone/`) and run the following command to install packages for the root workspace, the backend, the rider app, and the driver app all at once:
```bash
npm run install-all
```

### Step 2: Start All Services
From the root directory, run the following command to start the API server, Rider app, and Driver app concurrently:
```bash
npm run dev
```
Once started, the apps will open in your browser at:
* **Rider Dashboard**: [http://localhost:3000](http://localhost:3000)
* **Driver Partner Dashboard**: [http://localhost:3001](http://localhost:3001)
* **Express API Server**: [http://localhost:5000](http://localhost:5000)

---

## 🧪 End-to-End Test Workflow

To see the real-time websocket integrations and visual map simulations in action, follow these steps:

1. **Start the applications**: Run `npm run dev` at the root directory.
2. **Open Rider App**: Open [http://localhost:3000](http://localhost:3000) and click **Create an Account** to register a new rider. Log in with your new rider account.
3. **Open Driver App**: In a separate browser window (e.g. Chrome Incognito or Microsoft Edge), open [http://localhost:3001](http://localhost:3001) and click **Register as Driver**. Put in your vehicle number (e.g., `KA-25-M-1234`) and register. Log in.
4. **Set Driver Online**: In the Driver dashboard, toggle the availability switch to **Online**. You will see a pulsing "Waiting for riders..." radar.
5. **Book a Ride (Rider)**:
   * Go back to the Rider window.
   * Start typing in **PICKUP ADDRESS** (e.g. type `Chennamma` or `Unkal` or `KLE`). Select a location from the autocomplete dropdown (e.g., `Rani Chennamma Circle, Hubli Center`).
   * Do the same for **DESTINATION ADDRESS** (e.g., select `Unkal Lake & Park`).
   * You will see the route drawn on the map, the distance calculated, and pricing for UberGo, UberXL, and Auto.
   * Click **Request Uber Clone**. The rider screen will show a pulsing searching animation.
6. **Accept Ride (Driver)**:
   * Instantly in the Driver window, you will see a card appear in the requests list showing the rider's name, coordinates, and fare.
   * Click **Accept Ride**.
7. **Real-time Tracking**:
   * On the Rider's screen, a popup will notify them that the driver has accepted the ride.
   * The Driver's name, phone, and vehicle details will appear on the Rider's active ride panel.
   * A **blue vehicle marker** representing the driver will appear on both maps and begin driving towards the pickup point in real time.
8. **Start & Complete Ride**:
   * Once the driver arrives at the pickup point, the driver clicks **Start Ride**.
   * The Rider's screen instantly updates to "Trip in Progress" and the vehicle marker starts driving towards the destination.
   * When the driver reaches the destination, they click **Complete Ride**.
   * The Rider's screen flashes a celebration popup confirming arrival and final fare payment. The driver becomes available for new bookings!
