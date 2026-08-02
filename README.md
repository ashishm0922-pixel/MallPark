<<<<<<< HEAD
# MallPark - Smart Mall Parking Management System

A parking management system for mall staff and customers, built with React (Vite), Bootstrap 5, React Bootstrap, React Router DOM, React Icons, and Chart.js. Data is stored locally (seeded from JSON, persisted in the browser's localStorage) — no backend required.

## Getting Started

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually http://localhost:5173).

To create a production build:

```bash
npm run build
npm run preview
```

## Demo Login

| Role  | Username | Password  |
|-------|----------|-----------|
| Admin | admin    | admin123  |
| Staff | staff    | staff123  |

## Features

- **Login/Logout** with protected dashboard routes (session stored in localStorage)
- **Dashboard**: total/available/occupied slots, today's vehicles, total revenue, EV parking count, recent exit activity
- **Parking Layout**: Basement, Ground Floor, Floor 1-3, each with slots color-coded Green (Available) / Red (Occupied) / Blue (Reserved) / Yellow (EV Charging). Click any slot for full details.
- **Vehicle Entry**: check a vehicle into any available slot, auto-stamped arrival time
- **Vehicle Search**: search by vehicle number or phone number (also available from the navbar search box)
- **Exit & Billing**: calculates duration and fee (₹40 first hour, ₹30 every additional hour), frees the slot, and generates a downloadable PDF receipt
- **Reports**: daily vehicles, monthly revenue, most-used floor, Occupied vs Available pie chart, floor-wise bar chart, 7-day revenue line chart, full history table, and "Export Excel" (parking_records.xlsx)
- **Dark mode** toggle (saved across sessions)

## Project Structure

```
src/
├── Components/     Navbar, Login, ParkingSlot, ParkingGrid, VehicleEntry,
│                   VehicleSearch, Billing, StatsCard, ProtectedRoute
├── Pages/          LoginPage, Dashboard, ParkingManagement, Reports
├── Data/           parkingData.json (seed slots + history), users.json
├── Utils/          feeCalculator.js, excelExport.js, pdfExport.js,
│                   storage.js, auth.js, useDarkMode.js
├── App.jsx, App.css, main.jsx
```

## Notes

- All data lives in the browser's localStorage after the first load (seeded from `Data/parkingData.json`). To reset demo data, clear your browser's localStorage for this site, or call `resetAllData()` from `src/Utils/storage.js`.
- Pricing logic lives in `src/Utils/feeCalculator.js` if you want to change the rates.
=======
# MallPark
A modern mall shopping web application built with React, featuring product browsing, category filtering, responsive UI, and an interactive shopping experience.
>>>>>>> e9bc45cf4ba038b10786afe4a601d4965d67d0d2
