import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { useStore } from '@/hooks/useStore';
import { localize } from '@deriv-com/translations';
import { TAccountType } from '@/stores/copy-trading-store';
import '../styles/demo-to-real-config.scss';

const DemoToRealConfig = observer(() => {
    const { copy_trading } = useStore();
    const [switch_direction, setSwitchDirection] = useState<'demo_to_real' | 'real_to_demo'>('demo_to_real');
    const [show_confirmation, setShowConfirmation] = useState(false);

    const demo_tokens = copy_trading.getApiTokensByAccountType('demo');
    const real_tokens = copy_trading.getApiTokensByAccountType('real');
    const configs = copy_trading.getCopyTradingConfigs();

    // Get configurations that involve demo and real accounts
    const demo_to_real_configs = configs.filter(
        c => c.source_account.account_type === 'demo' && c.target_account.account_type === 'real'
    );
    const real_to_demo_configs = configs.filter(
        c => c.source_account.account_type === 'real' && c.target_account.account_type === 'demo'
    );

    const handleSwitchAccountType = (from: TAccountType, to: TAccountType) => {
        copy_trading.switchAccountType(from, to);
        setShowConfirmation(false);
    };

    const getAccountTypeStats = (account_type: TAccountType) => {
        const tokens_count = copy_trading.getApiTokensByAccountType(account_type).length;
        const related_configs = configs.filter(
            c => c.source_account.account_type === account_type || c.target_account.account_type === account_type
        ).length;

        return { tokens_count, related_configs };
    };

    const demo_stats = getAccountTypeStats('demo');
    const real_stats = getAccountTypeStats('real');

    return (
        <div className='demo-to-real-config'>
            <div className='config-section account-overview'>
                <h2>{localize('Account Overview')}</h2>

                <div className='account-grid'>
                    <div className='account-card account-card--demo'>
                        <div className='account-type'>{localize('Demo Accounts')}</div>
                        <div className='account-count'>{demo_stats.tokens_count}</div>
                        <div className='account-subtitle'>{localize('tokens configured')}</div>
                        <div className='account-usage'>
                            {localize('Used in')}: {demo_stats.related_configs} {localize('configuration(s)')}
                        </div>
                    </div>

                    <div className='account-arrow'>→</div>

                    <div className='account-card account-card--real'>
                        <div className='account-type'>{localize('Real Accounts')}</div>
                        <div className='account-count'>{real_stats.tokens_count}</div>
                        <div className='account-subtitle'>{localize('tokens configured')}</div>
                        <div className='account-usage'>
                            {localize('Used in')}: {real_stats.related_configs} {localize('configuration(s)')}
                        </div>
                    </div>
                </div>
            </div>

            <div className='config-section account-switch'>
                <h2>{localize('Switch Account Configuration')}</h2>
                <p className='section-description'>
                    {localize('Change the direction of trade copying between demo and real accounts. When switching, all related configurations will be updated.')}
                </p>

                <div className='switch-controls'>
                    <div className='switch-option'>
                        <input
                            type='radio'
                            id='demo_to_real'
                            name='switch_direction'
                            value='demo_to_real'
                            checked={switch_direction === 'demo_to_real'}
                            onChange={(e) => setSwitchDirection(e.target.value as 'demo_to_real' | 'real_to_demo')}
                        />
                        <label htmlFor='demo_to_real'>
                            <span className='option-title'>{localize('Demo → Real')}</span>
                            <span className='option-subtitle'>
                                {localize('Copy trades from demo accounts to real accounts')}
                            </span>
                        </label>
                    </div>

                    <div className='switch-option'>
                        <input
                            type='radio'
                            id='real_to_demo'
                            name='switch_direction'
                            value='real_to_demo'
                            checked={switch_direction === 'real_to_demo'}
                            onChange={(e) => setSwitchDirection(e.target.value as 'demo_to_real' | 'real_to_demo')}
                        />
                        <label htmlFor='real_to_demo'>
                            <span className='option-title'>{localize('Real → Demo')}</span>
                            <span className='option-subtitle'>
                                {localize('Copy trades from real accounts to demo accounts')}
                            </span>
                        </label>
                    </div>
                </div>

                <button
                    className='btn-primary btn-switch'
                    onClick={() => setShowConfirmation(true)}
                >
                    {localize('Switch Configuration')}
                </button>
            </div>

            {show_confirmation && (
                <div className='confirmation-dialog'>
                    <div className='dialog-overlay' onClick={() => setShowConfirmation(false)} />
                    <div className='dialog-content'>
                        <h3>{localize('Confirm Account Switch')}</h3>
                        <p>
                            {switch_direction === 'demo_to_real'
                                ? localize(
                                      'This will switch all your copy trading configurations to copy from Demo to Real accounts.'
                                  )
                                : localize(
                                      'This will switch all your copy trading configurations to copy from Real to Demo accounts.'
                                  )}
                        </p>
                        <p className='warning-text'>
                            {localize('Active configurations will be temporarily paused during the switch.')}
                        </p>
                        <div className='dialog-actions'>
                            <button
                                className='btn-secondary'
                                onClick={() => setShowConfirmation(false)}
                            >
                                {localize('Cancel')}
                            </button>
                            <button
                                className='btn-primary btn-danger'
                                onClick={() => {
                                    const from: TAccountType = switch_direction === 'demo_to_real' ? 'real' : 'demo';
                                    const to: TAccountType = switch_direction === 'demo_to_real' ? 'demo' : 'real';
                                    handleSwitchAccountType(from, to);
                                }}
                            >
                                {localize('Confirm Switch')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className='config-section active-routes'>
                <h2>{localize('Active Trading Routes')}</h2>

                {demo_to_real_configs.length > 0 && (
                    <div className='route-section'>
                        <h3>{localize('Demo → Real')}</h3>
                        <div className='route-list'>
                            {demo_to_real_configs.map(config => (
                                <div key={config.id} className='route-item'>
                                    <div className='route-info'>
                                        <span className='route-name'>
                                            {config.source_account.client_name} → {config.target_account.client_name}
                                        </span>
                                        <span className={`route-status ${config.is_active ? 'active' : 'inactive'}`}>
                                            {config.is_active ? localize('Active') : localize('Inactive')}
                                        </span>
                                    </div>
                                    <div className='route-meta'>
                                        <span className='meta-item'>
                                            {localize('Ratio')}: {config.copy_ratio.toFixed(2)}x
                                        </span>
                                        <span className='meta-item'>
                                            {localize('Mode')}: {config.trading_mode === 'copy' ? localize('Auto') : localize('Manual')}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {real_to_demo_configs.length > 0 && (
                    <div className='route-section'>
                        <h3>{localize('Real → Demo')}</h3>
                        <div className='route-list'>
                            {real_to_demo_configs.map(config => (
                                <div key={config.id} className='route-item'>
                                    <div className='route-info'>
                                        <span className='route-name'>
                                            {config.source_account.client_name} → {config.target_account.client_name}
                                        </span>
                                        <span className={`route-status ${config.is_active ? 'active' : 'inactive'}`}>
                                            {config.is_active ? localize('Active') : localize('Inactive')}
                                        </span>
                                    </div>
                                    <div className='route-meta'>
                                        <span className='meta-item'>
                                            {localize('Ratio')}: {config.copy_ratio.toFixed(2)}x
                                        </span>
                                        <span className='meta-item'>
                                            {localize('Mode')}: {config.trading_mode === 'copy' ? localize('Auto') : localize('Manual')}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {demo_to_real_configs.length === 0 && real_to_demo_configs.length === 0 && (
                    <div className='empty-state'>
                        <p>{localize('No active trading routes configured')}</p>
                    </div>
                )}
            </div>
        </div>
    );
});

export default DemoToRealConfig;
