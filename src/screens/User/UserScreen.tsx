import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import ProfileHeader from '../../components/ProfileHeader';
import MenuSection from '../../components/MenuSection';
import LogoutButton from '../../components/LogoutButton';
import ThemeModal from '../../components/ThemeModal';
import LanguageModal from '../../components/LanguageModal';
import { MenuSectionSkeleton } from '../../components/Skeleton';
import { useUserProfile } from '../../utils/useUserProfile';
import { useTheme } from '../../contexts/ThemeContext';

const UserScreen = () => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const {
    user,
    loading,
    language,
    translations,
    handleAddPhoto,
    handleLogout,
    accountMenuItems,
    shoppingMenuItems,
    supportMenuItems,
    languageModalVisible,
    themeModalVisible,
    setLanguageModalVisible,
    setThemeModalVisible,
    handleLanguageSelect,
    handleThemeSelect,
    refreshProfile
  } = useUserProfile();

  const styles = createStyles(colors);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshProfile();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        bounces={true}
        bouncesZoom={false}
        alwaysBounceVertical={true}
        decelerationRate="normal"
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior="automatic"
        removeClippedSubviews={true}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        <ProfileHeader 
          user={user} 
          loading={loading}
          onAddPhoto={handleAddPhoto} 
          translations={translations} 
        />

        {loading ? (
          <>
            <MenuSectionSkeleton itemCount={3} />
            <MenuSectionSkeleton itemCount={4} />
            <MenuSectionSkeleton itemCount={2} />
          </>
        ) : (
          <>
            <MenuSection 
              title={translations.account} 
              items={accountMenuItems} 
              language={language} 
            />
            
            <MenuSection 
              title={translations.shopping} 
              items={shoppingMenuItems} 
              language={language} 
            />
            
            <MenuSection 
              title={translations.support} 
              items={supportMenuItems} 
              language={language} 
            />
          </>
        )}

        {!loading && (
          <LogoutButton 
            onPress={handleLogout} 
            text={translations.logout} 
          />
        )}
        
        <View style={{ height: Math.max(insets.bottom, 20) }} />
      </ScrollView>

      <ThemeModal
        visible={themeModalVisible}
        onClose={() => setThemeModalVisible(false)}
        onThemeSelect={handleThemeSelect}
      />

      <LanguageModal
        visible={languageModalVisible}
        onClose={() => setLanguageModalVisible(false)}
        onLanguageSelect={handleLanguageSelect}
      />
    </SafeAreaView>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
});

export default UserScreen;
