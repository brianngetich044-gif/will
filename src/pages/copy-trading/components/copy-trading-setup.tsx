import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { useStore } from '@/hooks/useStore';
import { localize } from '@deriv-com/translations';
import { IClientApiToken, ICopyTradingConfig } from '@/stores/copy-trading-store';
import '../styles/copy-trading-setup.scss';

const CopyTradingSetup = observer(() => {
    const { copy_trading } = useStore();
    const [source_account, setSourceAccount] = useState<IClientApiToken | null>(null);
    const [target_account, setTargetAccount] = useState<IClientApiToken | null>(null);
    const [copy_ratio, setCopyRatio] = useState(1);
    const [trading_mode, setTradingMode] = useState<'copy' | 'manual'>('copy');

    const tokens = copy_trading.getApiTokens();
    const configs = copy_trading.getCopyTradingConfigs();
    const active_configs = copy_trading.getActiveCopyTradingConfigs();

    const handleCreateConfig = (e: React.FormEvent) => {
        e.preventDefault();

        if (!source_account) {
            copy_trading.setError('Please select a source account');
            return;
        }

        if (!target_account) {
            copy_trading.setError('Please select a target account');
            return;
        }

        if (source_account.id === target_account.id) {
            copy_trading.setError('Source and target accounts must be different');
            return;
        }

        copy_trading.createCopyTradingConfig({
            source_account,
            target_account,
            copy_ratio,
            is_active: false,
            trading_mode,
        });

        if (!copy_trading.error_message) {
            // Reset form
            setSourceAccount(null);
            setTargetAccount(null);
            setCopyRatio(1);
            setTradingMode('copy');
        }
    };

    const handleToggleConfig = (config_id: string, is_active: boolean) => {
        copy_trading.updateCopyTradingConfig(config_id, { is_active: !is_active });
    };

    const handleDeleteConfig = (config_id: string) => {
        copy_trading.removeCopyTradingConfig(config_id);
    };

    return (
        <div className='copy-trading-setup'>
            <div className='setup-section'>
                <h2>{localize('Create New Copy Trading Configuration')}</h2>

                <form className='setup-form' onSubmit={handleCreateConfig}>
                    <div className='form-row'>
                        <div className='form-group'>
                            <label htmlFor='source_account'>{localize('Source Account')}</label>
                            <select
                                id='source_account'
                                value={source_account?.id || ''}
                                onChange={(e) => {
                                    const selected = tokens.find(t => t.id === e.target.value);
                                    setSourceAccount(selected || null);
                                }}
                            >
                                <option value=''>{localize('Select source account')}</option>
                                {tokens.map(token => (
                                    <option key={token.id} value={token.id}>
                                        {token.client_name} ({token.account_type.toUpperCase()})
                                    </option>
                                ))}
                            </select>
                            <small className='form-hint'>
                                {localize('The account whose trades will be copied')}
                            </small>
                        </div>

                        <div className='form-group'>
                            <label htmlFor='target_account'>{localize('Target Account')}</label>
                            <select
                                id='target_account'
                                value={target_account?.id || ''}
                                onChange={(e) => {
                                    const selected = tokens.find(t => t.id === e.target.value);
                                    setTargetAccount(selected || null);
                                }}
                            >
                                <option value=''>{localize('Select target account')}</option>
                                {tokens.map(token => (
                                    <option key={token.id} value={token.id}>
                                        {token.client_name} ({token.account_type.toUpperCase()})
                                    </option>
                                ))}
                            </select>
                            <small className='form-hint'>
                                {localize('The account where trades will be copied to')}
                            </small>
                        </div>
                    </div>

                    <div className='form-row'>
                        <div className='form-group'>
                            <label htmlFor='copy_ratio'>{localize('Copy Ratio')}</label>
                            <div className='ratio-input-group'>
                                <input
                                    type='number'
                                    id='copy_ratio'
                                    min='0.1'
                                    max='10'
                                    step='0.1'
                                    value={copy_ratio}
                                    onChange={(e) => {
                                        const value = parseFloat(e.target.value);
                                        if (value >= 0.1 && value <= 10) {
                                            setCopyRatio(value);
                                        }
                                    }}
                                />
                                <span className='ratio-label'>{localize('(0.1 - 10.0)')}</span>
                            </div>
                            <small className='form-hint'>
                                {localize('Trade amount multiplier. 1.0 = same size, 0.5 = half size, 2.0 = double size')}
                            </small>
                        </div>

                        <div className='form-group'>
                            <label htmlFor='trading_mode'>{localize('Trading Mode')}</label>
                            <select
                                id='trading_mode'
                                value={trading_mode}
                                onChange={(e) => setTradingMode(e.target.value as 'copy' | 'manual')}
                            >
                                <option value='copy'>{localize('Automatic Copy')}</option>
                                <option value='manual'>{localize('Manual Approval')}</option>
                            </select>
                            <small className='form-hint'>
                                {localize('Choose how trades are copied')}
                            </small>
                        </div>
                    </div>

                    <button type='submit' className='btn-primary btn-submit'>
                        {localize('Create Configuration')}
                    </button>
                </form>
            </div>

            <div className='setup-section'>
                <h2>
                    {localize('Active Configurations')} ({active_configs.length})
                </h2>

                {configs.length === 0 ? (
                    <div className='empty-state'>
                        <p>{localize('No copy trading configurations yet')}</p>
                        <p className='empty-state-subtitle'>
                            {localize('Create your first configuration above to start copy trading')}
                        </p>
                    </div>
                ) : (
                    <div className='config-list'>
                        {configs.map(config => (
                            <div
                                key={config.id}
                                className={`config-card ${config.is_active ? 'config-card--active' : ''}`}
                            >
                                <div className='config-header'>
                                    <div className='config-title'>
                                        <h3>
                                            {config.source_account.client_name} → {config.target_account.client_name}
                                        </h3>
                                        <div className='config-badges'>
                                            <span className={`badge badge-${config.source_account.account_type}`}>
                                                {config.source_account.account_type.toUpperCase()}
                                            </span>
                                            <span className='badge-arrow'>→</span>
                                            <span className={`badge badge-${config.target_account.account_type}`}>
                                                {config.target_account.account_type.toUpperCase()}
                                            </span>
                                        </div>
                                    </div>
                                    <div className='config-status'>
                                        <label className='toggle-label'>
                                            <input
                                                type='checkbox'
                                                checked={config.is_active}
                                                onChange={() => handleToggleConfig(config.id, config.is_active)}
                                            />
                                            <span className='toggle-slider' />
                                            <span className='toggle-text'>
                                                {config.is_active ? localize('Active') : localize('Inactive')}
                                            </span>
                                        </label>
                                    </div>
                                </div>

                                <div className='config-body'>
                                    <div className='config-field'>
                                        <label>{localize('Copy Ratio')}</label>
                                        <span className='config-value'>{config.copy_ratio.toFixed(2)}x</span>
                                    </div>

                                    <div className='config-field'>
                                        <label>{localize('Trading Mode')}</label>
                                        <span className='config-value config-mode'>
                                            {config.trading_mode === 'copy'
                                                ? localize('Automatic')
                                                : localize('Manual')}
                                        </span>
                                    </div>

                                    <div className='config-field'>
                                        <label>{localize('Created')}</label>
                                        <span className='config-value'>
                                            {new Date(config.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>

                                <div className='config-actions'>
                                    <button
                                        className='btn-danger'
                                        onClick={() => handleDeleteConfig(config.id)}
                                    >
                                        {localize('Delete')}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
});

export default CopyTradingSetup;
