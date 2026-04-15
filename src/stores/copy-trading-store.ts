import { action, makeObservable, observable } from 'mobx';
import { TStores } from '@deriv/stores/types';

export type TAccountType = 'demo' | 'real';
export type TTradingMode = 'copy' | 'manual';

export interface IClientApiToken {
    id: string;
    client_name: string;
    api_token: string;
    account_type: TAccountType;
    is_active: boolean;
    created_at: string;
    last_used?: string;
}

export interface ICopyTradingConfig {
    id: string;
    source_account: IClientApiToken;
    target_account: IClientApiToken;
    copy_ratio: number; // 0.1 - 10 (10% - 1000%)
    is_active: boolean;
    trading_mode: TTradingMode;
    created_at: string;
}

export interface ICopyTradingStore {
    // State
    api_tokens: IClientApiToken[];
    copy_trading_configs: ICopyTradingConfig[];
    is_loading: boolean;
    error_message: string | null;
    selected_source_account: IClientApiToken | null;
    selected_target_account: IClientApiToken | null;
    current_copy_ratio: number;
    current_trading_mode: TTradingMode;

    // Actions
    addApiToken: (token: IClientApiToken) => void;
    removeApiToken: (token_id: string) => void;
    updateApiToken: (token_id: string, updates: Partial<IClientApiToken>) => void;
    getApiTokens: () => IClientApiToken[];
    getApiTokensByAccountType: (account_type: TAccountType) => IClientApiToken[];

    // Copy Trading Config
    createCopyTradingConfig: (config: Omit<ICopyTradingConfig, 'id' | 'created_at'>) => void;
    updateCopyTradingConfig: (config_id: string, updates: Partial<ICopyTradingConfig>) => void;
    removeCopyTradingConfig: (config_id: string) => void;
    getCopyTradingConfigs: () => ICopyTradingConfig[];
    getActiveCopyTradingConfigs: () => ICopyTradingConfig[];

    // Account Selection
    setSelectedSourceAccount: (account: IClientApiToken | null) => void;
    setSelectedTargetAccount: (account: IClientApiToken | null) => void;
    setCopyRatio: (ratio: number) => void;
    setTradingMode: (mode: TTradingMode) => void;

    // Account Type Switching
    switchAccountType: (from_type: TAccountType, to_type: TAccountType) => void;

    // Utility
    setLoading: (is_loading: boolean) => void;
    setError: (error: string | null) => void;
    clearError: () => void;
}

class CopyTradingStore implements ICopyTradingStore {
    api_tokens: IClientApiToken[] = [];
    copy_trading_configs: ICopyTradingConfig[] = [];
    is_loading = false;
    error_message: string | null = null;
    selected_source_account: IClientApiToken | null = null;
    selected_target_account: IClientApiToken | null = null;
    current_copy_ratio = 1;
    current_trading_mode: TTradingMode = 'copy';

    constructor(private root_store: any, private core: TStores) {
        makeObservable(this, {
            api_tokens: observable,
            copy_trading_configs: observable,
            is_loading: observable,
            error_message: observable,
            selected_source_account: observable,
            selected_target_account: observable,
            current_copy_ratio: observable,
            current_trading_mode: observable,

            addApiToken: action,
            removeApiToken: action,
            updateApiToken: action,
            getApiTokens: action,
            getApiTokensByAccountType: action,

            createCopyTradingConfig: action,
            updateCopyTradingConfig: action,
            removeCopyTradingConfig: action,
            getCopyTradingConfigs: action,
            getActiveCopyTradingConfigs: action,

            setSelectedSourceAccount: action,
            setSelectedTargetAccount: action,
            setCopyRatio: action,
            setTradingMode: action,

            switchAccountType: action,
            setLoading: action,
            setError: action,
            clearError: action,
        });

        // Load saved tokens and configs from localStorage
        this.loadFromStorage();
    }

    // Private methods
    private loadFromStorage = () => {
        try {
            const saved_tokens = localStorage.getItem('copy_trading_tokens');
            const saved_configs = localStorage.getItem('copy_trading_configs');

            if (saved_tokens) {
                this.api_tokens = JSON.parse(saved_tokens);
            }
            if (saved_configs) {
                this.copy_trading_configs = JSON.parse(saved_configs);
            }
        } catch (error) {
            console.error('Failed to load copy trading data from storage:', error);
        }
    };

    private saveToStorage = () => {
        try {
            localStorage.setItem('copy_trading_tokens', JSON.stringify(this.api_tokens));
            localStorage.setItem('copy_trading_configs', JSON.stringify(this.copy_trading_configs));
        } catch (error) {
            console.error('Failed to save copy trading data to storage:', error);
        }
    };

    // API Token Management
    addApiToken = (token: IClientApiToken) => {
        this.setLoading(true);
        try {
            const new_token = {
                ...token,
                id: token.id || `token_${Date.now()}`,
                created_at: token.created_at || new Date().toISOString(),
            };

            // Check for duplicate tokens
            if (this.api_tokens.some(t => t.api_token === new_token.api_token)) {
                this.setError('This API token is already added');
                return;
            }

            this.api_tokens.push(new_token);
            this.saveToStorage();
            this.clearError();
        } catch (error) {
            this.setError('Failed to add API token');
        } finally {
            this.setLoading(false);
        }
    };

    removeApiToken = (token_id: string) => {
        this.api_tokens = this.api_tokens.filter(t => t.id !== token_id);
        // Remove associated copy trading configs
        this.copy_trading_configs = this.copy_trading_configs.filter(
            config =>
                config.source_account.id !== token_id && config.target_account.id !== token_id
        );
        this.saveToStorage();
    };

    updateApiToken = (token_id: string, updates: Partial<IClientApiToken>) => {
        const index = this.api_tokens.findIndex(t => t.id === token_id);
        if (index !== -1) {
            this.api_tokens[index] = {
                ...this.api_tokens[index],
                ...updates,
            };
            this.saveToStorage();
        }
    };

    getApiTokens = () => {
        return this.api_tokens;
    };

    getApiTokensByAccountType = (account_type: TAccountType) => {
        return this.api_tokens.filter(t => t.account_type === account_type);
    };

    // Copy Trading Config Management
    createCopyTradingConfig = (config: Omit<ICopyTradingConfig, 'id' | 'created_at'>) => {
        this.setLoading(true);
        try {
            const new_config: ICopyTradingConfig = {
                ...config,
                id: `config_${Date.now()}`,
                created_at: new Date().toISOString(),
            };

            // Validate config
            if (!new_config.source_account || !new_config.target_account) {
                this.setError('Source and target accounts are required');
                return;
            }

            if (new_config.copy_ratio < 0.1 || new_config.copy_ratio > 10) {
                this.setError('Copy ratio must be between 0.1 and 10');
                return;
            }

            this.copy_trading_configs.push(new_config);
            this.saveToStorage();
            this.clearError();
        } catch (error) {
            this.setError('Failed to create copy trading configuration');
        } finally {
            this.setLoading(false);
        }
    };

    updateCopyTradingConfig = (config_id: string, updates: Partial<ICopyTradingConfig>) => {
        const index = this.copy_trading_configs.findIndex(c => c.id === config_id);
        if (index !== -1) {
            this.copy_trading_configs[index] = {
                ...this.copy_trading_configs[index],
                ...updates,
            };
            this.saveToStorage();
        }
    };

    removeCopyTradingConfig = (config_id: string) => {
        this.copy_trading_configs = this.copy_trading_configs.filter(c => c.id !== config_id);
        this.saveToStorage();
    };

    getCopyTradingConfigs = () => {
        return this.copy_trading_configs;
    };

    getActiveCopyTradingConfigs = () => {
        return this.copy_trading_configs.filter(c => c.is_active);
    };

    // Account Selection
    setSelectedSourceAccount = (account: IClientApiToken | null) => {
        this.selected_source_account = account;
    };

    setSelectedTargetAccount = (account: IClientApiToken | null) => {
        this.selected_target_account = account;
    };

    setCopyRatio = (ratio: number) => {
        if (ratio >= 0.1 && ratio <= 10) {
            this.current_copy_ratio = ratio;
        }
    };

    setTradingMode = (mode: TTradingMode) => {
        this.current_trading_mode = mode;
    };

    // Account Type Switching
    switchAccountType = (from_type: TAccountType, to_type: TAccountType) => {
        // Find copy trading configs that use the target account type
        const configs_to_update = this.copy_trading_configs.filter(
            config =>
                (config.source_account.account_type === from_type &&
                    config.target_account.account_type === to_type) ||
                (config.source_account.account_type === to_type &&
                    config.target_account.account_type === from_type)
        );

        // Update config status based on target account type
        configs_to_update.forEach(config => {
            if (config.target_account.account_type === to_type) {
                // Target account type changed, needs verification
                config.is_active = false;
            }
        });

        this.saveToStorage();
    };

    // Utility
    setLoading = (is_loading: boolean) => {
        this.is_loading = is_loading;
    };

    setError = (error: string | null) => {
        this.error_message = error;
    };

    clearError = () => {
        this.error_message = null;
    };
}

export default CopyTradingStore;
