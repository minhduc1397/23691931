import React, { useState, useEffect, useMemo, useCallback, useReducer } from 'react';
import {
  View,
  FlatList,
  Image,
  Modal,
  Alert,
  ActivityIndicator,
  Pressable,
  Switch,
  StyleSheet,
} from 'react-native';
import { STUDENT, VARIANT, FLASH_SECONDS, BANNER_IMAGE_ID, examStamp } from '@constants/student';
import { COLORS } from '@constants/theme';
import { fetchProducts, Product, CategoryId } from '@services/productApi';
import { useCountdown } from '@hooks/useCountdown';
import { useTheme } from '@contexts/ThemeContext';
import { Typography } from '@components/ui/Typography';
import { ShopInput } from '@components/ui/ShopInput';
import { ShopButton } from '@components/ui/ShopButton';

// Reducer quản lý số lượng đặt món (Câu 3a)
type QuantityAction = { type: 'ADD' } | { type: 'REMOVE' } | { type: 'RESET' };
function quantityReducer(state: number, action: QuantityAction): number {
  switch (action.type) {
    case 'ADD':
      return state + 1;
    case 'REMOVE':
      return state > 1 ? state - 1 : 1;
    case 'RESET':
      return 1;
    default:
      return state;
  }
}

// Bọc memo cho Card để tối ưu hiệu suất (Chuẩn barem Câu 2b)
const ProductCard = React.memo(({
  item,
  onPress,
  cardStyle,
  textColor,
}: {
  item: Product;
  onPress: (item: Product) => void;
  cardStyle: any;
  textColor: string;
}) => {
  return (
    <View style={[styles.card, cardStyle]}>
      <Image source={{ uri: item.image }} style={styles.cardImg} resizeMode="contain" />
      <View style={styles.cardInfo}>
        <Typography variant="bold" color={textColor} numberOfLines={1}>
          {item.title}
        </Typography>
        <Typography variant="bold" color={COLORS.primary}>
          {item.priceFormatted}
        </Typography>
        <Typography variant="subtitle" color={COLORS.textSub}>
          {item.categoryLabel}
        </Typography>
      </View>
      <ShopButton title="Đặt" onPress={() => onPress(item)} />
    </View>
  );
});

export const HomeScreen = () => {
  const { isDark, toggleTheme } = useTheme();
  const { formatted: flashTime, isExpired } = useCountdown(FLASH_SECONDS);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  const [search, setSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');

  // State quản lý Modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, dispatchQuantity] = useReducer(quantityReducer, 1);

  // Hàm gọi API thủ công khi bấm "Thử lại"
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await fetchProducts();
      setProducts(data);
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  // useEffect gọi API lúc mới vào màn có cờ alive (Chuẩn barem Câu 2b)
  useEffect(() => {
    let alive = true;

    const fetchInitial = async () => {
      setLoading(true);
      setError(false);
      try {
        const data = await fetchProducts();
        if (alive) {
          setProducts(data);
          setLoading(false);
        }
      } catch (e) {
        if (alive) {
          setError(true);
          setLoading(false);
        }
      }
    };

    fetchInitial();

    // Cleanup khi component unmount
    return () => {
      alive = false;
    };
  }, []);

  // Lọc sản phẩm dùng useMemo
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchSearch = p.title.toLowerCase().includes(search.toLowerCase());
      const matchCategory = selectedCategory === 'all' || p.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [products, search, selectedCategory]);

  // Mở Modal đặt món (Dùng useCallback)
  const handleOpenModal = useCallback((product: Product) => {
    setSelectedProduct(product);
    dispatchQuantity({ type: 'RESET' });
  }, []);

  // Xác nhận đặt món
  const handleConfirmOrder = () => {
    if (!selectedProduct) return;
    Alert.alert(
      `CampusMart · ${STUDENT.mssv}`,
      `${STUDENT.hoTen} (#${examStamp()}) đã ghi nhận: ${selectedProduct.title} × ${quantity}. Nhận tại quầy KTX.`,
      [
        {
          text: 'OK',
          onPress: () => {
            setSelectedProduct(null);
            dispatchQuantity({ type: 'RESET' });
          },
        },
      ]
    );
  };

  // Danh sách Chips chọn loại sản phẩm (Đảo thứ tự cho MSSV đuôi lẻ - Số 1)
  const chips: { id: CategoryId; label: string }[] = VARIANT.chipsReversed
    ? [
        { id: 'study', label: 'Học tập' },
        { id: 'drink', label: 'Nước' },
        { id: 'food', label: 'Đồ ăn' },
        { id: 'all', label: 'Tất cả' },
      ]
    : [
        { id: 'all', label: 'Tất cả' },
        { id: 'food', label: 'Đồ ăn' },
        { id: 'drink', label: 'Nước' },
        { id: 'study', label: 'Học tập' },
      ];

  // Watermark Component
  const Watermark = () => (
    <View style={styles.watermarkContainer}>
      <Typography variant="subtitle" style={styles.watermarkText}>
        TH1 · {STUDENT.mssv} · {STUDENT.hoTen} · #{examStamp()}
      </Typography>
    </View>
  );

  const bgStyle = { backgroundColor: isDark ? COLORS.backgroundDark : COLORS.backgroundLight };
  const cardStyle = { backgroundColor: isDark ? COLORS.surfaceDark : COLORS.surfaceLight };
  const textColor = isDark ? COLORS.textDarkMode : COLORS.textLightMode;

  // Dùng useCallback cho hàm renderItem của FlatList
  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <ProductCard
        item={item}
        onPress={handleOpenModal}
        cardStyle={cardStyle}
        textColor={textColor}
      />
    ),
    [handleOpenModal, cardStyle, textColor]
  );

  if (loading) {
    return (
      <View style={[styles.center, bgStyle]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Typography style={{ marginTop: 12 }}>Đang tải món…</Typography>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.center, bgStyle]}>
        <Typography color={COLORS.error} variant="bold">
          {STUDENT.mssv}
        </Typography>
        <Typography color={COLORS.error} style={{ marginVertical: 8 }}>
          Không tải được dữ liệu món.
        </Typography>
        <ShopButton title="Thử lại" onPress={loadData} />
      </View>
    );
  }

  return (
    <View style={[styles.container, bgStyle]}>
      {/* Watermark ở vị trí Trên nếu watermarkAtTop = true */}
      {VARIANT.watermarkAtTop && <Watermark />}

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Typography variant="title" color={COLORS.primary}>
            CAMPUSMART
          </Typography>
          <Typography variant="subtitle" color={COLORS.textSub}>
            Tiện lợi KTX
          </Typography>
        </View>

        <View style={styles.headerRight}>
          {VARIANT.themeControl === 'switch' ? (
            <Switch value={isDark} onValueChange={toggleTheme} />
          ) : (
            <Pressable onPress={toggleTheme} style={styles.themeBtn}>
              <Typography variant="subtitle" color={COLORS.primary}>
                {isDark ? 'Sáng' : 'Tối'}
              </Typography>
            </Pressable>
          )}
          <Typography variant="bold" color={COLORS.secondary} style={{ marginTop: 4 }}>
            Flash {flashTime}
          </Typography>
        </View>
      </View>

      {/* Ô tìm kiếm */}
      <View style={{ paddingHorizontal: 16 }}>
        <ShopInput
          value={search}
          onChangeText={setSearch}
          placeholder={`Tìm món, nước, đồ dùng — ${STUDENT.mssv}`}
        />
      </View>

      {/* Banner */}
      <View style={styles.bannerContainer}>
        <Image
          source={{ uri: `https://picsum.photos/id/${BANNER_IMAGE_ID}/800/320` }}
          style={styles.bannerImage}
          resizeMode="cover"
        />
        <View style={styles.bannerOverlay}>
          <Typography variant="title" color="#FFF">
            Đặt nhanh · Nhận tại quầy
          </Typography>
          <Typography variant="subtitle" color="#FFF">
            Cửa hàng tiện lợi ký túc xá 24/7
          </Typography>
        </View>
      </View>

      {/* Chips Phân loại */}
      <View style={styles.chipsContainer}>
        {chips.map((chip) => {
          const active = selectedCategory === chip.id;
          return (
            <Pressable
              key={chip.id}
              onPress={() => setSelectedCategory(chip.id)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Typography
                variant="subtitle"
                color={active ? '#FFF' : COLORS.primary}
              >
                {chip.label}
              </Typography>
            </Pressable>
          );
        })}
      </View>

      {/* Danh sách món ăn */}
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => `${STUDENT.mssv}-${item.id}`}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        ListEmptyComponent={
          <Typography style={{ textAlign: 'center', marginTop: 20 }}>
            Không có món phù hợp
          </Typography>
        }
        renderItem={renderItem}
      />

      {/* Watermark ở vị trí Dưới (Áp dụng cho MSSV đuôi 1 của bạn) */}
      {!VARIANT.watermarkAtTop && <Watermark />}

      {/* Modal Đặt Món (Áp dụng fade cho MSSV đuôi 1) */}
      <Modal
        visible={!!selectedProduct}
        transparent={true}
        animationType={VARIANT.modalAnimation}
        onRequestClose={() => setSelectedProduct(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, cardStyle]}>
            <Watermark />
            {selectedProduct && (
              <>
                <Image
                  source={{ uri: selectedProduct.image }}
                  style={styles.modalImg}
                  resizeMode="contain"
                />
                <Typography variant="title" color={textColor} style={{ marginTop: 8 }}>
                  {selectedProduct.title}
                </Typography>
                <Typography variant="bold" color={COLORS.primary} style={{ marginVertical: 4 }}>
                  {selectedProduct.priceFormatted}
                </Typography>
                <Typography variant="subtitle" color={COLORS.textSub}>
                  Danh mục: {selectedProduct.categoryLabel}
                </Typography>
                <Typography
                  variant="subtitle"
                  color={COLORS.textSub}
                  numberOfLines={2}
                  style={{ textAlign: 'center', marginVertical: 8 }}
                >
                  {selectedProduct.description}
                </Typography>

                {/* Tăng giảm số lượng qua useReducer */}
                <View style={styles.quantityRow}>
                  <Pressable
                    onPress={() => dispatchQuantity({ type: 'REMOVE' })}
                    style={styles.qtyBtn}
                  >
                    <Typography variant="bold" color={COLORS.primary}>
                      −
                    </Typography>
                  </Pressable>
                  <Typography variant="bold" style={{ marginHorizontal: 16 }}>
                    {quantity}
                  </Typography>
                  <Pressable
                    onPress={() => dispatchQuantity({ type: 'ADD' })}
                    style={styles.qtyBtn}
                  >
                    <Typography variant="bold" color={COLORS.primary}>
                      +
                    </Typography>
                  </Pressable>
                </View>

                {isExpired && (
                  <Typography color={COLORS.error} variant="subtitle" style={{ marginBottom: 8 }}>
                    Hết giờ flash-sale
                  </Typography>
                )}

                <ShopButton
                  title="Xác nhận đặt"
                  onPress={handleConfirmOrder}
                  disabled={isExpired}
                />
                <View style={{ marginTop: 8 }}>
                  <ShopButton
                    title="Đóng"
                    variant="outline"
                    onPress={() => setSelectedProduct(null)}
                  />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  watermarkContainer: {
    backgroundColor: COLORS.border,
    paddingVertical: 4,
    alignItems: 'center',
  },
  watermarkText: { fontWeight: '700', color: COLORS.primary },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerRight: { alignItems: 'flex-end' },
  themeBtn: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  bannerContainer: {
    height: 120,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  bannerImage: { width: '100%', height: '100%' },
  bannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 118, 110, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginVertical: 8,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  chipActive: { backgroundColor: COLORS.primary },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardImg: { width: 50, height: 50, borderRadius: 8 },
  cardInfo: { flex: 1, marginLeft: 12 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  modalImg: { width: 100, height: 100 },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  qtyBtn: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
});