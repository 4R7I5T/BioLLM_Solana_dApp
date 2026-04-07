import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, TextInput, Linking, Switch } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, borderRadius, typography } from '../../src/constants/theme';
import { useSolanaWallet } from '../../src/hooks/useSolanaWallet';
import { useTxStore } from '../../src/store/txStore';

export default function WalletScreen() {
  const wallet = useSolanaWallet();
  const [activePanel, setActivePanel] = useState<'send' | 'receive' | null>(null);
  const [sendAddress, setSendAddress] = useState('');
  const [sendAmount, setSendAmount] = useState('');
  const [receiveCopied, setReceiveCopied] = useState(false);
  const [seedVisible, setSeedVisible] = useState(false);
  const [seedPhrase, setSeedPhrase] = useState('');

  const handleDeleteWallet = useCallback(() => {
    Alert.alert('Delete Wallet', 'Permanently remove wallet from this device. Ensure your seed phrase is backed up.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { wallet.deleteWallet(); setSeedPhrase(''); setSeedVisible(false); } },
    ]);
  }, [wallet.deleteWallet]);

  const handleViewSeed = useCallback(async () => {
    try {
      const phrase = await wallet.exportSeedPhrase();
      setSeedPhrase(phrase);
      setSeedVisible(true);
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Could not retrieve seed phrase');
    }
  }, [wallet.exportSeedPhrase]);

  const handleSend = useCallback(() => {
    if (!sendAddress.trim() || !sendAmount.trim()) return;
    Alert.alert('Confirm', `Send ${sendAmount} ${wallet.selectedCurrency} to ${sendAddress.slice(0, 8)}...?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Send', onPress: async () => {
        try {
          await wallet.buildAndSignPayment(wallet.selectedCurrency);
          Alert.alert('Sent', 'Transaction submitted');
          setActivePanel(null); setSendAddress(''); setSendAmount('');
        } catch (err: any) { Alert.alert('Error', err.message ?? 'Failed'); }
      }},
    ]);
  }, [sendAddress, sendAmount, wallet.selectedCurrency]);

  if (!wallet.connected) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.headerTitle}>Wallet</Text>
        <View style={styles.emptyCenter}>
          <Ionicons name="wallet-outline" size={72} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>Set Up Your Wallet</Text>
          <Text style={styles.emptySubtitle}>Create or import a Solana wallet to get started</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => router.push('/wallet/create')}>
            <Text style={styles.primaryBtnText}>Create New Wallet</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.outlineBtn} onPress={() => router.push('/wallet/import')}>
            <Text style={styles.outlineBtnText}>Import Existing Wallet</Text>
          </TouchableOpacity>
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>
          <TouchableOpacity style={styles.outlineBtn} onPress={() => router.push('/payment/credits')}>
            <Text style={styles.outlineBtnText}>Buy Credits with Google Pay</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const currencyLabel = wallet.selectedCurrency === 'BIOLLM' ? '$BioLLM' : wallet.selectedCurrency;

  const coins = [
    { key: 'SOL' as const, label: 'SOL', value: wallet.balanceSol.toFixed(4) },
    { key: 'USDC' as const, label: 'USDC', value: wallet.balanceUsdc.toFixed(2) },
    { key: 'BIOLLM' as const, label: '$BioLLM', value: wallet.balanceBiollm.toFixed(0) },
    { key: 'USD' as const, label: 'USD Credits', value: `$${wallet.balanceUsd.toFixed(2)}` },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Header card */}
        <View style={styles.headerCard}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerLabel}>Total Balance</Text>
              <Text style={styles.headerBalance}>
                {wallet.balanceSol > 0
                  ? `${wallet.balanceSol.toFixed(4)} SOL`
                  : `$${wallet.balanceUsd.toFixed(2)}`}
              </Text>
              {wallet.balanceSol > 0 && (
                <Text style={styles.headerSubBalance}>≈ ${(wallet.balanceSol * 82).toFixed(2)} USD</Text>
              )}
            </View>
            <View style={styles.addressPill}>
              <View style={styles.dot} />
              <Text style={styles.addressPillText}>{wallet.formatAddress(wallet.address!)}</Text>
            </View>
          </View>

          {/* Action buttons */}
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerActionBtn}
              onPress={() => setActivePanel(activePanel === 'send' ? null : 'send')}
            >
              <View style={[styles.headerActionIcon, activePanel === 'send' && styles.headerActionIconActive]}>
                <Ionicons name="arrow-up" size={18} color={activePanel === 'send' ? colors.bg : colors.teal} />
              </View>
              <Text style={styles.headerActionLabel}>Send</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerActionBtn}
              onPress={() => setActivePanel(activePanel === 'receive' ? null : 'receive')}
            >
              <View style={[styles.headerActionIcon, activePanel === 'receive' && styles.headerActionIconActive]}>
                <Ionicons name="arrow-down" size={18} color={activePanel === 'receive' ? colors.bg : colors.teal} />
              </View>
              <Text style={styles.headerActionLabel}>Receive</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerActionBtn} onPress={() => router.push('/payment/credits')}>
              <View style={styles.headerActionIcon}>
                <Ionicons name="card" size={18} color={colors.teal} />
              </View>
              <Text style={styles.headerActionLabel}>Buy</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerActionBtn} onPress={wallet.refreshBalance}>
              <View style={styles.headerActionIcon}>
                <Ionicons name="refresh" size={18} color={colors.teal} />
              </View>
              <Text style={styles.headerActionLabel}>Refresh</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Send panel */}
        {activePanel === 'send' && (
          <View style={styles.panel}>
            <Text style={styles.panelTitle}>Send {wallet.selectedCurrency}</Text>
            <TextInput
              style={styles.panelInput}
              value={sendAddress}
              onChangeText={setSendAddress}
              placeholder="Recipient address"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TextInput
              style={styles.panelInput}
              value={sendAmount}
              onChangeText={setSendAmount}
              placeholder="Amount"
              placeholderTextColor={colors.textMuted}
              keyboardType="decimal-pad"
            />
            <TouchableOpacity
              style={[styles.panelBtn, (!sendAddress || !sendAmount) && { opacity: 0.4 }]}
              onPress={handleSend}
              disabled={!sendAddress || !sendAmount}
            >
              <Text style={styles.panelBtnText}>Send</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Receive panel */}
        {activePanel === 'receive' && (
          <View style={styles.panel}>
            <Text style={styles.panelTitle}>Your Address</Text>
            <TouchableOpacity
              style={styles.addressBox}
              onPress={() => { setReceiveCopied(true); setTimeout(() => setReceiveCopied(false), 2000); }}
              activeOpacity={0.7}
            >
              <Text style={styles.addressBoxText} selectable>{wallet.address}</Text>
              <View style={styles.copyRow}>
                <Ionicons name={receiveCopied ? 'checkmark-circle' : 'copy-outline'} size={16} color={receiveCopied ? colors.teal : colors.textMuted} />
                <Text style={[styles.copyLabel, receiveCopied && { color: colors.teal }]}>{receiveCopied ? 'Copied' : 'Tap to copy'}</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Assets */}
        <Text style={styles.sectionTitle}>Default Payment Method</Text>
        <View style={styles.assetsCard}>
          {coins.map((coin, i) => {
            const isDefault = wallet.selectedCurrency === coin.key;
            return (
              <React.Fragment key={coin.key}>
                {i > 0 && <View style={styles.assetDivider} />}
                <TouchableOpacity
                  style={styles.assetRow}
                  onPress={() => wallet.setSelectedCurrency(coin.key)}
                  activeOpacity={0.6}
                >
                  <View style={styles.assetLeft}>
                    <Text style={styles.assetLabel}>{coin.label}</Text>
                    {isDefault && <Text style={styles.defaultTag}>DEFAULT PAYMENT</Text>}
                  </View>
                  <Text style={[styles.assetValue, isDefault && { color: colors.teal }]}>{coin.value}</Text>
                  {isDefault && <Ionicons name="checkmark-circle" size={18} color={colors.teal} style={{ marginLeft: spacing.sm }} />}
                </TouchableOpacity>
              </React.Fragment>
            );
          })}
        </View>

        {/* Auto-pay */}
        <View style={styles.autoPayCard}>
          <View style={styles.autoPayInfo}>
            <Ionicons name="flash" size={20} color={colors.teal} />
            <View style={styles.autoPayText}>
              <Text style={styles.autoPayTitle}>Auto-Pay</Text>
              <Text style={styles.autoPayDesc}>
                {wallet.autoPay
                  ? 'Messages are paid automatically with ' + currencyLabel
                  : 'Sign each transaction manually'}
              </Text>
            </View>
          </View>
          <Switch
            value={wallet.autoPay}
            onValueChange={wallet.setAutoPay}
            trackColor={{ false: colors.surfaceHighlight, true: colors.tealDim }}
            thumbColor={wallet.autoPay ? colors.teal : colors.textMuted}
          />
        </View>

        {/* Transaction History */}
        <TxHistory />

        {/* Management */}
        <Text style={styles.sectionTitle}>Manage</Text>
        <View style={styles.assetsCard}>
          <TouchableOpacity style={styles.manageRow} onPress={handleViewSeed}>
            <Ionicons name="key-outline" size={20} color={colors.teal} />
            <Text style={styles.manageLabel}>View Seed Phrase</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
          </TouchableOpacity>
          <View style={styles.assetDivider} />
          <TouchableOpacity style={styles.manageRow} onPress={handleDeleteWallet}>
            <Ionicons name="trash-outline" size={20} color={colors.error} />
            <Text style={[styles.manageLabel, { color: colors.error }]}>Delete Wallet</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Seed phrase */}
        {seedVisible && seedPhrase ? (
          <View style={styles.seedCard}>
            <View style={styles.seedHeader}>
              <Text style={styles.seedTitle}>SEED PHRASE</Text>
              <TouchableOpacity onPress={() => { setSeedVisible(false); setSeedPhrase(''); }}>
                <Ionicons name="eye-off-outline" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <View style={styles.seedGrid}>
              {seedPhrase.split(' ').map((word, i) => (
                <View key={i} style={styles.seedWord}>
                  <Text style={styles.seedNum}>{i + 1}</Text>
                  <Text style={styles.seedText}>{word}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function TxHistory() {
  const { history } = useTxStore();
  if (history.length === 0) return null;

  return (
    <>
      <Text style={styles.sectionTitle}>Recent Transactions</Text>
      <View style={styles.assetsCard}>
        {history.slice(0, 10).map((tx, i) => {
          const time = new Date(tx.timestamp);
          const timeStr = `${time.getHours().toString().padStart(2, '0')}:${time.getMinutes().toString().padStart(2, '0')}`;
          const shortSig = `${tx.signature.slice(0, 6)}...${tx.signature.slice(-6)}`;
          return (
            <React.Fragment key={tx.signature}>
              {i > 0 && <View style={styles.assetDivider} />}
              <TouchableOpacity
                style={styles.txRow}
                onPress={() => Linking.openURL(`https://solscan.io/tx/${tx.signature}`)}
              >
                <View style={styles.txIcon}>
                  <Ionicons
                    name={tx.status === 'failed' ? 'close-circle' : 'checkmark-circle'}
                    size={20}
                    color={tx.status === 'failed' ? colors.error : colors.teal}
                  />
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txSig}>{shortSig}</Text>
                  <Text style={styles.txTime}>{timeStr} · {tx.currency}</Text>
                </View>
                <Ionicons name="open-outline" size={14} color={colors.textMuted} />
              </TouchableOpacity>
            </React.Fragment>
          );
        })}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: 100 },
  headerTitle: {
    color: colors.text, fontSize: typography.sizes.title, fontFamily: typography.fontFamilyBold,
    paddingHorizontal: spacing.xl, paddingVertical: spacing.lg,
  },

  // Empty state
  emptyCenter: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.xxl, gap: spacing.md },
  emptyTitle: { color: colors.text, fontSize: typography.sizes.xxl, fontFamily: typography.fontFamilyBold, textAlign: 'center', marginTop: spacing.lg },
  emptySubtitle: { color: colors.textSecondary, fontSize: typography.sizes.md, fontFamily: typography.fontFamily, textAlign: 'center', marginBottom: spacing.lg },
  primaryBtn: { backgroundColor: colors.teal, borderRadius: borderRadius.md, paddingVertical: spacing.md, width: '100%', alignItems: 'center' },
  primaryBtnText: { color: colors.bg, fontSize: typography.sizes.lg, fontFamily: typography.fontFamilyBold },
  outlineBtn: { backgroundColor: colors.surface, borderRadius: borderRadius.md, paddingVertical: spacing.md, width: '100%', alignItems: 'center', borderWidth: 1, borderColor: colors.surfaceElevated },
  outlineBtnText: { color: colors.text, fontSize: typography.sizes.md, fontFamily: typography.fontFamilyBold },
  dividerRow: { flexDirection: 'row', alignItems: 'center', width: '100%', marginVertical: spacing.sm },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.surfaceElevated },
  dividerText: { color: colors.textMuted, fontSize: typography.sizes.sm, fontFamily: typography.fontFamily, marginHorizontal: spacing.md },

  // Header card
  headerCard: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.xl, marginBottom: spacing.lg },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.xl },
  headerLabel: { color: colors.textMuted, fontSize: typography.sizes.xs, fontFamily: typography.fontFamily, marginBottom: 4 },
  headerBalance: { color: colors.text, fontSize: 32, fontFamily: typography.fontFamilyBold },
  headerSubBalance: { color: colors.textMuted, fontSize: typography.sizes.sm, fontFamily: typography.fontFamily, marginTop: 2 },
  addressPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surfaceElevated, borderRadius: borderRadius.full, paddingVertical: 6, paddingHorizontal: spacing.md },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.teal },
  addressPillText: { color: colors.textSecondary, fontSize: typography.sizes.xs, fontFamily: typography.fontFamily },
  headerActions: { flexDirection: 'row', justifyContent: 'space-around' },
  headerActionBtn: { alignItems: 'center', gap: 6 },
  headerActionIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surfaceElevated, justifyContent: 'center', alignItems: 'center' },
  headerActionIconActive: { backgroundColor: colors.teal },
  headerActionLabel: { color: colors.textSecondary, fontSize: 11, fontFamily: typography.fontFamily },

  // Panels
  panel: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg, marginBottom: spacing.lg, gap: spacing.md },
  panelTitle: { color: colors.text, fontSize: typography.sizes.md, fontFamily: typography.fontFamilyBold },
  panelInput: { backgroundColor: colors.surfaceElevated, borderRadius: borderRadius.sm, padding: spacing.md, color: colors.text, fontSize: typography.sizes.md, fontFamily: typography.fontFamily },
  panelBtn: { backgroundColor: colors.teal, borderRadius: borderRadius.sm, paddingVertical: spacing.md, alignItems: 'center' },
  panelBtnText: { color: colors.bg, fontSize: typography.sizes.md, fontFamily: typography.fontFamilyBold },
  addressBox: { backgroundColor: colors.surfaceElevated, borderRadius: borderRadius.sm, padding: spacing.md, gap: spacing.sm },
  addressBoxText: { color: colors.text, fontSize: typography.sizes.sm, fontFamily: typography.fontFamily, lineHeight: 20 },
  copyRow: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end' },
  copyLabel: { color: colors.textMuted, fontSize: typography.sizes.xs, fontFamily: typography.fontFamily },

  // Section
  sectionTitle: { color: colors.textMuted, fontSize: typography.sizes.xs, fontFamily: typography.fontFamilyBold, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: spacing.sm, marginTop: spacing.sm, paddingHorizontal: spacing.xs },

  // Assets
  assetsCard: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, overflow: 'hidden', marginBottom: spacing.lg },
  assetRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg },
  assetLeft: { flex: 1 },
  assetLabel: { color: colors.text, fontSize: typography.sizes.md, fontFamily: typography.fontFamilyBold },
  defaultTag: { color: colors.teal, fontSize: 9, fontFamily: typography.fontFamilyBold, letterSpacing: 1, marginTop: 2 },
  assetValue: { color: colors.text, fontSize: typography.sizes.lg, fontFamily: typography.fontFamilyBold },
  assetDivider: { height: 1, backgroundColor: colors.surfaceElevated, marginHorizontal: spacing.lg },

  // Auto-pay
  autoPayCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg, marginBottom: spacing.lg,
  },
  autoPayInfo: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  autoPayText: { flex: 1 },
  autoPayTitle: { color: colors.text, fontSize: typography.sizes.md, fontFamily: typography.fontFamilyBold },
  autoPayDesc: { color: colors.textMuted, fontSize: typography.sizes.xs, fontFamily: typography.fontFamily, marginTop: 2 },

  // Tx history
  txRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, gap: spacing.md },
  txIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surfaceElevated, justifyContent: 'center', alignItems: 'center' },
  txInfo: { flex: 1 },
  txSig: { color: colors.text, fontSize: typography.sizes.sm, fontFamily: typography.fontFamilyBold },
  txTime: { color: colors.textMuted, fontSize: typography.sizes.xs, fontFamily: typography.fontFamily, marginTop: 2 },

  // Manage
  manageRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  manageLabel: { flex: 1, color: colors.text, fontSize: typography.sizes.md, fontFamily: typography.fontFamily },

  // Seed
  seedCard: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg, marginBottom: spacing.lg, borderWidth: 1, borderColor: colors.tealFaint },
  seedHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  seedTitle: { color: colors.teal, fontSize: 10, fontFamily: typography.fontFamilyBold, letterSpacing: 1.5 },
  seedGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  seedWord: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: colors.surfaceElevated, borderRadius: borderRadius.sm, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, width: '48%', flexGrow: 1 },
  seedNum: { color: colors.textMuted, fontSize: typography.sizes.xs, fontFamily: typography.fontFamily, width: 18 },
  seedText: { color: colors.text, fontSize: typography.sizes.sm, fontFamily: typography.fontFamilyBold },
});
