# Component Structure Documentation

## Refactored HomeScreen Components

The large HomeScreen.tsx file has been successfully split into smaller, reusable components for better maintainability and organization.

### 📁 File Structure

```
src/
├── components/
│   ├── SearchBar.tsx           # Search input with AI search button
│   ├── AISearchModal.tsx       # Voice & image search modal
│   └── ProductGrid.tsx         # Product display grid
└── screens/
    └── Home/
        └── HomeScreen.tsx      # Main home screen container
```

### 🔧 Component Breakdown

#### 1. **SearchBar.tsx**
- **Purpose**: Handles search input and AI search trigger
- **Features**:
  - Search input field with icon
  - Purple gradient AI search button (scan icon)
  - Notification button
- **Props**:
  - `searchQuery: string`
  - `onSearchChange: (query: string) => void`
  - `onAISearchPress: () => void`

#### 2. **AISearchModal.tsx**
- **Purpose**: Modal for AI-powered search options
- **Features**:
  - Voice search with microphone icon
  - Image search with camera icon
  - Beautiful gradient buttons
  - Alert dialogs for user feedback
- **Props**:
  - `visible: boolean`
  - `onClose: () => void`

#### 3. **ProductGrid.tsx**
- **Purpose**: Displays products in a responsive grid layout
- **Features**:
  - Two-column grid layout
  - Product cards with images, names, and prices
  - Touch interactions for product selection
- **Props**:
  - `products: Product[]`
  - `onProductPress: (product: Product) => void`

#### 4. **HomeScreen.tsx** (Refactored)
- **Purpose**: Main container orchestrating all components
- **Features**:
  - State management for products and search
  - API calls and error handling
  - Component composition and data flow
  - Loading and error states

### 🎯 Benefits of Component Separation

1. **Maintainability**: Each component has a single responsibility
2. **Reusability**: Components can be used in other screens
3. **Testing**: Easier to unit test individual components
4. **Code Organization**: Cleaner, more readable codebase
5. **Performance**: Better optimization opportunities
6. **Collaboration**: Multiple developers can work on different components

### 🔄 Data Flow

```
HomeScreen (State Management)
    ↓ (search props)
SearchBar → onAISearchPress() → HomeScreen
    ↓ (modal state)
AISearchModal ← visible/onClose ← HomeScreen
    ↓ (products data)
ProductGrid ← products/onProductPress ← HomeScreen
```

### 💡 Usage Example

```tsx
// In HomeScreen.tsx
<SearchBar
  searchQuery={searchQuery}
  onSearchChange={handleSearchChange}
  onAISearchPress={handleAISearchPress}
/>

<ProductGrid
  products={transformedProducts}
  onProductPress={handleProductPress}
/>

<AISearchModal
  visible={isAIModalVisible}
  onClose={handleCloseAIModal}
/>
```

All components maintain the same beautiful design and functionality while being properly separated for better code organization!
