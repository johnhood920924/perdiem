# Per Diem Frontend Application

This is a React Native application built with Expo, implementing user authentication and other features for the Per Diem platform.

## Demo

Watch a walkthrough of the application features:
[Application Demo Video](https://www.loom.com/share/0ab9c92c9b1a44a19fa0deefc3ff6036?sid=afaf5fea-061c-4fe2-9b51-08a81cfc8f46)

## Setup and Run Instructions

1. Clone the repository and navigate to the frontend directory:

   ```bash
   git clone https://github.com/johnhood920924/perdiem.git
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Set up environment variables:

   ```bash
   cp .env.example .env
   ```

   Then edit `.env` with your Firebase configuration values.

4. Set up iOS dependencies:

   ```bash
   cd ios
   pod install
   cd ..
   ```

5. Start the development server:

   ```bash
   npm start
   ```

6. Run on specific platforms:

   ```bash
   # For iOS
   npm run ios

   # For Android
   npm run android

   # For web
   npm run web
   ```

## Technical Requirements

- Node.js (v18 or higher recommended)
- iOS Development:
  - macOS
  - Xcode (latest version)
  - CocoaPods
- Android Development:
  - Android Studio
  - Java Development Kit (JDK)

## Features

- User Authentication with Firebase
- Google Sign-in Integration
- Secure API Client Implementation
- Responsive UI with React Native
- Cross-platform Support (iOS, Android, Web)

## Assumptions and Limitations

1. Backend API:

   - Assumes a REST API running at `http://127.0.0.1:3000`
   - Requires proper CORS configuration for web deployment

2. Authentication:

   - Firebase configuration required
   - Google Sign-in credentials needed
   - Limited to supported authentication providers

3. Platform Support:
   - Primary focus on iOS development
   - Android implementation may require additional configuration
   - Web support is experimental

## Development Approach

1. Architecture:

   - Used Expo for rapid development and cross-platform support
   - Implemented file-based routing with Expo Router
   - Separated concerns into services, components, and hooks

2. Authentication:

   - Firebase integration for secure authentication
   - Token-based API authentication
   - Secure storage for user credentials

3. Code Organization:

   - Components: Reusable UI elements
   - Services: API and authentication logic
   - Hooks: Custom React hooks for shared functionality
   - Context: Global state management

4. Security:
   - Secure storage for sensitive data
   - Token-based API authentication
   - Environment-specific configurations

## Known Issues and Future Improvements

1. Error Handling:

   - Implement comprehensive error boundaries
   - Add better network error handling

2. Testing:

   - Add unit tests for components and services
   - Implement E2E testing

3. Performance:
   - Optimize image loading and caching
   - Implement lazy loading for routes

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request
