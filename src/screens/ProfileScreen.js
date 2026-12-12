import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen({ navigation }) {
  const { user, isAuthenticated, logout, verifySession } = useAuth();
  const [verifyingJwt, setVerifyingJwt] = useState(false);

  const handleVerifyJwt = async () => {
    setVerifyingJwt(true);
    try {
      const fresh = await verifySession();
      Alert.alert(
        'Jeton JWT valide',
        `Authentifié via GET /api/auth/me :\n${fresh.name} (${fresh.email})`
      );
    } catch (err) {
      Alert.alert('Session invalide', err.message);
    } finally {
      setVerifyingJwt(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Account Card */}
      <View style={styles.card}>
        {isAuthenticated ? (
          <>
            <View style={styles.userRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {(user?.name || 'U').charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.badge}>Session JWT Active</Text>
                <Text style={styles.userName}>{user?.name}</Text>
                <Text style={styles.userEmail}>{user?.email}</Text>
              </View>
            </View>

            <View style={styles.btnGroup}>
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => navigation.navigate('AddProduct')}
              >
                <Ionicons name="add-circle-outline" size={19} color="#ffffff" />
                <Text style={styles.primaryBtnText}>Ajouter un produit (JWT)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={handleVerifyJwt}
                disabled={verifyingJwt}
              >
                {verifyingJwt ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : (
                  <>
                    <Ionicons name="shield-checkmark-outline" size={18} color={COLORS.primary} />
                    <Text style={styles.secondaryBtnText}>Vérifier session (/api/auth/me)</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                <Ionicons name="log-out-outline" size={18} color={COLORS.danger} />
                <Text style={styles.logoutText}>Se déconnecter</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View style={styles.guestBox}>
            <Ionicons name="person-circle-outline" size={54} color={COLORS.primary} />
            <Text style={styles.guestTitle}>Compte invité</Text>
            <Text style={styles.guestDesc}>
              Connectez-vous ou créez un compte pour utiliser votre jeton JWT sur les opérations protégées.
            </Text>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => navigation.navigate('Login')}
            >
              <Ionicons name="log-in-outline" size={19} color="#ffffff" />
              <Text style={styles.primaryBtnText}>Connexion / Inscription</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <Text style={styles.footerMeta}>
        DzTech Store • ENSTA WAMD TD-TP 5 • Anes Benrahmoune
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
    backgroundColor: COLORS.bgPage,
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
  },
  userInfo: {
    flex: 1,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primarySubtle,
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    marginBottom: 4,
  },
  userName: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  userEmail: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  btnGroup: {
    gap: 10,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 999,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    width: '100%',
  },
  primaryBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  secondaryBtn: {
    backgroundColor: COLORS.primarySubtle,
    paddingVertical: 12,
    borderRadius: 999,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  secondaryBtnText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 13,
  },
  logoutBtn: {
    paddingVertical: 11,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#fecaca',
    backgroundColor: COLORS.dangerBg,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  logoutText: {
    color: COLORS.danger,
    fontWeight: '700',
    fontSize: 13,
  },
  guestBox: {
    alignItems: 'center',
  },
  guestTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textMain,
    marginTop: 8,
  },
  guestDesc: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 16,
    lineHeight: 19,
  },
  footerMeta: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.textDim,
    marginBottom: 12,
  },
});
