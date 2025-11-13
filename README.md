# Demo Video Calling App

A modern React Native video calling application built with Agora SDK, featuring real-time video and audio communication with a beautiful, gradient-based UI.

## Features

- 🎥 **Real-time Video Calls** - High-quality video communication using Agora RTC SDK
- 🎤 **Audio Controls** - Mute/unmute audio with easy-to-use controls
- 📹 **Video Controls** - Toggle video on/off during calls
- 🔄 **Camera Switching** - Switch between front and back cameras
- 👥 **Multi-participant Support** - Join calls with multiple participants
- 📊 **Network Stats** - Real-time display of network quality and statistics
- ⏱️ **Call Duration** - Track call duration in real-time
- 🔐 **Permission Management** - Automatic handling of camera and microphone permissions
- 🌓 **Dark Mode Support** - Beautiful dark-themed UI with gradient backgrounds
- 📱 **Cross-platform** - Works on both iOS and Android

## Tech Stack

- **React Native** 0.82.1
- **TypeScript** 5.8.3
- **Agora SDK** (`react-native-agora` 4.5.3)
- **React Navigation** 7.x - Native stack navigation
- **React Native Gesture Handler** - Touch handling
- **React Native Reanimated** - Smooth animations
- **React Native Linear Gradient** - Beautiful gradient UI elements
- **React Native Permissions** - Permission management
- **React Native Safe Area Context** - Safe area handling

## Prerequisites

Before you begin, ensure you have:

- **Node.js** >= 20 (see `package.json` engines)
- **React Native development environment** set up
  - For iOS: Xcode, CocoaPods
  - For Android: Android Studio, JDK
- **Agora Account** - Sign up at [Agora.io](https://www.agora.io/) to get your App ID
- **Agora App ID** - Required for video calling functionality
- **Agora Token** (optional) - Required for production or if token authentication is enabled

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd DemoVideoCalling
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Install iOS dependencies** (iOS only)
   ```bash
   cd ios
   bundle install
   bundle exec pod install
   cd ..
   ```

## Configuration

### Step 1: Get Agora Credentials

1. Sign up for a free account at [Agora.io](https://www.agora.io/)
2. Create a new project in the Agora Console
3. Copy your **App ID** and **App Certificate** (if using tokens)

### Step 2: Configure Environment Variables

Edit `src/utils/constants.ts` and update the following:

```typescript
export const AGORA_APP_ID = 'YOUR_AGORA_APP_ID';
export const AGORA_CHANNEL_NAME = 'your-channel-name'; // Optional
export const AGORA_TOKEN = 'your-token'; // Optional, required for production
export const LOCAL_UID = 0; // Optional, 0 for auto-assignment
```

**Or** set environment variables:

```bash
export AGORA_APP_ID='your-app-id'
export AGORA_CHANNEL_NAME='your-channel-name'
export AGORA_TOKEN='your-token'
export AGORA_LOCAL_UID='0'
```

### Step 3: Configure Permissions

#### iOS (`ios/DemoVideoCalling/Info.plist`)

Add the following keys if not already present:

```xml
<key>NSCameraUsageDescription</key>
<string>We need access to your camera for video calls</string>
<key>NSMicrophoneUsageDescription</key>
<string>We need access to your microphone for video calls</string>
```

#### Android (`android/app/src/main/AndroidManifest.xml`)

Permissions should be automatically added by the Agora SDK. Ensure these are present:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.INTERNET" />
```

## Usage

### Start Metro Bundler

```bash
npm start
# or
yarn start
```

### Run on Android

```bash
npm run android
# or
yarn android
```

### Run on iOS

```bash
npm run ios
# or
yarn ios
```

### Using the App

1. **Launch the app** - The app will initialize the Agora engine and request permissions
2. **Grant Permissions** - Allow camera and microphone access when prompted
3. **Join a Channel** - Tap the "Join" button to connect to the video call channel
4. **Invite Others** - Share the channel name with others to join the same call
5. **Control the Call**:
   - **Mute/Unmute Audio** - Toggle microphone
   - **Show/Hide Video** - Toggle camera
   - **Switch Camera** - Switch between front and back cameras
   - **End Call** - Leave the channel

## Project Structure

```
DemoVideoCalling/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ControlButton.tsx    # Call control buttons
│   │   └── InfoChip.tsx         # Information display chips
│   ├── manager/             # Business logic
│   │   └── CallManager.ts       # Agora SDK wrapper and state management
│   ├── navigation/          # Navigation setup
│   │   └── AppNavigator.tsx     # Main navigation configuration
│   ├── permissions/         # Permission handling
│   │   └── index.ts             # Agora permission utilities
│   ├── screens/             # App screens
│   │   └── CallScreen.tsx       # Main video calling screen
│   └── utils/               # Utility functions
│       ├── callUtils.ts         # Call-related utilities
│       └── constants.ts         # App configuration constants
├── android/                 # Android native code
├── ios/                     # iOS native code
├── App.tsx                  # Root component
└── package.json
```

## Key Components

### CallManager

Singleton class that manages the Agora RTC engine lifecycle:
- Engine initialization and configuration
- Channel joining/leaving
- Audio/video controls
- State management and event handling
- Network statistics tracking

### CallScreen

Main UI component featuring:
- Video canvas for local and remote participants
- Control buttons for call management
- Real-time network quality indicators
- Call duration display
- Permission status indicators

### Permission Handling

Automated permission management for:
- Camera access
- Microphone access
- Bluetooth (optional, for audio routing)

## Video Configuration

The app uses the following default video settings:

- **Resolution**: 1280x720 (720p)
- **Frame Rate**: 30 FPS
- **Bitrate**: 1500 kbps
- **Orientation**: Adaptive
- **Quality Preference**: Maintain Quality

These can be customized in `src/utils/callUtils.ts` by modifying the `buildEncoderConfig` function.

## Troubleshooting

### Common Issues

#### "Missing Agora App ID" Error
- Ensure `AGORA_APP_ID` is set in `src/utils/constants.ts` or as an environment variable
- Verify the App ID is correct from your Agora Console

#### Permission Denied
- On iOS: Check `Info.plist` has proper permission descriptions
- On Android: Verify permissions in `AndroidManifest.xml`
- Go to device Settings and manually grant permissions if needed

#### Can't See Remote Video
- Verify both devices are using the same channel name
- Check network connectivity
- Ensure the remote user has granted camera permissions
- Verify token (if required) is valid and not expired

#### Audio Issues
- Check microphone permissions
- Ensure device volume is not muted
- Verify Bluetooth permissions if using Bluetooth audio devices

#### Build Errors

**iOS:**
```bash
cd ios
bundle exec pod install
cd ..
```

**Android:**
```bash
cd android
./gradlew clean
cd ..
```

### Debugging

Enable React Native debugging:
- **Android**: Press `Ctrl+M` (Windows/Linux) or `Cmd+M` (macOS) and select "Debug"
- **iOS**: Press `Cmd+D` in simulator and select "Debug"

Check Agora logs:
- Agora SDK logs are automatically captured in React Native logs
- Use `react-native log-android` or `react-native log-ios` for platform-specific logs

## Development

### Available Scripts

- `npm start` - Start Metro bundler
- `npm run android` - Run on Android
- `npm run ios` - Run on iOS
- `npm test` - Run tests
- `npm run lint` - Run ESLint

### Testing

Run the test suite:
```bash
npm test
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is private. All rights reserved.

## Resources

- [Agora Documentation](https://docs.agora.io/)
- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [React Navigation Documentation](https://reactnavigation.org/)

## Support

For issues related to:
- **Agora SDK**: [Agora Developer Community](https://www.agora.io/en/community/)
- **React Native**: [React Native Community](https://github.com/react-native-community)
- **This Project**: Open an issue in this repository

---

Built with ❤️ using React Native and Agora SDK
