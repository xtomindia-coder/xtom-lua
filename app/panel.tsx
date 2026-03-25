import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';

type TabType = 'XTOM' | 'Aimbot' | 'Visuals' | 'Misc';

export default function PanelScreen() {
  const [activeTab, setActiveTab] = useState<TabType>('XTOM');
  const router = useRouter();
  const { logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/login');
        },
      },
    ]);
  };

  const showPurchaseMessage = () => {
    Alert.alert(
      '⚠️ Purchase Expired',
      'Your purchase has ended. Please buy another pack to continue using this feature.',
      [{ text: 'OK', style: 'default' }]
    );
  };

  const renderXTOMTab = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="settings-outline" size={20} color="#FF3B30" />
          <Text style={styles.sectionTitle}>Main Settings</Text>
        </View>

        <FeatureButton title="Enable XTOM" onPress={showPurchaseMessage} />
        <FeatureButton title="Auto Configuration" onPress={showPurchaseMessage} />
        <FeatureButton title="Performance Mode" onPress={showPurchaseMessage} />
        <FeatureButton title="Advanced Settings" onPress={showPurchaseMessage} />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="shield-checkmark-outline" size={20} color="#FF3B30" />
          <Text style={styles.sectionTitle}>Protection</Text>
        </View>

        <FeatureButton title="Anti-Detection" onPress={showPurchaseMessage} />
        <FeatureButton title="Safe Mode" onPress={showPurchaseMessage} />
        <FeatureButton title="Stealth Mode" onPress={showPurchaseMessage} />
      </View>
    </ScrollView>
  );

  const renderAimbotTab = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="target-outline" size={20} color="#FF3B30" />
          <Text style={styles.sectionTitle}>Aimbot</Text>
        </View>

        <FeatureButton title="Enable Aimbot" onPress={showPurchaseMessage} />
        <FeatureButton title="Target Aimbot - Head" onPress={showPurchaseMessage} />
        <FeatureButton title="Draw FOV" onPress={showPurchaseMessage} />
        <FeatureButton title="Target NPC" onPress={showPurchaseMessage} />
        <FeatureButton title="Visible Check" onPress={showPurchaseMessage} />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="eye-off-outline" size={20} color="#FF3B30" />
          <Text style={styles.sectionTitle}>Silent Aim</Text>
        </View>

        <FeatureButton title="Ignore Knocked Targets" onPress={showPurchaseMessage} />
        <FeatureButton title="Ignore Invisible Targets" onPress={showPurchaseMessage} />
        <FeatureButton title="Force Lock" onPress={showPurchaseMessage} />
        <FeatureButton title="Change FOV Color" onPress={showPurchaseMessage} />
      </View>
    </ScrollView>
  );

  const renderVisualsTab = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="eye-outline" size={20} color="#FF3B30" />
          <Text style={styles.sectionTitle}>Visual Features</Text>
        </View>

        <FeatureButton title="ESP" onPress={showPurchaseMessage} />
        <FeatureButton title="Player ESP" onPress={showPurchaseMessage} />
        <FeatureButton title="Health Bars" onPress={showPurchaseMessage} />
        <FeatureButton title="Distance Display" onPress={showPurchaseMessage} />
        <FeatureButton title="Box ESP" onPress={showPurchaseMessage} />
        <FeatureButton title="Skeleton ESP" onPress={showPurchaseMessage} />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="color-palette-outline" size={20} color="#FF3B30" />
          <Text style={styles.sectionTitle}>Colors</Text>
        </View>

        <FeatureButton title="Customize ESP Colors" onPress={showPurchaseMessage} />
        <FeatureButton title="Theme Settings" onPress={showPurchaseMessage} />
      </View>
    </ScrollView>
  );

  const renderMiscTab = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="options-outline" size={20} color="#FF3B30" />
          <Text style={styles.sectionTitle}>Miscellaneous</Text>
        </View>

        <FeatureButton title="Speed Hack" onPress={showPurchaseMessage} />
        <FeatureButton title="No Recoil" onPress={showPurchaseMessage} />
        <FeatureButton title="Rapid Fire" onPress={showPurchaseMessage} />
        <FeatureButton title="Infinite Ammo" onPress={showPurchaseMessage} />
        <FeatureButton title="Jump Hack" onPress={showPurchaseMessage} />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="information-circle-outline" size={20} color="#FF3B30" />
          <Text style={styles.sectionTitle}>Information</Text>
        </View>

        <FeatureButton title="About" onPress={showPurchaseMessage} />
        <FeatureButton title="Updates" onPress={showPurchaseMessage} />
        <FeatureButton title="Support" onPress={showPurchaseMessage} />
      </View>
    </ScrollView>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'XTOM':
        return renderXTOMTab();
      case 'Aimbot':
        return renderAimbotTab();
      case 'Visuals':
        return renderVisualsTab();
      case 'Misc':
        return renderMiscTab();
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.warningIcon}>
            <Ionicons name="warning" size={20} color="#FF3B30" />
          </View>
          <Text style={styles.headerTitle}>Xtom Lua V4.0 - AI Panel</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={handleLogout}>
            <Ionicons name="close" size={28} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <Tab
          title="V XTOM"
          active={activeTab === 'XTOM'}
          onPress={() => setActiveTab('XTOM')}
        />
        <Tab
          title="Aimbot"
          icon="crosshair"
          active={activeTab === 'Aimbot'}
          onPress={() => setActiveTab('Aimbot')}
        />
        <Tab
          title="Visuals"
          icon="eye"
          active={activeTab === 'Visuals'}
          onPress={() => setActiveTab('Visuals')}
        />
        <Tab
          title="Misc"
          icon="settings"
          active={activeTab === 'Misc'}
          onPress={() => setActiveTab('Misc')}
        />
      </View>

      {/* Content */}
      {renderContent()}
    </View>
  );
}

const Tab = ({
  title,
  icon,
  active,
  onPress,
}: {
  title: string;
  icon?: string;
  active: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    style={[styles.tab, active && styles.tabActive]}
    onPress={onPress}
  >
    {icon && <Ionicons name={icon as any} size={18} color={active ? '#FF3B30' : '#888'} />}
    <Text style={[styles.tabText, active && styles.tabTextActive]}>{title}</Text>
    {active && <View style={styles.tabIndicator} />}
  </TouchableOpacity>
);

const FeatureButton = ({
  title,
  onPress,
}: {
  title: string;
  onPress: () => void;
}) => (
  <TouchableOpacity style={styles.featureButton} onPress={onPress}>
    <Text style={styles.featureButtonText}>{title}</Text>
    <View style={styles.toggle}>
      <View style={styles.toggleKnob} />
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 12,
    backgroundColor: '#151515',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 16,
  },
  warningIcon: {
    marginRight: 8,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    flex: 1,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#151515',
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 6,
    position: 'relative',
  },
  tabActive: {},
  tabText: {
    color: '#888',
    fontSize: 13,
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#FF3B30',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#FF3B30',
  },
  tabContent: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  sectionTitle: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: 'bold',
  },
  featureButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  featureButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
  },
  toggle: {
    width: 50,
    height: 28,
    backgroundColor: '#2a2a2a',
    borderRadius: 14,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toggleKnob: {
    width: 22,
    height: 22,
    backgroundColor: '#FF3B30',
    borderRadius: 11,
  },
});
