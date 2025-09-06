import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MenuItemComponent, { MenuItem } from './MenuItemComponent';
import { useTheme } from '../contexts/ThemeContext';

interface MenuSectionProps {
  title: string;
  items: MenuItem[];
  language: 'en' | 'bn';
}

const MenuSection: React.FC<MenuSectionProps> = ({ title, items, language }) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>
        {items.map((item, index) => (
          <MenuItemComponent
            key={item.id}
            item={item}
            language={language}
            isLast={index === items.length - 1}
          />
        ))}
      </View>
    </View>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.foreground,
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  sectionContent: {
    backgroundColor: colors.card,
    marginHorizontal: 16,
    borderRadius: 12,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
});

export default MenuSection;
