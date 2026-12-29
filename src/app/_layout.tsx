import { Drawer } from 'expo-router/drawer';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Menu } from '@/components/menu';
import { Topbar } from '@/components/topbar';
import { FALLBACK_REGISTRY, loadRegistry } from '@/core/registry';
import { colors } from '@/core/theme';
import { warmUpBackend } from '@/score-manager/api';

/** The shell: top bar, side menu from the registry, and the pages. */
export default function Shell() {
  const [microFrontends, setMicroFrontends] = useState(FALLBACK_REGISTRY);

  useEffect(() => {
    warmUpBackend();
    void loadRegistry().then((live) => live && setMicroFrontends(live));
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Drawer
        // hidden pages keep their state, but their animations stop
        activityEnabled
        backBehavior="history"
        drawerContent={({ navigation }) => <Menu microFrontends={microFrontends} onClose={() => navigation.closeDrawer()} />}
        screenOptions={{
          header: ({ navigation }) => <Topbar onMenu={() => navigation.openDrawer()} />,
          drawerStyle: { width: 280, backgroundColor: colors.surface },
        }}
      >
        <Drawer.Screen name="index" options={{ title: 'NextNStream' }} />
        <Drawer.Screen name="score-manager" options={{ title: 'Score Manager · NextNStream' }} />
        <Drawer.Screen name="observability" options={{ title: 'Observability · NextNStream' }} />
        <Drawer.Screen name="cv" options={{ title: 'CV · Andrea Ciccotta · NextNStream' }} />
        <Drawer.Screen name="contacts" options={{ title: 'Contacts · NextNStream' }} />
        <Drawer.Screen name="privacy" options={{ title: 'Privacy · NextNStream' }} />
        <Drawer.Screen name="+not-found" options={{ title: 'Page not found · NextNStream' }} />
      </Drawer>
    </>
  );
}
