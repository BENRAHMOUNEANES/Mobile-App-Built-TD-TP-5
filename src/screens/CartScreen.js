import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FALLBACK_IMAGE, formatPriceDA } from '../constants/theme';
import { useCart } from '../context/CartContext';

export default function CartScreen({ navigation }) {
  const {
    items,
    totalQuantity,
    totalAmount,
    isFreeShipping,
    shippingFee,
    grandTotal,
    remainingForFree,
    freeShippingThreshold,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [checkoutDone, setCheckoutDone] = useState(false);

  const handleCheckout = () => {
    setCheckoutDone(true);
    setTimeout(() => {
      clearCart();
      setCheckoutDone(false);
    }, 2200);
  };

  if (checkoutDone) {
    return (
      <View style={styles.centerContainer}>
        <View style={styles.successCircle}>
          <Ionicons name="checkmark" size={40} color="#ffffff" />
        </View>
        <Text style={styles.successTitle}>Commande validée !</Text>
        <Text style={styles.successSubtitle}>
          Merci pour votre achat sur DzTech Store (ENSTA WAMD TD-TP 5).
        </Text>
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <View style={styles.emptyCircle}>
          <Ionicons name="bag-outline" size={42} color={COLORS.primary} />
        </View>
        <Text style={styles.emptyTitle}>Votre panier est vide</Text>
        <Text style={styles.emptySubtitle}>
          Parcourez notre catalogue de smartphones, ordinateurs et accessoires.
        </Text>
        <TouchableOpacity
          style={styles.exploreBtn}
          onPress={() => navigation.navigate('ProductsTab')}
        >
          <Text style={styles.exploreText}>Explorer la boutique</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const progressPct = Math.min(100, (totalAmount / freeShippingThreshold) * 100);

  return (
    <View style={styles.container}>
      {/* Free Shipping Meter */}
      <View style={styles.shippingCard}>
        {isFreeShipping ? (
          <Text style={styles.shippingSuccess}>
            Félicitations ! Vous bénéficiez de la Livraison GRATUITE !
          </Text>
        ) : (
          <Text style={styles.shippingInfo}>
            Ajoutez encore <Text style={styles.bold}>{formatPriceDA(remainingForFree)}</Text> pour la Livraison Gratuite
          </Text>
        )}
        <View style={styles.meterTrack}>
          <View style={[styles.meterFill, { width: `${progressPct}%` }]} />
        </View>
      </View>

      {/* Cart Items */}
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const atMax = item.stock && item.quantity >= item.stock;
          return (
            <View style={styles.itemCard}>
              <Image
                source={{ uri: item.image || FALLBACK_IMAGE }}
                style={styles.thumb}
              />
              <View style={styles.itemInfo}>
                <Text style={styles.itemCat}>{item.category}</Text>
                <Text style={styles.itemTitle} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.unitPrice}>
                  {formatPriceDA(item.price)} / unité
                </Text>

                <View style={styles.actionsRow}>
                  <View style={styles.stepper}>
                    <TouchableOpacity
                      style={styles.stepBtn}
                      onPress={() => decreaseQuantity(item.id)}
                    >
                      <Text style={styles.stepSymbol}>−</Text>
                    </TouchableOpacity>
                    <Text style={styles.stepValue}>{item.quantity}</Text>
                    <TouchableOpacity
                      style={[styles.stepBtn, atMax && styles.stepDisabled]}
                      onPress={() => increaseQuantity(item.id)}
                      disabled={Boolean(atMax)}
                    >
                      <Text style={styles.stepSymbol}>+</Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => removeFromCart(item.id)}
                  >
                    <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={styles.lineTotal}>
                {formatPriceDA(item.price * item.quantity)}
              </Text>
            </View>
          );
        }}
      />

      {/* Footer Totals */}
      <View style={styles.footer}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Sous-total ({totalQuantity} articles)</Text>
          <Text style={styles.summaryVal}>{formatPriceDA(totalAmount)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Livraison estimée</Text>
          <Text style={[styles.summaryVal, isFreeShipping && styles.freeText]}>
            {isFreeShipping ? 'GRATUITE' : formatPriceDA(shippingFee)}
          </Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total TTC</Text>
          <Text style={styles.totalVal}>{formatPriceDA(grandTotal)}</Text>
        </View>

        <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout}>
          <Text style={styles.checkoutText}>
            Valider la commande • {formatPriceDA(grandTotal)}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.clearBtn}
          onPress={() =>
            Alert.alert('Vider le panier', 'Supprimer tous les articles ?', [
              { text: 'Annuler', style: 'cancel' },
              { text: 'Vider', style: 'destructive', onPress: clearCart },
            ])
          }
        >
          <Text style={styles.clearText}>Vider le panier</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPage,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
    backgroundColor: COLORS.bgPage,
  },
  emptyCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.primarySubtle,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textMain,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  exploreBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 999,
  },
  exploreText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  successCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.textMain,
    marginBottom: 6,
  },
  successSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  shippingCard: {
    backgroundColor: COLORS.bgCard,
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  shippingInfo: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 8,
  },
  shippingSuccess: {
    fontSize: 13,
    color: COLORS.success,
    fontWeight: '700',
    marginBottom: 8,
  },
  bold: {
    fontWeight: '700',
    color: COLORS.textMain,
  },
  meterTrack: {
    height: 7,
    backgroundColor: COLORS.borderLight,
    borderRadius: 999,
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 999,
  },
  listContent: {
    padding: 14,
    gap: 10,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgCard,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: 'center',
    gap: 12,
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
  },
  itemInfo: {
    flex: 1,
  },
  itemCat: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMain,
    marginTop: 2,
  },
  unitPrice: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
    marginBottom: 8,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: 999,
  },
  stepBtn: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDisabled: {
    opacity: 0.3,
  },
  stepSymbol: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textMain,
  },
  stepValue: {
    minWidth: 24,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
  },
  removeBtn: {
    padding: 6,
  },
  lineTotal: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
  },
  footer: {
    backgroundColor: COLORS.bgCard,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  summaryLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  summaryVal: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMain,
  },
  freeText: {
    color: COLORS.success,
    fontWeight: '800',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    paddingTop: 10,
    marginTop: 6,
    marginBottom: 14,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  checkoutBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: 'center',
    marginBottom: 8,
  },
  checkoutText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  clearBtn: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  clearText: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
});
