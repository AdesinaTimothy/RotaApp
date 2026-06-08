import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BRAND } from '@/constants/shiftColors';

const USER_KEY = '@logged_in_user';

export default function Index() {
  const [target, setTarget] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(USER_KEY).then(val => {
      setTarget(val ? '/(tabs)/home' : '/login');
    });
  }, []);

  if (!target) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: BRAND.darkest }}>
        <ActivityIndicator color="#fff" />
      </View>
    );
  }

  return <Redirect href={target as any} />;
}
