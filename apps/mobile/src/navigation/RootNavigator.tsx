import React from 'react';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useHydrateApp, useOnboardingState, useTheme, useTranslation } from '../hooks/useAppPreferences';
import { SplashScreen } from '../features/onboarding/SplashScreen';
import { LanguageSelectionScreen } from '../features/onboarding/LanguageSelectionScreen';
import { AppearanceSelectionScreen } from '../features/onboarding/AppearanceSelectionScreen';
import { WelcomeScreen } from '../features/onboarding/WelcomeScreen';
import { GuidedTourScreen } from '../features/onboarding/GuidedTourScreen';
import { DashboardScreen } from '../features/dashboard/DashboardScreen';
import { CameraScreen } from '../features/camera/CameraScreen';
import { WatermarkDesignerScreen } from '../features/watermark/WatermarkDesignerScreen';
import { GalleryScreen } from '../features/gallery/GalleryScreen';
import { SettingsScreen } from '../features/settings/SettingsScreen';
import { TabIcon } from '../components/TabIcon';

const Tab = createBottomTabNavigator();

export function RootNavigator() {
  const ready = useHydrateApp();
  const onboarding = useOnboardingState();
  const { tokens } = useTheme();
  const { t } = useTranslation();

  if (!ready || onboarding.currentStep === 'splash') {
    return <SplashScreen />;
  }

  if (onboarding.currentStep === 'language') {
    return <LanguageSelectionScreen />;
  }

  if (onboarding.currentStep === 'appearance') {
    return <AppearanceSelectionScreen />;
  }

  if (onboarding.currentStep === 'welcome') {
    return <WelcomeScreen />;
  }

  if (onboarding.currentStep === 'tour') {
    return <GuidedTourScreen />;
  }

  const navTheme = tokens.scheme === 'dark' ? DarkTheme : DefaultTheme;

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: tokens.navBg,
            borderTopColor: tokens.navBorder,
          },
          tabBarActiveTintColor: tokens.brandPrimary,
          tabBarInactiveTintColor: tokens.textSecondary,
        }}
      >
        <Tab.Screen
          name="Home"
          options={{
            title: t('nav.home'),
            tabBarIcon: ({ color, size }) => <TabIcon name="home" color={color} size={size} />,
          }}
        >
          {({ navigation }) => (
            <DashboardScreen
              onOpenCamera={() => navigation.navigate('Camera')}
              onOpenGallery={() => navigation.navigate('Gallery')}
              onOpenTemplates={() => navigation.navigate('Templates')}
              onOpenSettings={() => navigation.navigate('Settings')}
            />
          )}
        </Tab.Screen>
        <Tab.Screen
          name="Camera"
          component={CameraScreen}
          options={{
            title: t('nav.camera'),
            tabBarIcon: ({ color, size }) => <TabIcon name="camera" color={color} size={size} />,
          }}
        />
        <Tab.Screen
          name="Templates"
          component={WatermarkDesignerScreen}
          options={{
            title: t('nav.templates'),
            tabBarIcon: ({ color, size }) => <TabIcon name="templates" color={color} size={size} />,
          }}
        />
        <Tab.Screen
          name="Gallery"
          component={GalleryScreen}
          options={{
            title: t('nav.gallery'),
            tabBarIcon: ({ color, size }) => <TabIcon name="gallery" color={color} size={size} />,
          }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            title: t('nav.settings'),
            tabBarIcon: ({ color, size }) => <TabIcon name="settings" color={color} size={size} />,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
