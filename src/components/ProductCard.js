import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FALLBACK_IMAGE, formatPriceDA } from '../constants/theme';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product, onPress, onAddedToCart }) {
  const [imgError, setImgError] = useState(false);
  const { items, addToCart } = useCart();

  const productId = product.id || product._id;
  const cartItem = items.find((item) => item.id === productId);
  const currentInCart = cartItem ? cartItem.quantity : 0;
  const isOutOfStock = product.stock <= 0 || currentInCart >= product.stock;

  const handleQuickAdd = () => {
    if (isOutOfStock) return;
    const ok = addToCart(product);
    if (ok && onAddedToCart) {
      onAddedToCart(product);
    }
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imgError ? FALLBACK_IMAGE : product.image }}
          style={styles.image}
          resizeMode="cover"
          onError={() => setImgError(true)}
        />
        {product.discount ? (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{product.discount}</Text>
          </View>
        ) : null}
        {product.badge ? (
          <View style={styles.tagBadge}>
            <Text style={styles.tagText}>{product.badge}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.info}>
        <Text style={styles.category} numberOfLines={1}>
          {product.category || 'Electronics'}
        </Text>
        <Text style={styles.title} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={styles.ratingRow}>
          <Ionicons name="star" size={14} color={COLORS.star} />
          <Text style={styles.ratingText}>
            {(product.rating || 5).toFixed(1)} ({product.reviews || 0})
          </Text>
          <Text style={[styles.stockText, product.stock <= 0 && styles.outOfStockText]}>
            {product.stock > 0 ? `• En stock (${product.stock})` : '• Épuisé'}
          </Text>
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.priceBlock}>
            <Text style={styles.price}>{formatPriceDA(product.price)}</Text>
            {product.oldPrice ? (
              <Text style={styles.oldPrice}>{formatPriceDA(product.oldPrice)}</Text>
            ) : null}
          </View>

          <TouchableOpacity
            style={[styles.addBtn, isOutOfStock && styles.addBtnDisabled]}
            onPress={handleQuickAdd}
            disabled={isOutOfStock}
            activeOpacity={0.8}
          >
            <Ionicons
              name={currentInCart > 0 ? 'checkmark' : 'bag-add-outline'}
              size={18}
              color="#ffffff"
            />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  imageContainer: {
    height: 180,
    backgroundColor: '#f1f5f9',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: COLORS.danger,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  discountText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  tagBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  info: {
    padding: 14,
  },
  category: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textMain,
    marginBottom: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  ratingText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  stockText: {
    fontSize: 12,
    color: COLORS.success,
    fontWeight: '600',
    marginLeft: 4,
  },
  outOfStockText: {
    color: COLORS.danger,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  priceBlock: {
    flex: 1,
  },
  price: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primary,
  },
  oldPrice: {
    fontSize: 12,
    color: COLORS.textDim,
    textDecorationLine: 'line-through',
  },
  addBtn: {
    backgroundColor: COLORS.primary,
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnDisabled: {
    backgroundColor: COLORS.textDim,
  },
});
