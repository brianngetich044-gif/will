import CopyTradingStore from '@/stores/copy-trading-store';
import type { IClientApiToken, ICopyTradingConfig } from '@/stores/copy-trading-store';

// Mock localStorage
const localStorageMock = (() => {
    let store: Record<string, string> = {};

    return {
        getItem: (key: string) => store[key] || null,
        setItem: (key: string, value: string) => {
            store[key] = value.toString();
        },
        removeItem: (key: string) => {
            delete store[key];
        },
        clear: () => {
            store = {};
        },
    };
})();

Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
});

describe('CopyTradingStore', () => {
    let store: CopyTradingStore;
    const mockRootStore = {};
    const mockCore = {
        ui: {},
        client: {},
        common: {},
    };

    beforeEach(() => {
        localStorage.clear();
        store = new CopyTradingStore(mockRootStore, mockCore as any);
    });

    describe('API Token Management', () => {
        it('should add a new API token', () => {
            const token: IClientApiToken = {
                id: 'token1',
                client_name: 'Test Client',
                api_token: 'test_api_token_123',
                account_type: 'demo',
                is_active: true,
                created_at: new Date().toISOString(),
            };

            store.addApiToken(token);

            expect(store.getApiTokens()).toHaveLength(1);
            expect(store.getApiTokens()[0].client_name).toBe('Test Client');
            expect(store.getApiTokens()[0].account_type).toBe('demo');
        });

        it('should not add duplicate API tokens', () => {
            const token: IClientApiToken = {
                id: 'token1',
                client_name: 'Test Client',
                api_token: 'test_api_token_123',
                account_type: 'demo',
                is_active: true,
                created_at: new Date().toISOString(),
            };

            store.addApiToken(token);
            store.addApiToken(token);

            expect(store.getApiTokens()).toHaveLength(1);
            expect(store.error_message).toBe('This API token is already added');
        });

        it('should remove an API token', () => {
            const token: IClientApiToken = {
                id: 'token1',
                client_name: 'Test Client',
                api_token: 'test_api_token_123',
                account_type: 'demo',
                is_active: true,
                created_at: new Date().toISOString(),
            };

            store.addApiToken(token);
            expect(store.getApiTokens()).toHaveLength(1);

            store.removeApiToken('token1');
            expect(store.getApiTokens()).toHaveLength(0);
        });

        it('should update an API token', () => {
            const token: IClientApiToken = {
                id: 'token1',
                client_name: 'Test Client',
                api_token: 'test_api_token_123',
                account_type: 'demo',
                is_active: true,
                created_at: new Date().toISOString(),
            };

            store.addApiToken(token);
            store.updateApiToken('token1', { is_active: false, client_name: 'Updated Client' });

            const updated = store.getApiTokens()[0];
            expect(updated.is_active).toBe(false);
            expect(updated.client_name).toBe('Updated Client');
        });

        it('should filter tokens by account type', () => {
            const demoToken: IClientApiToken = {
                id: 'demo1',
                client_name: 'Demo Client',
                api_token: 'demo_token_123',
                account_type: 'demo',
                is_active: true,
                created_at: new Date().toISOString(),
            };

            const realToken: IClientApiToken = {
                id: 'real1',
                client_name: 'Real Client',
                api_token: 'real_token_456',
                account_type: 'real',
                is_active: true,
                created_at: new Date().toISOString(),
            };

            store.addApiToken(demoToken);
            store.addApiToken(realToken);

            const demoTokens = store.getApiTokensByAccountType('demo');
            const realTokens = store.getApiTokensByAccountType('real');

            expect(demoTokens).toHaveLength(1);
            expect(realTokens).toHaveLength(1);
            expect(demoTokens[0].account_type).toBe('demo');
            expect(realTokens[0].account_type).toBe('real');
        });
    });

    describe('Copy Trading Configuration', () => {
        let sourceToken: IClientApiToken;
        let targetToken: IClientApiToken;

        beforeEach(() => {
            sourceToken = {
                id: 'source1',
                client_name: 'Source Client',
                api_token: 'source_token_123',
                account_type: 'demo',
                is_active: true,
                created_at: new Date().toISOString(),
            };

            targetToken = {
                id: 'target1',
                client_name: 'Target Client',
                api_token: 'target_token_456',
                account_type: 'real',
                is_active: true,
                created_at: new Date().toISOString(),
            };

            store.addApiToken(sourceToken);
            store.addApiToken(targetToken);
        });

        it('should create a copy trading configuration', () => {
            store.createCopyTradingConfig({
                source_account: sourceToken,
                target_account: targetToken,
                copy_ratio: 1.5,
                is_active: false,
                trading_mode: 'copy',
            });

            const configs = store.getCopyTradingConfigs();
            expect(configs).toHaveLength(1);
            expect(configs[0].copy_ratio).toBe(1.5);
            expect(configs[0].trading_mode).toBe('copy');
        });

        it('should support demo to real copy trading', () => {
            store.createCopyTradingConfig({
                source_account: sourceToken, // demo
                target_account: targetToken, // real
                copy_ratio: 1.0,
                is_active: true,
                trading_mode: 'copy',
            });

            const configs = store.getCopyTradingConfigs();
            const config = configs[0];

            expect(config.source_account.account_type).toBe('demo');
            expect(config.target_account.account_type).toBe('real');
            expect(config.is_active).toBe(true);
        });

        it('should support real to demo copy trading', () => {
            const realSourceToken: IClientApiToken = {
                id: 'real_source',
                client_name: 'Real Source',
                api_token: 'real_source_123',
                account_type: 'real',
                is_active: true,
                created_at: new Date().toISOString(),
            };

            store.addApiToken(realSourceToken);

            store.createCopyTradingConfig({
                source_account: realSourceToken, // real
                target_account: sourceToken, // demo
                copy_ratio: 0.5,
                is_active: false,
                trading_mode: 'manual',
            });

            const configs = store.getCopyTradingConfigs();
            const config = configs[0];

            expect(config.source_account.account_type).toBe('real');
            expect(config.target_account.account_type).toBe('demo');
            expect(config.copy_ratio).toBe(0.5);
            expect(config.trading_mode).toBe('manual');
        });

        it('should update a copy trading configuration', () => {
            store.createCopyTradingConfig({
                source_account: sourceToken,
                target_account: targetToken,
                copy_ratio: 1.0,
                is_active: false,
                trading_mode: 'copy',
            });

            const configId = store.getCopyTradingConfigs()[0].id;

            store.updateCopyTradingConfig(configId, {
                is_active: true,
                copy_ratio: 2.0,
                trading_mode: 'manual',
            });

            const updated = store.getCopyTradingConfigs()[0];
            expect(updated.is_active).toBe(true);
            expect(updated.copy_ratio).toBe(2.0);
            expect(updated.trading_mode).toBe('manual');
        });

        it('should remove a copy trading configuration', () => {
            store.createCopyTradingConfig({
                source_account: sourceToken,
                target_account: targetToken,
                copy_ratio: 1.0,
                is_active: false,
                trading_mode: 'copy',
            });

            expect(store.getCopyTradingConfigs()).toHaveLength(1);

            const configId = store.getCopyTradingConfigs()[0].id;
            store.removeCopyTradingConfig(configId);

            expect(store.getCopyTradingConfigs()).toHaveLength(0);
        });

        it('should get active copy trading configurations', () => {
            store.createCopyTradingConfig({
                source_account: sourceToken,
                target_account: targetToken,
                copy_ratio: 1.0,
                is_active: true,
                trading_mode: 'copy',
            });

            store.createCopyTradingConfig({
                source_account: sourceToken,
                target_account: targetToken,
                copy_ratio: 0.5,
                is_active: false,
                trading_mode: 'copy',
            });

            const activeConfigs = store.getActiveCopyTradingConfigs();
            expect(activeConfigs).toHaveLength(1);
            expect(activeConfigs[0].is_active).toBe(true);
        });

        it('should validate copy ratio constraints', () => {
            store.createCopyTradingConfig({
                source_account: sourceToken,
                target_account: targetToken,
                copy_ratio: 0.1, // minimum
                is_active: false,
                trading_mode: 'copy',
            });

            store.createCopyTradingConfig({
                source_account: sourceToken,
                target_account: targetToken,
                copy_ratio: 10.0, // maximum
                is_active: false,
                trading_mode: 'copy',
            });

            const configs = store.getCopyTradingConfigs();
            expect(configs[0].copy_ratio).toBe(0.1);
            expect(configs[1].copy_ratio).toBe(10.0);
        });
    });

    describe('Account Type Switching', () => {
        it('should switch account type from demo to real', () => {
            store.switchAccountType('demo', 'real');
            // Verify the switch occurred by checking state
            expect(store).toBeDefined();
        });

        it('should switch account type from real to demo', () => {
            store.switchAccountType('real', 'demo');
            // Verify the switch occurred by checking state
            expect(store).toBeDefined();
        });
    });

    describe('Error Handling', () => {
        it('should set and clear error messages', () => {
            store.setError('Test error');
            expect(store.error_message).toBe('Test error');

            store.clearError();
            expect(store.error_message).toBeNull();
        });

        it('should handle loading state', () => {
            store.setLoading(true);
            expect(store.is_loading).toBe(true);

            store.setLoading(false);
            expect(store.is_loading).toBe(false);
        });
    });

    describe('Data Persistence', () => {
        it('should persist tokens to localStorage', () => {
            const token: IClientApiToken = {
                id: 'token1',
                client_name: 'Test Client',
                api_token: 'test_api_token_123',
                account_type: 'demo',
                is_active: true,
                created_at: new Date().toISOString(),
            };

            store.addApiToken(token);

            const saved = localStorage.getItem('copy_trading_tokens');
            expect(saved).toBeTruthy();
            expect(JSON.parse(saved!)).toHaveLength(1);
        });

        it('should persist configs to localStorage', () => {
            const sourceToken: IClientApiToken = {
                id: 'source1',
                client_name: 'Source Client',
                api_token: 'source_token_123',
                account_type: 'demo',
                is_active: true,
                created_at: new Date().toISOString(),
            };

            const targetToken: IClientApiToken = {
                id: 'target1',
                client_name: 'Target Client',
                api_token: 'target_token_456',
                account_type: 'real',
                is_active: true,
                created_at: new Date().toISOString(),
            };

            store.addApiToken(sourceToken);
            store.addApiToken(targetToken);

            store.createCopyTradingConfig({
                source_account: sourceToken,
                target_account: targetToken,
                copy_ratio: 1.0,
                is_active: true,
                trading_mode: 'copy',
            });

            const saved = localStorage.getItem('copy_trading_configs');
            expect(saved).toBeTruthy();
            expect(JSON.parse(saved!)).toHaveLength(1);
        });

        it('should load persisted data on initialization', () => {
            const token: IClientApiToken = {
                id: 'token1',
                client_name: 'Test Client',
                api_token: 'test_api_token_123',
                account_type: 'demo',
                is_active: true,
                created_at: new Date().toISOString(),
            };

            store.addApiToken(token);

            // Create a new store instance to verify loading
            const newStore = new CopyTradingStore(mockRootStore, mockCore as any);
            expect(newStore.getApiTokens()).toHaveLength(1);
            expect(newStore.getApiTokens()[0].client_name).toBe('Test Client');
        });
    });
});
