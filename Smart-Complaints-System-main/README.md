# Smart Complaints Management System (SCMS) 🦾

A professional-grade, high-performance web application designed to streamline student grievances and administrative resolutions. Built with a focus on "Precision Utility," the system features a sleek dark mode, real-time analytics, and automated SLA tracking.

## 🚀 Tech Stack

- **Frontend**: React.js, TailwindCSS (Vanilla CSS logic), Lucide Icons
- **Backend**: Node.js, Express.js
- **Database**: MySQL (Sequelize ORM)
- **Authentication**: JSON Web Token (JWT) with Role-Based Access Control (RBAC)
- **State Management**: React Context API (Auth & Theme)

---

## 🛠️ Key Features

### For Students
- **Smart Submission**: Multi-step complaint forms with image attachment support.
- **Progress Tracking**: Real-time status updates and SLA deadline visualization.
- **Notification Inbox**: Internal alerts for every status change or administrative remark.
- **Theme Choice**: Seamless toggle between sleek Light and professional Dark modes.

### For Admins
- **Operational Dashboard**: High-level metrics for resolution rates and category distribution.
- **Bulk Operations**: One-click resolution or rejection for multiple cases.
- **AI-Powered Insights**: Dynamic suggestions for staff allocation based on traffic spikes.
- **SLA Management**: Visual indicators for urgent cases approaching or exceeding 48-hour deadlines.

---

## 🗺️ User Flow

1.  **Authentication**: Users sign up/log in; the system identifies roles (Student/Admin).
2.  **Submission**: Students raise a complaint (Category, Title, Image). SLA starts counting down (48 hrs).
3.  **Alerting**: Admins receive an internal notification of a "New Case."
4.  **Action**: Admin reviews the case, assigns it to a department (IT, Hostel, Academic), and updates the status.
5.  **Resolution**: Students are notified of the resolution/remark and can withdraw pending cases if needed.

---

## 📐 System Design & Scalability

### Architectural Approach
- **Modular Backend**: Separate routes, controllers, and models for easy maintenance.
- **Database Persistence**: Relational schema ensures data integrity for complaints, user logs, and notifications.
- **Stateless Auth**: JWT ensures the backend remains horizontally scalable across multiple server instances.

### Future Scalability Aspects
1.  **Global Search (Elasticsearch)**: Implement full-text search as data grows to millions of records.
2.  **Real-time Sockets (Socket.io)**: Move from polling/internal notifications to instant push notifications.
3.  **Microservices**: Decouple the "Notification System" and "Image Processing" into separate services for better resource isolation.
4.  **Cloud Storage (AWS S3)**: Move local `uploads/` folder to cloud buckets for high availability.

---

## 📦 Local Installation

```bash
# Clone the repository
git clone <your-repo-url>

# Backend Setup
cd backend
npm install
# Configure your .env file (DB_HOST, DB_USER, etc.)
npm run dev

# Frontend Setup
cd frontend
npm install
npm run dev
```
