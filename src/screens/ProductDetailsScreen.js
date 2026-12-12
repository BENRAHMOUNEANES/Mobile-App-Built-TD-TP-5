import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fetchProductById, deleteProduct } from '../services/api';
import { COLORS, FALLBACK_IMAGE, formatPriceDA } from '../constants/theme';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';

export default function ProductDetailsScreen({ route, navigation }) {
  const { productId, initialProduct } = route.params;
  const { items, addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(initialProduct || null);
  const [loading, setLoading] = useState(!initialProduct);
  const [error, setError] = useState(null);
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadDetails = useCallback(async () => {
    setError(null);
    if (!product) setLoading(true);
    try {
      const fresh = await fetchProductById(productId);
      setProduct(fresh);
    } catch (err) {
      if (!product) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  if (loading && !product) {
    return <LoadingView message="Chargement des détails du produit..." />;
  }

  if (error && !product) {
    return <ErrorView message={error} onRetry={loadDetails} />;
  }

  const cartItem = items.find((i) => i.id === (product.id || product._id));
  const currentInCart = cartItem ? cartItem.quantity : 0;
  const isOutOfStock = product.stock <= 0 || currentInCart >= product.stock;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    const ok = addToCart(product);
    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1600);
    }
  };

  const handleDeleteProduct = () => {
    Alert.alert(
      'Supprimer le produit',
      `Voulez-vous vraiment supprimer "${product.name}" de MongoDB ? (Requête protégée JWT)`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteProduct(product.id || product._id);
              Alert.alert('Succès', 'Produit supprimé avec succès.');
              navigation.goBack();
            } catch (err) {
              Alert.alert('Erreur', err.message);
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Product Image */}
        <View style={styles.mediaBox}>
          <Image
            source={{ uri: imgError ? FALLBACK_IMAGE : product.image }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImgError(true)}
          />
          {product.discount ? (
            <View style={styles.discountPill}>
              <Text style={styles.discountText}>{product.discount}</Text>
            </View>
          ) : null}
          {product.badge ? (
            <View style={styles.badgePill}>
              <Text style={styles.badgeText}>{product.badge}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.body}>
          <Text style={styles.category}>{product.category || 'Electronics'}</Text>
          <Text style={styles.title}>{product.name}</Text>

          <View style={styles.metaRow}>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={15} color={COLORS.star} />
              <Text style={styles.ratingText}>
                {(product.rating || 5).toFixed(1)} ({product.reviews || 0} avis)
              </Text>
            </View>
            <View
              style={[
                styles.stockBadge,
                product.stock > 0 ? styles.stockIn : styles.stockOut,
              ]}
            >
              <Text
                style={[
                  styles.stockBadgeText,
                  product.stock > 0 ? styles.stockInText : styles.stockOutText,
                ]}
              >
                {product.stock > 0 ? `En stock : ${product.stock}` : 'Rupture de stock'}
              </Text>
            </View>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPriceDA(product.price)}</Text>
            {product.oldPrice ? (
              <Text style={styles.oldPrice}>{formatPriceDA(product.oldPrice)}</Text>
            ) : null}
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>Description</Text>
          <Text style={styles.description}>
            {product.description || 'Aucune description disponible pour ce produit.'}
          </Text>

          {currentInCart > 0 ? (
            <View style={styles.inCartNotice}>
              <Ionicons name="bag-check-outline" size={18} color={COLORS.primary} />
              <Text style={styles.inCartText}>
                Déjà dans votre panier : {currentInCart} unité(s)
              </Text>
            </View>
          ) : null}

          {isAuthenticated ? (
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={handleDeleteProduct}
              disabled={deleting}
            >
              {deleting ? (
                <ActivityIndicator size="small" color={COLORS.danger} />
              ) : (
                <>
                  <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                  <Text style={styles.deleteText}>Supprimer ce produit (Admin JWT)</Text>
                </>
              )}
            </TouchableOpacity>
          ) : null}
        </View>
      </ScrollView>

      {/* Bottom Sticky Action */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.addCartBtn,
            justAdded && styles.addedBtn,
            isOutOfStock && styles.disabledBtn,
          ]}
          onPress={handleAddToCart}
          disabled={isOutOfStock}
          activeOpacity={0.85}
        >
          <Ionicons
            name={justAdded ? 'checkmark-circle' : 'bag-add-outline'}
            size={20}
            color="#ffffff"
          />
          <Text style={styles.addCartText}>
            {justAdded
              ? 'Ajouté au panier !'
              : isOutOfStock
              ? 'Stock maximum atteint'
              : `Ajouter au panier • ${formatPriceDA(product.price)}`}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bgPage,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  mediaBox: {
    height: 300,
    backgroundColor: '#e2e8f0',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  discountPill: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: COLORS.danger,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  discountText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 12,
  },
  badgePill: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 12,
  },
  body: {
    padding: 20,
    backgroundColor: COLORS.bgCard,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
  },
  category: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textMain,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  stockBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  stockIn: {
    backgroundColor: COLORS.successBg,
  },
  stockOut: {
    backgroundColor: COLORS.dangerBg,
  },
  stockBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  stockInText: {
    color: COLORS.success,
  },
  stockOutText: {
    color: COLORS.danger,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  price: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primary,
  },
  oldPrice: {
    fontSize: 16,
    color: COLORS.textDim,
    textDecorationLine: 'line-through',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginVertical: 18,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textMain,
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.textMuted,
  },
  inCartNotice: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primarySubtle,
    padding: 12,
    borderRadius: 12,
  },
  inCartText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 13,
  },
  deleteBtn: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fecaca',
    backgroundColor: COLORS.dangerBg,
  },
  deleteText: {
    color: COLORS.danger,
    fontWeight: '700',
    fontSize: 13,
  },
  footer: {
    padding: 16,
    backgroundColor: COLORS.bgCard,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  addCartBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: 999,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  addedBtn: {
    backgroundColor: COLORS.success,
  },
  disabledBtn: {
    backgroundColor: COLORS.textDim,
  },
  addCartText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
});
