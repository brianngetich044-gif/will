import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';
import classNames from 'classnames';
import { useStore } from '@/hooks/useStore';
import { localize } from '@deriv-com/translations';
import { useDevice } from '@deriv-com/ui';
import ApiTokenManager from './components/api-token-manager';
import CopyTradingSetup from './components/copy-trading-setup';
import DemoToRealConfig from './components/demo-to-real-config';
import './copy-trading.scss';

type TCopyTradingTab = 'tokens' | 'setup' | 'accounts';

const CopyTradingPage = observer(() => {
    const { copy_trading } = useStore();
    const { isDesktop } = useDevice();
    const [active_tab, setActiveTab] = useState<TCopyTradingTab>('tokens');

    return (
        <div className='copy-trading-page'>
            <div className='copy-trading-header'>
                <h1 className='copy-trading-title'>{localize('Copy Trading')}</h1>
                <p className='copy-trading-subtitle'>
                    {localize('Copy trades from demo to real accounts or between multiple accounts')}
                </p>
            </div>

            <div className='copy-trading-tabs'>
                <button
                    className={classNames('tab-button', { 'tab-button--active': active_tab === 'tokens' })}
                    onClick={() => setActiveTab('tokens')}
                >
                    {localize('API Tokens')}
                </button>
                <button
                    className={classNames('tab-button', { 'tab-button--active': active_tab === 'setup' })}
                    onClick={() => setActiveTab('setup')}
                >
                    {localize('Setup Copy Trading')}
                </button>
                <button
                    className={classNames('tab-button', { 'tab-button--active': active_tab === 'accounts' })}
                    onClick={() => setActiveTab('accounts')}
                >
                    {localize('Account Configuration')}
                </button>
            </div>

            <div className='copy-trading-content'>
                {copy_trading.error_message && (
                    <div className='error-banner'>
                        <span className='error-message'>{copy_trading.error_message}</span>
                        <button
                            className='error-close'
                            onClick={() => copy_trading.clearError()}
                            aria-label={localize('Close')}
                        >
                            ×
                        </button>
                    </div>
                )}

                {active_tab === 'tokens' && <ApiTokenManager />}
                {active_tab === 'setup' && <CopyTradingSetup />}
                {active_tab === 'accounts' && <DemoToRealConfig />}
            </div>
        </div>
    );
});

export default CopyTradingPage;
