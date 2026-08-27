import { PRICE_MULTIPLIER } from '@constants/student';

export type CategoryId = 'all' | 'food' | 'drink' | 'study';

export interface Product {
  id: number;
  title: string;
  price: number;
  priceFormatted: string;
  category: CategoryId;
  categoryLabel: string;
  image: string;
  description: string;
}

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch('https://fakestoreapi.com/products?limit=8');
  if (!response.ok) {
    throw new Error('Không tải được dữ liệu món');
  }
  const data = await response.json();

  return data.map((item: any) => {
    let category: CategoryId = 'food';
    let categoryLabel = 'Đồ ăn';

    const catStr = String(item.category).toLowerCase();
    if (catStr.includes('clothing')) {
      category = 'study';
      categoryLabel = 'Học tập';
    } else if (catStr.includes('jewel')) {
      category = 'drink';
      categoryLabel = 'Nước';
    }

    const calculatedPrice = Math.round(item.price * PRICE_MULTIPLIER);

    return {
      id: item.id,
      title: item.title,
      price: calculatedPrice,
      priceFormatted: calculatedPrice.toLocaleString('vi-VN') + ' đ',
      category,
      categoryLabel,
      image: item.image,
      description: item.description || 'Sản phẩm chất lượng cao phục vụ sinh viên KTX CampusMart.',
    };
  });
}