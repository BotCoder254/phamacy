# BloodLife - Blood Donation Management System

A modern, full-stack blood donation management system built with React, Firebase, and Tailwind CSS.

## Features

- Beautiful and responsive UI with Tailwind CSS
- Smooth animations with Framer Motion
- Authentication with Firebase (Email/Password and Google Sign-in)
- Real-time statistics and updates
- User profiles and donation history
- Password reset functionality
- Mobile-friendly design

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Firebase account

## Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd blood-donation-system
```

2. Install dependencies:
```bash
npm install
```

3. Create a Firebase project and enable:
   - Authentication (Email/Password and Google Sign-in)
   - Firestore Database
   - Hosting

4. Create a `.env` file in the root directory and add your Firebase configuration:
```env
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_auth_domain
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_storage_bucket
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
```

5. Start the development server:
```bash
npm start
```

## Project Structure

```
src/
├── components/
│   ├── layouts/
│   │   ├── AuthLayout.js
│   │   └── MainLayout.js
├── contexts/
│   └── AuthContext.js
├── firebase/
│   └── config.js
├── pages/
│   ├── auth/
│   │   ├── Login.js
│   │   ├── Register.js
│   │   └── ForgotPassword.js
│   ├── LandingPage.js
│   ├── Dashboard.js
│   ├── Profile.js
│   └── Donations.js
├── App.js
├── index.js
└── index.css
```

## Available Scripts

- `npm start`: Runs the app in development mode
- `npm test`: Launches the test runner
- `npm run build`: Builds the app for production
- `npm run eject`: Ejects from Create React App

## Deployment

1. Build the project:
```bash
npm run build
```

2. Deploy to Firebase:
```bash
firebase deploy
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- [React](https://reactjs.org/)
- [Firebase](https://firebase.google.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/)
- [React Icons](https://react-icons.github.io/react-icons/)
